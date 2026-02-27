import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'

import { authOptions } from '@/lib/auth'
import { connectDB } from '@/lib/mongodb'
import Todo from '@/models/Todo'
import type { Todo as TodoType } from '@/types/todo'

const SEARCH_LIMIT = 100

export async function GET(request: NextRequest) {
    const session = await getServerSession(authOptions)

    if (!session) {
        return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    const query = request.nextUrl.searchParams.get('q')?.trim() ?? ''
    const completed = request.nextUrl.searchParams.get('completed') ?? 'all'
    const visibility = request.nextUrl.searchParams.get('visibility') ?? 'all'
    const due = request.nextUrl.searchParams.get('due') ?? 'all'
    const deleted = request.nextUrl.searchParams.get('deleted') ?? 'hide'

    await connectDB()

    const filter: Record<string, unknown> = {
        userId: session.user.id
    }

    if (deleted === 'hide') {
        filter.deleted = false
    } else if (deleted === 'only') {
        filter.deleted = true
    }

    if (completed === 'completed') {
        filter.completed = true
    } else if (completed === 'pending') {
        filter.completed = false
    }

    if (visibility === 'public') {
        filter.visibility = 'public'
    } else if (visibility === 'private') {
        filter.visibility = 'private'
    }

    if (due === 'with') {
        filter.dueDate = { $ne: null }
    } else if (due === 'without') {
        filter.dueDate = null
    } else if (due === 'today') {
        const start = new Date()
        start.setUTCHours(0, 0, 0, 0)
        const end = new Date(start)
        end.setUTCDate(end.getUTCDate() + 1)

        filter.dueDate = { $gte: start, $lt: end }
    } else if (due === 'overdue') {
        const start = new Date()
        start.setUTCHours(0, 0, 0, 0)

        filter.dueDate = { $lt: start }
    }

    if (query) {
        filter.$or = [{ title: { $regex: query, $options: 'i' } }, { content: { $regex: query, $options: 'i' } }]
    }

    const todos: TodoType[] = await Todo.find(filter).sort({ favorite: -1, createdAt: -1 }).limit(SEARCH_LIMIT).lean()

    const serializedTodos: TodoType[] = todos.map(todo => ({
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
    }))

    return NextResponse.json({ success: true, todos: serializedTodos })
}
