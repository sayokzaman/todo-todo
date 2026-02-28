import { getServerSession } from 'next-auth'

import { authOptions } from '@/lib/auth'
import { connectDB } from '@/lib/mongodb'
import User from '@/models/User'
import Todo from '@/models/Todo'
import { format } from 'date-fns'
import { User as UserType } from '@/types/user'
import mongoose from 'mongoose'
import UserExploreCard from './user-explore-card'
import UserSearchBar, { type UserRelationFilter, type UserTodoFilter } from './user-search-bar'

type TodoPreview = {
    _id: mongoose.Types.ObjectId
    title: string
    completed: boolean
    userId: mongoose.Types.ObjectId
    createdAt: Date | null
}

type UsersPageProps = {
    searchParams?: Promise<{
        q?: string
        relation?: string
        todo?: string
    }>
}

const escapeRegex = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

const isValidRelation = (value?: string): value is UserRelationFilter => value === 'all' || value === 'following' || value === 'not-following'
const isValidTodoFilter = (value?: string): value is UserTodoFilter => value === 'all' || value === 'with-public' || value === 'without-public'

export default async function UsersPage({ searchParams }: UsersPageProps) {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
        return null
    }

    await connectDB()

    const currentUser = await User.findById(session.user.id).select('following').lean<{ following?: mongoose.Types.ObjectId[] }>()
    const followingObjectIds = currentUser?.following ?? []
    const followingIds = new Set(followingObjectIds.map(id => id.toString()))

    const resolvedSearchParams = await searchParams
    const query = resolvedSearchParams?.q?.trim() ?? ''
    const relation = isValidRelation(resolvedSearchParams?.relation) ? resolvedSearchParams?.relation : 'all'
    const todo = isValidTodoFilter(resolvedSearchParams?.todo) ? resolvedSearchParams?.todo : 'all'

    if (relation === 'following' && followingObjectIds.length === 0) {
        return (
            <div className='mx-auto max-w-5xl space-y-4'>
                <div>
                    <h1 className='text-2xl font-bold text-center'>Explore</h1>
                    <p className='text-center text-sm mt-2 text-muted-foreground'>Find other users and what they have been up to</p>
                </div>

                <UserSearchBar initialQuery={query} relation={relation} todo={todo} />

                <p className='text-sm text-muted-foreground'>No users match your search and filters.</p>
            </div>
        )
    }

    const userFilter: Record<string, unknown>[] = [{ _id: { $ne: new mongoose.Types.ObjectId(session.user.id) } }]

    if (query) {
        const safePattern = escapeRegex(query)
        userFilter.push({
            $or: [{ name: { $regex: safePattern, $options: 'i' } }, { email: { $regex: safePattern, $options: 'i' } }]
        })
    }

    if (relation === 'following') {
        userFilter.push({ _id: { $in: followingObjectIds } })
    }

    if (relation === 'not-following' && followingObjectIds.length > 0) {
        userFilter.push({ _id: { $nin: followingObjectIds } })
    }

    const usersMatch = userFilter.length === 1 ? userFilter[0] : { $and: userFilter }

    const users: UserType[] = await User.find(usersMatch).sort({ createdAt: -1 }).lean()

    const userIds = users.map(user => new mongoose.Types.ObjectId(user._id))

    const todoCounts = await Todo.aggregate<{ _id: mongoose.Types.ObjectId; count: number }>([
        {
            $match: {
                userId: { $in: userIds },
                visibility: 'public',
                deleted: { $ne: true }
            }
        },
        {
            $group: {
                _id: '$userId',
                count: { $sum: 1 }
            }
        }
    ])

    const todoCountByUserId = new Map(todoCounts.map(item => [item._id.toString(), item.count]))
    const filteredUsers = users.filter(user => {
        const publicTodoCount = todoCountByUserId.get(user._id.toString()) ?? 0

        if (todo === 'with-public') {
            return publicTodoCount > 0
        }

        if (todo === 'without-public') {
            return publicTodoCount === 0
        }

        return true
    })

    const filteredUserIds = filteredUsers.map(user => new mongoose.Types.ObjectId(user._id))
    const recentTodos = await Todo.find({
        userId: { $in: filteredUserIds },
        visibility: 'public',
        deleted: { $ne: true }
    })
        .select('title completed userId createdAt')
        .sort({ createdAt: -1 })
        .lean<TodoPreview[]>()

    const todoPreviewByUserId = new Map<string, { title: string; completed: boolean; date: string | null }[]>()

    for (const todoItem of recentTodos) {
        const ownerId = todoItem.userId.toString()
        const existing = todoPreviewByUserId.get(ownerId) ?? []

        if (existing.length >= 2) {
            continue
        }

        existing.push({
            title: todoItem.title,
            completed: todoItem.completed,
            date: todoItem.createdAt ? new Date(todoItem.createdAt).toISOString() : null
        })

        todoPreviewByUserId.set(ownerId, existing)
    }

    return (
        <div className='mx-auto max-w-5xl space-y-4'>
            <div>
                <h1 className='text-2xl font-bold text-center'>Explore</h1>
                <p className='text-center text-sm mt-2 text-muted-foreground'>Find other users and what they have been up to</p>
            </div>

            <UserSearchBar initialQuery={query} relation={relation} todo={todo} />

            <div className='space-y-3'>
                {filteredUsers.map(user => {
                    const displayName = user.name?.trim() || 'Unknown User'
                    const fallbackInitial = displayName.charAt(0).toUpperCase() || 'U'

                    const dateDisplay = user.createdAt ? format(new Date(user.createdAt), 'MMM dd yyyy') : 'Recent'
                    const publicTodoCount = todoCountByUserId.get(user._id.toString()) ?? 0
                    const followersCount = Array.isArray(user.followers) ? user.followers.length : 0
                    const followingCount = Array.isArray(user.following) ? user.following.length : 0

                    return (
                        <UserExploreCard
                            key={user._id.toString()}
                            userId={user._id.toString()}
                            displayName={displayName}
                            fallbackInitial={fallbackInitial}
                            image={user.image}
                            email={user.email}
                            dateDisplay={dateDisplay}
                            publicTodoCount={publicTodoCount}
                            recentTodos={todoPreviewByUserId.get(user._id.toString()) ?? []}
                            initialFollowersCount={followersCount}
                            followingCount={followingCount}
                            initiallyFollowing={followingIds.has(user._id.toString())}
                        />
                    )
                })}

                {filteredUsers.length === 0 && <p className='text-center text-sm text-muted-foreground'>No users match your search and filters.</p>}
            </div>
        </div>
    )
}
