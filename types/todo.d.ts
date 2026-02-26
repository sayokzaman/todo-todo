export type Todo = {
    _id: string
    title: string
    completed: boolean
    userId?: string
    deleted?: boolean
    createdAt?: Date | string | null
    updatedAt?: Date | string | null
    pending?: boolean
}
