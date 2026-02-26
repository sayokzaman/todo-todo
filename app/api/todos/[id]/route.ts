import { NextResponse } from 'next/server'
import mongoose from 'mongoose'
import { getServerSession } from 'next-auth'

import { authOptions } from '@/lib/auth'
import { connectDB } from '@/lib/mongodb'
import Todo from '@/models/Todo'

type RouteContext = {
    params: Promise<{
        id: string
    }>
}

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

    return NextResponse.json({ success: true })
}
