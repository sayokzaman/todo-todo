'use server'

import { z } from 'zod'
import { connectDB } from '@/lib/mongodb'
import Todo from '@/models/Todo'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import mongoose from 'mongoose'
import { logActivity } from '@/lib/audit-log'

const schema = z.object({
    title: z.string().trim().min(1, 'Title is required'),
    content: z.string().trim().min(1, 'Content is required'),
    visibility: z.enum(['private', 'public']),
    dueDate: z
        .string()
        .regex(/^\d{4}-\d{2}-\d{2}$/, 'Due date must be in YYYY-MM-DD format')
        .optional()
        .nullable()
})

const toggleCompletionSchema = z.object({
    todoId: z.string().trim().min(1, 'Todo id is required'),
    completed: z.boolean(),
    mutationVersion: z.number().int().nonnegative()
})

const toggleFavoriteSchema = z.object({
    todoId: z.string().trim().min(1, 'Todo id is required'),
    favorite: z.boolean()
})

const updateTodoSchema = z.object({
    todoId: z.string().trim().min(1, 'Todo id is required'),
    title: z.string().trim().min(1, 'Title is required'),
    content: z.string().trim().min(1, 'Content is required'),
    visibility: z.enum(['private', 'public']),
    dueDate: z
        .string()
        .regex(/^\d{4}-\d{2}-\d{2}$/, 'Due date must be in YYYY-MM-DD format')
        .nullable()
        .optional()
})

export async function createTodo(_: Request | null, formData: FormData) {
    const session = await getServerSession(authOptions)
    if (!session) {
        return { success: false, error: 'Unauthorized' }
    }

    const parsed = schema.safeParse({
        title: formData.get('title'),
        content: formData.get('content'),
        visibility: formData.get('visibility'),
        dueDate: (() => {
            const value = formData.get('dueDate')
            if (typeof value !== 'string' || value.trim() === '') {
                return null
            }

            return value
        })()
    })

    if (!parsed.success) {
        return {
            success: false,
            error: parsed.error.flatten().fieldErrors.title?.[0] ?? parsed.error.flatten().fieldErrors.content?.[0] ?? parsed.error.flatten().fieldErrors.visibility?.[0] ?? parsed.error.flatten().fieldErrors.dueDate?.[0]
        }
    }

    const dueDate = parsed.data.dueDate ? new Date(`${parsed.data.dueDate}T00:00:00.000Z`) : null

    await connectDB()

    const todo = await Todo.create({
        title: parsed.data.title,
        content: parsed.data.content,
        visibility: parsed.data.visibility,
        dueDate,
        userId: session.user.id
    })

    await logActivity({
        userId: session.user.id,
        action: 'Created',
        tone: 'positive',
        entityType: 'todo',
        entityId: todo._id.toString(),
        metadata: {
            title: todo.title
        }
    })

    return {
        success: true,
        todo: {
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
        }
    }
}

export async function updateTodoCompletion(todoId: string, completed: boolean, mutationVersion: number) {
    const session = await getServerSession(authOptions)
    if (!session) {
        return { success: false, error: 'Unauthorized' }
    }

    const parsed = toggleCompletionSchema.safeParse({ todoId, completed, mutationVersion })
    if (!parsed.success) {
        return {
            success: false,
            error: parsed.error.flatten().fieldErrors.todoId?.[0] ?? parsed.error.flatten().fieldErrors.completed?.[0] ?? parsed.error.flatten().fieldErrors.mutationVersion?.[0] ?? 'Invalid input'
        }
    }

    if (!mongoose.Types.ObjectId.isValid(parsed.data.todoId)) {
        return { success: false, error: 'Invalid todo id' }
    }

    await connectDB()

    const previousTodo = await Todo.findOne({ _id: parsed.data.todoId, userId: session.user.id, deleted: false }).select('completed').lean<{ completed?: boolean }>()

    const updatedTodo = await Todo.findOneAndUpdate(
        {
            _id: parsed.data.todoId,
            userId: session.user.id,
            deleted: false,
            $or: [{ completionVersion: { $exists: false } }, { completionVersion: { $lte: parsed.data.mutationVersion } }]
        },
        {
            $set: {
                completed: parsed.data.completed,
                completionVersion: parsed.data.mutationVersion
            }
        },
        { new: true }
    ).lean()

    if (updatedTodo) {
        await logActivity({
            userId: session.user.id,
            action: parsed.data.completed ? 'Marked complete' : 'Marked pending',
            tone: parsed.data.completed ? 'positive' : 'negative',
            entityType: 'todo',
            entityId: updatedTodo._id.toString(),
            metadata: {
                changes: [
                    {
                        field: 'completed',
                        previous: Boolean(previousTodo?.completed),
                        next: parsed.data.completed
                    }
                ]
            }
        })

        return {
            success: true,
            stale: false,
            todo: {
                _id: updatedTodo._id.toString(),
                title: updatedTodo.title,
                content: updatedTodo.content ?? '',
                visibility: updatedTodo.visibility ?? 'private',
                completed: updatedTodo.completed,
                completionVersion: updatedTodo.completionVersion ?? 0,
                favorite: Boolean(updatedTodo.favorite),
                dueDate: updatedTodo.dueDate ? new Date(updatedTodo.dueDate).toISOString() : null,
                userId: updatedTodo.userId?.toString(),
                deleted: updatedTodo.deleted,
                createdAt: updatedTodo.createdAt ? new Date(updatedTodo.createdAt).toISOString() : null,
                updatedAt: updatedTodo.updatedAt ? new Date(updatedTodo.updatedAt).toISOString() : null
            }
        }
    }

    const currentTodo = await Todo.findOne({ _id: parsed.data.todoId, userId: session.user.id, deleted: false }).lean()

    if (!currentTodo) {
        return { success: false, error: 'Todo not found' }
    }

    return {
        success: true,
        stale: true,
        todo: {
            _id: currentTodo._id.toString(),
            title: currentTodo.title,
            content: currentTodo.content ?? '',
            visibility: currentTodo.visibility ?? 'private',
            completed: currentTodo.completed,
            completionVersion: currentTodo.completionVersion ?? 0,
            favorite: Boolean(currentTodo.favorite),
            dueDate: currentTodo.dueDate ? new Date(currentTodo.dueDate).toISOString() : null,
            userId: currentTodo.userId?.toString(),
            deleted: currentTodo.deleted,
            createdAt: currentTodo.createdAt ? new Date(currentTodo.createdAt).toISOString() : null,
            updatedAt: currentTodo.updatedAt ? new Date(currentTodo.updatedAt).toISOString() : null
        }
    }
}

export async function updateTodoFavorite(todoId: string, favorite: boolean) {
    const session = await getServerSession(authOptions)
    if (!session) {
        return { success: false, error: 'Unauthorized' }
    }

    const parsed = toggleFavoriteSchema.safeParse({ todoId, favorite })
    if (!parsed.success) {
        return {
            success: false,
            error: parsed.error.flatten().fieldErrors.todoId?.[0] ?? parsed.error.flatten().fieldErrors.favorite?.[0] ?? 'Invalid input'
        }
    }

    if (!mongoose.Types.ObjectId.isValid(parsed.data.todoId)) {
        return { success: false, error: 'Invalid todo id' }
    }

    await connectDB()

    const previousTodo = await Todo.findOne({ _id: parsed.data.todoId, userId: session.user.id, deleted: false }).select('favorite').lean<{ favorite?: boolean }>()

    const updatedTodo = await Todo.findOneAndUpdate(
        {
            _id: parsed.data.todoId,
            userId: session.user.id,
            deleted: false
        },
        {
            $set: {
                favorite: parsed.data.favorite
            }
        },
        { new: true }
    ).lean()

    if (!updatedTodo) {
        return { success: false, error: 'Todo not found' }
    }

    await logActivity({
        userId: session.user.id,
        action: parsed.data.favorite ? 'Marked favorite' : 'Marked unfavorite',
        tone: parsed.data.favorite ? 'positive' : 'negative',
        entityType: 'todo',
        entityId: updatedTodo._id.toString(),
        metadata: {
            changes: [
                {
                    field: 'favorite',
                    previous: Boolean(previousTodo?.favorite),
                    next: parsed.data.favorite
                }
            ]
        }
    })

    return {
        success: true,
        todo: {
            _id: updatedTodo._id.toString(),
            title: updatedTodo.title,
            content: updatedTodo.content ?? '',
            visibility: updatedTodo.visibility ?? 'private',
            completed: updatedTodo.completed,
            completionVersion: updatedTodo.completionVersion ?? 0,
            favorite: Boolean(updatedTodo.favorite),
            dueDate: updatedTodo.dueDate ? new Date(updatedTodo.dueDate).toISOString() : null,
            userId: updatedTodo.userId?.toString(),
            deleted: updatedTodo.deleted,
            createdAt: updatedTodo.createdAt ? new Date(updatedTodo.createdAt).toISOString() : null,
            updatedAt: updatedTodo.updatedAt ? new Date(updatedTodo.updatedAt).toISOString() : null
        }
    }
}

export async function updateTodoDetails(input: { todoId: string; title: string; content: string; visibility: 'private' | 'public'; dueDate?: string | null }) {
    const session = await getServerSession(authOptions)
    if (!session) {
        return { success: false, error: 'Unauthorized' }
    }

    const parsed = updateTodoSchema.safeParse(input)
    if (!parsed.success) {
        return {
            success: false,
            error: parsed.error.flatten().fieldErrors.todoId?.[0] ?? parsed.error.flatten().fieldErrors.title?.[0] ?? parsed.error.flatten().fieldErrors.content?.[0] ?? parsed.error.flatten().fieldErrors.visibility?.[0] ?? parsed.error.flatten().fieldErrors.dueDate?.[0] ?? 'Invalid input'
        }
    }

    if (!mongoose.Types.ObjectId.isValid(parsed.data.todoId)) {
        return { success: false, error: 'Invalid todo id' }
    }

    await connectDB()

    const existingTodo = await Todo.findOne({
        _id: parsed.data.todoId,
        userId: session.user.id
    })
        .select('title content visibility dueDate completed deleted')
        .lean<{
            title: string
            content?: string
            visibility?: 'private' | 'public'
            dueDate?: Date | string | null
            completed?: boolean
            deleted?: boolean
        } | null>()

    if (!existingTodo) {
        return { success: false, error: 'Todo not found' }
    }

    if (existingTodo.deleted || existingTodo.completed) {
        return { success: false, error: 'Completed or deleted todos cannot be updated' }
    }

    const dueDate = parsed.data.dueDate ? new Date(`${parsed.data.dueDate}T00:00:00.000Z`) : null

    const updatedTodo = await Todo.findOneAndUpdate(
        {
            _id: parsed.data.todoId,
            userId: session.user.id,
            deleted: false,
            completed: false
        },
        {
            $set: {
                title: parsed.data.title,
                content: parsed.data.content,
                visibility: parsed.data.visibility,
                dueDate
            }
        },
        { new: true }
    ).lean()

    if (!updatedTodo) {
        return { success: false, error: 'Completed or deleted todos cannot be updated' }
    }

    await logActivity({
        userId: session.user.id,
        action: 'Updated',
        tone: 'positive',
        entityType: 'todo',
        entityId: updatedTodo._id.toString(),
        metadata: {
            changes: [
                {
                    field: 'title',
                    previous: existingTodo.title,
                    next: parsed.data.title
                },
                {
                    field: 'content',
                    previous: existingTodo.content ?? '',
                    next: parsed.data.content
                },
                {
                    field: 'visibility',
                    previous: existingTodo.visibility ?? 'private',
                    next: parsed.data.visibility
                },
                {
                    field: 'dueDate',
                    previous: existingTodo.dueDate ? new Date(existingTodo.dueDate).toISOString() : null,
                    next: dueDate ? dueDate.toISOString() : null
                }
            ]
        }
    })

    return {
        success: true,
        todo: {
            _id: updatedTodo._id.toString(),
            title: updatedTodo.title,
            content: updatedTodo.content ?? '',
            visibility: updatedTodo.visibility ?? 'private',
            completed: updatedTodo.completed,
            completionVersion: updatedTodo.completionVersion ?? 0,
            favorite: Boolean(updatedTodo.favorite),
            dueDate: updatedTodo.dueDate ? new Date(updatedTodo.dueDate).toISOString() : null,
            userId: updatedTodo.userId?.toString(),
            deleted: updatedTodo.deleted,
            createdAt: updatedTodo.createdAt ? new Date(updatedTodo.createdAt).toISOString() : null,
            updatedAt: updatedTodo.updatedAt ? new Date(updatedTodo.updatedAt).toISOString() : null
        }
    }
}
