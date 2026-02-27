'use server'

import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { connectDB } from '@/lib/mongodb'
import Todo from '@/models/Todo'
import TodoList from './todo-list'
import { Todo as TodoType } from '@/types/todo'

type TodosPageProps = {
    searchParams?: Promise<{
        create?: string
    }>
}

export default async function TodosPage({ searchParams }: TodosPageProps) {
    const session = await getServerSession(authOptions)

    if (!session) {
        return null
    }

    await connectDB()

    const todos: TodoType[] = await Todo.find({
        userId: session.user.id,
        deleted: false
    })
        .sort({ favorite: -1, createdAt: -1 })
        .lean()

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

    const resolvedSearchParams = await searchParams
    const autoOpenCreate = resolvedSearchParams?.create === '1'

    return (
        <div className='mx-auto max-w-5xl space-y-4'>
            <div>
                <h1 className='text-2xl font-bold text-center'>My Todos</h1>
                <p className='text-center text-sm mt-2 text-muted-foreground'>Organize your tasks and stay on top of your to-do list.</p>
            </div>

            <TodoList initialTodos={serializedTodos} autoOpenCreate={autoOpenCreate} />
        </div>
    )
}
