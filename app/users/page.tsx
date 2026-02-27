import { getServerSession } from 'next-auth'

import { authOptions } from '@/lib/auth'
import { connectDB } from '@/lib/mongodb'
import User from '@/models/User'
import Todo from '@/models/Todo'
import { format } from 'date-fns'
import { User as UserType } from '@/types/user'
import mongoose from 'mongoose'
import UserExploreCard from './user-explore-card'

export default async function UsersPage() {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
        return null
    }

    await connectDB()

    const currentUser = await User.findById(session.user.id).select('following').lean<{ following?: mongoose.Types.ObjectId[] }>()
    const followingIds = new Set((currentUser?.following ?? []).map(id => id.toString()))

    const users: UserType[] = await User.find({ _id: { $ne: session.user.id } })
        .sort({ createdAt: -1 })
        .lean()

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

    return (
        <div className='mx-auto max-w-5xl space-y-4'>
            <div>
                <h1 className='text-2xl font-bold text-center'>Explore</h1>
                <p className='text-center text-sm mt-2 text-muted-foreground'>Find other users and what they have been up to</p>
            </div>

            <div className='space-y-3'>
                {users.map(user => {
                    const displayName = user.name?.trim() || 'Unknown User'
                    const fallbackInitial = displayName.charAt(0).toUpperCase() || 'U'

                    const dateDisplay = user.createdAt ? format(new Date(user.createdAt), 'MMM dd, h:mm a') : 'Recent'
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
                            initialFollowersCount={followersCount}
                            followingCount={followingCount}
                            initiallyFollowing={followingIds.has(user._id.toString())}
                        />
                    )
                })}

                {users.length === 0 && <p className='text-sm text-muted-foreground'>No other users found.</p>}
            </div>
        </div>
    )
}
