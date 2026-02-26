'use server'

import { z } from 'zod'
import { connectDB } from '@/lib/mongodb'
import Todo from '@/models/Todo'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

const schema = z.object({
    title: z.string().min(1, 'Title is required')
})

export async function createTodo(_: Request | null, formData: FormData) {
    const session = await getServerSession(authOptions)
    if (!session) {
        return { success: false, error: 'Unauthorized' }
    }

    const parsed = schema.safeParse({
        title: formData.get('title')
    })

    if (!parsed.success) {
        return {
            success: false,
            error: parsed.error.flatten().fieldErrors.title?.[0]
        }
    }

    await connectDB()

    const todo = await Todo.create({
        title: parsed.data.title,
        userId: session.user.id
    })

    return {
        success: true,
        todo: {
            _id: todo._id.toString(),
            title: todo.title,
            completed: todo.completed,
            userId: todo.userId?.toString(),
            deleted: todo.deleted,
            createdAt: todo.createdAt ? new Date(todo.createdAt).toISOString() : null,
            updatedAt: todo.updatedAt ? new Date(todo.updatedAt).toISOString() : null
        }
    }
}
