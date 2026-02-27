export type ActivityLogChange = {
    field: string
    previous: unknown
    next: unknown
}

export type ActivityLogMetadata = {
    changes?: ActivityLogChange[]
    [key: string]: unknown
}

export type ActivityLog = {
    _id: string
    userId: string
    action: string
    tone: 'positive' | 'negative'
    entityType: 'todo' | 'user'
    entityId: string
    metadata?: ActivityLogMetadata
    createdAt?: Date | string | null
    updatedAt?: Date | string | null
}
