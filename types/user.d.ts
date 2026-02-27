export interface User {
    _id: string
    name: string
    email: string
    image?: string
    followers?: string[]
    following?: string[]
    createdAt?: Date | string | null
    updatedAt?: Date | string | null
}
