import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'

import { authOptions } from '@/lib/auth'
import { connectDB } from '@/lib/mongodb'
import { serializeActivityLog } from '@/lib/audit-log'
import ActivityLog from '@/models/ActivityLog'

const ACTIVITY_LOG_LIMIT = 50

export async function GET() {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
        return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    await connectDB()

    const logs = await ActivityLog.find({ userId: session.user.id }).sort({ createdAt: -1 }).limit(ACTIVITY_LOG_LIMIT).lean()

    return NextResponse.json({
        success: true,
        logs: logs.map(serializeActivityLog)
    })
}
