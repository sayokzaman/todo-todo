export type Todo = {
    _id: string
    title: string
    content: string
    visibility: 'public' | 'private'
    completed: boolean
    completionVersion?: number
    favorite?: boolean
    dueDate?: Date | string | null
    userId?: string
    deleted?: boolean
    createdAt?: Date | string | null
    updatedAt?: Date | string | null
    pending?: boolean
}
