import type { Todo } from '@/types/todo'

const toTimestamp = (value?: Date | string | null) => {
    if (!value) {
        return 0
    }

    const timestamp = new Date(value).getTime()
    return Number.isFinite(timestamp) ? timestamp : 0
}

export const compareTodosByFavoriteAndCreatedAtDesc = (first: Todo, second: Todo) => {
    const firstFavorite = Boolean(first.favorite)
    const secondFavorite = Boolean(second.favorite)

    if (firstFavorite !== secondFavorite) {
        return firstFavorite ? -1 : 1
    }

    const firstCreatedAt = toTimestamp(first.createdAt)
    const secondCreatedAt = toTimestamp(second.createdAt)

    if (firstCreatedAt !== secondCreatedAt) {
        return secondCreatedAt - firstCreatedAt
    }

    return toTimestamp(second.updatedAt) - toTimestamp(first.updatedAt)
}
