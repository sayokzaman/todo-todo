import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { connectDB } from '@/lib/mongodb'
import Todo from '@/models/Todo'
import type { Todo as TodoType } from '@/types/todo'
import DashboardContent from './dashboard-content'

export default async function DashboardPage() {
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

    return (
        <div className='mx-auto max-w-6xl space-y-4'>
            <div>
                <h1 className='text-2xl font-bold text-center'>Dashboard</h1>
                <p className='text-center text-sm mt-2 text-muted-foreground'>A quick view of your todo schedule and daily workload.</p>
            </div>

            <DashboardContent todos={serializedTodos} />
        </div>
    )
}
