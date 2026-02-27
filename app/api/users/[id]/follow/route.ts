import { NextResponse } from 'next/server'
import mongoose from 'mongoose'
import { getServerSession } from 'next-auth'

import { authOptions } from '@/lib/auth'
import { connectDB } from '@/lib/mongodb'
import User from '@/models/User'
import { logActivity } from '@/lib/audit-log'

type RouteContext = {
    params: Promise<{
        id: string
    }>
}

export async function POST(_: Request, context: RouteContext) {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
        return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await context.params

    if (!mongoose.Types.ObjectId.isValid(id)) {
        return NextResponse.json({ success: false, error: 'Invalid user id' }, { status: 400 })
    }

    if (session.user.id === id) {
        return NextResponse.json({ success: false, error: 'Cannot follow yourself' }, { status: 400 })
    }

    await connectDB()

    const targetUserExists = await User.exists({ _id: id })
    if (!targetUserExists) {
        return NextResponse.json({ success: false, error: 'User not found' }, { status: 404 })
    }

    const sourceUser = await User.findById(session.user.id).select('following').lean<{ following?: mongoose.Types.ObjectId[] }>()
    const wasFollowing = Array.isArray(sourceUser?.following) ? sourceUser.following.some(followingId => followingId.toString() === id) : false

    await User.updateOne({ _id: session.user.id }, { $addToSet: { following: id } })
    await User.updateOne({ _id: id }, { $addToSet: { followers: session.user.id } })

    await logActivity({
        userId: session.user.id,
        action: 'Follow',
        tone: 'positive',
        entityType: 'user',
        entityId: id,
        metadata: {
            changes: [
                {
                    field: 'following',
                    previous: wasFollowing,
                    next: true
                }
            ]
        }
    })

    const targetUser = await User.findById(id).select('followers').lean<{ followers?: mongoose.Types.ObjectId[] }>()
    const followersCount = Array.isArray(targetUser?.followers) ? targetUser.followers.length : 0

    return NextResponse.json({ success: true, following: true, followersCount })
}

export async function DELETE(_: Request, context: RouteContext) {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
        return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await context.params

    if (!mongoose.Types.ObjectId.isValid(id)) {
        return NextResponse.json({ success: false, error: 'Invalid user id' }, { status: 400 })
    }

    if (session.user.id === id) {
        return NextResponse.json({ success: false, error: 'Cannot unfollow yourself' }, { status: 400 })
    }

    await connectDB()

    const sourceUser = await User.findById(session.user.id).select('following').lean<{ following?: mongoose.Types.ObjectId[] }>()
    const wasFollowing = Array.isArray(sourceUser?.following) ? sourceUser.following.some(followingId => followingId.toString() === id) : false

    await User.updateOne({ _id: session.user.id }, { $pull: { following: id } })
    await User.updateOne({ _id: id }, { $pull: { followers: session.user.id } })

    await logActivity({
        userId: session.user.id,
        action: 'Unfollow',
        tone: 'negative',
        entityType: 'user',
        entityId: id,
        metadata: {
            changes: [
                {
                    field: 'following',
                    previous: wasFollowing,
                    next: false
                }
            ]
        }
    })

    const targetUser = await User.findById(id).select('followers').lean<{ followers?: mongoose.Types.ObjectId[] }>()
    const followersCount = Array.isArray(targetUser?.followers) ? targetUser.followers.length : 0

    return NextResponse.json({ success: true, following: false, followersCount })
}
