import { NextResponse } from 'next/server'
import mongoose from 'mongoose'
import { getServerSession } from 'next-auth'

import { authOptions } from '@/lib/auth'
import { connectDB } from '@/lib/mongodb'
import Todo from '@/models/Todo'
import { logActivity } from '@/lib/audit-log'

type RouteContext = {
    params: Promise<{
        id: string
    }>
}

const serializeTodo = (todo: {
    _id: { toString: () => string }
    title: string
    content?: string
    visibility?: 'public' | 'private'
    completed: boolean
    completionVersion?: number
    favorite?: boolean
    dueDate?: Date | string | null
    userId?: { toString: () => string }
    deleted?: boolean
    createdAt?: Date | string | null
    updatedAt?: Date | string | null
}) => ({
    _id: todo._id.toString(),
    title: todo.title,
    content: todo.content ?? '',
    visibility: todo.visibility ?? 'private',
    completed: todo.completed,
    completionVersion: todo.completionVersion ?? 0,
    favorite: Boolean(todo.favorite),
    dueDate: todo.dueDate ? new Date(todo.dueDate).toISOString() : null,
    userId: todo.userId?.toString(),
    deleted: todo.deleted,
    createdAt: todo.createdAt ? new Date(todo.createdAt).toISOString() : null,
    updatedAt: todo.updatedAt ? new Date(todo.updatedAt).toISOString() : null
})

export async function DELETE(_: Request, context: RouteContext) {
    const session = await getServerSession(authOptions)
    if (!session) {
        return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await context.params

    if (!mongoose.Types.ObjectId.isValid(id)) {
        return NextResponse.json({ success: false, error: 'Invalid todo id' }, { status: 400 })
    }

    await connectDB()

    const deletedTodo = await Todo.findOneAndUpdate(
        {
            _id: id,
            userId: session.user.id,
            deleted: false
        },
        {
            $set: {
                deleted: true
            }
        },
        {
            new: true
        }
    )

    if (!deletedTodo) {
        return NextResponse.json({ success: false, error: 'Todo not found' }, { status: 404 })
    }

    await logActivity({
        userId: session.user.id,
        action: 'Delete',
        tone: 'negative',
        entityType: 'todo',
        entityId: deletedTodo._id.toString(),
        metadata: {
            changes: [
                {
                    field: 'deleted',
                    previous: false,
                    next: true
                }
            ]
        }
    })

    return NextResponse.json({ success: true })
}

export async function PATCH(_: Request, context: RouteContext) {
    const session = await getServerSession(authOptions)
    if (!session) {
        return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await context.params

    if (!mongoose.Types.ObjectId.isValid(id)) {
        return NextResponse.json({ success: false, error: 'Invalid todo id' }, { status: 400 })
    }

    await connectDB()

    const restoredTodo = await Todo.findOneAndUpdate(
        {
            _id: id,
            userId: session.user.id,
            deleted: true
        },
        {
            $set: {
                deleted: false
            }
        },
        {
            new: true
        }
    ).lean()

    if (!restoredTodo) {
        return NextResponse.json({ success: false, error: 'Todo not found' }, { status: 404 })
    }

    await logActivity({
        userId: session.user.id,
        action: 'Restore',
        tone: 'positive',
        entityType: 'todo',
        entityId: restoredTodo._id.toString(),
        metadata: {
            changes: [
                {
                    field: 'deleted',
                    previous: true,
                    next: false
                }
            ]
        }
    })

    return NextResponse.json({ success: true, todo: serializeTodo(restoredTodo) })
}
