import { connectDB } from '@/lib/mongodb'
import ActivityLog from '@/models/ActivityLog'

type ActivityEntityType = 'todo' | 'user'
type ActivityTone = 'positive' | 'negative'

type LogActivityInput = {
    userId: string
    action: string
    tone: ActivityTone
    entityType: ActivityEntityType
    entityId: string
    metadata?: Record<string, unknown>
}

type ActivityLogDocument = {
    _id: { toString: () => string }
    userId: { toString: () => string }
    action: string
    tone: ActivityTone
    entityType: ActivityEntityType
    entityId: { toString: () => string }
    metadata?: Record<string, unknown>
    createdAt?: Date | string | null
    updatedAt?: Date | string | null
}

export async function logActivity({ userId, action, tone, entityType, entityId, metadata = {} }: LogActivityInput) {
    await connectDB()

    await ActivityLog.create({
        userId,
        action,
        tone,
        entityType,
        entityId,
        metadata
    })
}

export const serializeActivityLog = (log: ActivityLogDocument) => ({
    _id: log._id.toString(),
    userId: log.userId.toString(),
    action: log.action,
    tone: log.tone,
    entityType: log.entityType,
    entityId: log.entityId.toString(),
    metadata: log.metadata ?? {},
    createdAt: log.createdAt ? new Date(log.createdAt).toISOString() : null,
    updatedAt: log.updatedAt ? new Date(log.updatedAt).toISOString() : null
})
