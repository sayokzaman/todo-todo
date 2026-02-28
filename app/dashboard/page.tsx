import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { connectDB } from '@/lib/mongodb'
import Todo from '@/models/Todo'
import User from '@/models/User'
import type { Todo as TodoType } from '@/types/todo'
import DashboardContent from './dashboard-content'

type RelatedUser = {
    _id: string
    name?: string
    email?: string
    image?: string
}

type RelatedTodo = {
    _id: string
    userId: string
    title: string
    completed: boolean
    createdAt?: string | null
}

type CommunityUserData = {
    userId: string
    name: string
    email: string
    image: string | undefined
    todos: RelatedTodo[]
}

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

    const currentUser = await User.findById(session.user.id).select('followers following').lean<{ followers?: { toString(): string }[]; following?: { toString(): string }[] }>()

    const followingIds = Array.isArray(currentUser?.following) ? currentUser.following.map(userId => userId.toString()) : []
    const followerIds = Array.isArray(currentUser?.followers) ? currentUser.followers.map(userId => userId.toString()) : []
    const relatedIds = Array.from(new Set([...followingIds, ...followerIds]))

    const relatedUsersRaw: RelatedUser[] =
        relatedIds.length > 0
            ? await User.find({ _id: { $in: relatedIds } })
                  .select('name email image')
                  .lean<RelatedUser[]>()
            : []

    const relatedTodosRaw: TodoType[] =
        relatedIds.length > 0
            ? await Todo.find({
                  userId: { $in: relatedIds },
                  visibility: 'public',
                  deleted: { $ne: true }
              })
                  .sort({ createdAt: -1 })
                  .lean<TodoType[]>()
            : []

    const todosByUserId = new Map<string, RelatedTodo[]>()

    for (const todoItem of relatedTodosRaw) {
        const ownerId = todoItem.userId?.toString()
        if (!ownerId) {
            continue
        }

        const existing = todosByUserId.get(ownerId) ?? []
        existing.push({
            _id: todoItem._id.toString(),
            userId: ownerId,
            title: todoItem.title,
            completed: todoItem.completed,
            createdAt: todoItem.createdAt ? new Date(todoItem.createdAt).toISOString() : null
        })
        todosByUserId.set(ownerId, existing)
    }

    const usersById = new Map(relatedUsersRaw.map(user => [user._id.toString(), user]))

    const buildCommunityUsers = (ids: string[]): CommunityUserData[] =>
        ids
            .map(userId => {
                const user = usersById.get(userId)
                if (!user) {
                    return null
                }

                return {
                    userId,
                    name: user.name?.trim() || 'Unknown User',
                    email: user.email ?? 'No email',
                    image: user.image,
                    todos: todosByUserId.get(userId) ?? []
                }
            })
            .filter((item): item is CommunityUserData => Boolean(item))

    const followingUsers = buildCommunityUsers(followingIds)
    const followerUsers = buildCommunityUsers(followerIds)

    return (
        <div className='mx-auto max-w-6xl space-y-4'>
            <div>
                <h1 className='text-2xl font-bold text-center'>
                    Welcome, <span className='capitalize'>{session.user.name} 🎉</span>
                </h1>
                <p className='text-center text-sm mt-2 text-muted-foreground'>A quick view of your todo schedule and daily workload.</p>
            </div>

            <DashboardContent todos={serializedTodos} followingUsers={followingUsers} followerUsers={followerUsers} />
        </div>
    )
}
