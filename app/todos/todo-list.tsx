'use client'

import { useEffect, useOptimistic, useState } from 'react'
import CreateTodoForm from './create-todo-form'
import TodoItem from './todo-item'
import type { Todo } from '@/types/todo'
import DeleteTodoModal from '@/app/todos/delete-todo-modal'
import SearchBar, { type TodoFilters } from '@/app/todos/search-bar'
import { toast } from 'sonner'
import { compareTodosByFavoriteAndCreatedAtDesc } from '@/lib/todo-sort'

const SEARCH_DEBOUNCE_MS = 300

const DEFAULT_FILTERS: TodoFilters = {
    completed: 'all',
    visibility: 'all',
    due: 'all',
    deleted: 'hide'
}

type TodoListProps = {
    initialTodos: Todo[]
    autoOpenCreate?: boolean
}

export default function TodoList({ initialTodos, autoOpenCreate = false }: TodoListProps) {
    const [todos, setTodos] = useState(initialTodos)
    const [searchQuery, setSearchQuery] = useState('')
    const [debouncedQuery, setDebouncedQuery] = useState('')
    const [filters, setFilters] = useState<TodoFilters>(DEFAULT_FILTERS)
    const [searchedTodos, setSearchedTodos] = useState<Todo[] | null>(null)
    const [isSearching, setIsSearching] = useState(false)

    const hasActiveFilters = filters.completed !== DEFAULT_FILTERS.completed || filters.visibility !== DEFAULT_FILTERS.visibility || filters.due !== DEFAULT_FILTERS.due || filters.deleted !== DEFAULT_FILTERS.deleted

    const activeFilterCount = Number(filters.completed !== DEFAULT_FILTERS.completed) + Number(filters.visibility !== DEFAULT_FILTERS.visibility) + Number(filters.due !== DEFAULT_FILTERS.due) + Number(filters.deleted !== DEFAULT_FILTERS.deleted)

    const shouldUseApiResults = Boolean(debouncedQuery) || hasActiveFilters

    useEffect(() => {
        setTodos(initialTodos)
    }, [initialTodos])

    useEffect(() => {
        const timeout = setTimeout(() => {
            setDebouncedQuery(searchQuery.trim())
        }, SEARCH_DEBOUNCE_MS)

        return () => clearTimeout(timeout)
    }, [searchQuery])

    useEffect(() => {
        if (!shouldUseApiResults) {
            setIsSearching(false)
            setSearchedTodos(null)
            return
        }

        const controller = new AbortController()
        let cancelled = false

        setIsSearching(true)

        const fetchTodos = async () => {
            try {
                const searchParams = new URLSearchParams()

                if (debouncedQuery) {
                    searchParams.set('q', debouncedQuery)
                }

                searchParams.set('completed', filters.completed)
                searchParams.set('visibility', filters.visibility)
                searchParams.set('due', filters.due)
                searchParams.set('deleted', filters.deleted)

                const response = await fetch(`/api/todos?${searchParams.toString()}`, {
                    signal: controller.signal,
                    cache: 'no-store'
                })

                if (!response.ok) {
                    throw new Error('Failed to search todos')
                }

                const payload: { success: boolean; todos: Todo[] } = await response.json()

                if (cancelled) {
                    return
                }

                setSearchedTodos(payload.todos ?? [])
            } catch (error) {
                if (controller.signal.aborted) {
                    return
                }

                toast.error('Failed to fetch search results')

                console.error(error)
            } finally {
                if (!cancelled) {
                    setIsSearching(false)
                }
            }
        }

        fetchTodos()

        return () => {
            cancelled = true
            controller.abort()
        }
    }, [debouncedQuery, filters, shouldUseApiResults])

    const [optimisticTodos, addOptimisticTodo] = useOptimistic(todos, (state: Todo[], newTodo: Todo) => [newTodo, ...state])

    const [deleteModalData, setDeleteModalData] = useState<Todo | null>(null)

    const displayedTodos = [...(searchedTodos ?? optimisticTodos)].sort(compareTodosByFavoriteAndCreatedAtDesc)

    const mergeTodoUpdate = (todo: Todo, updatedTodo: Todo) => {
        if (todo._id !== updatedTodo._id) {
            return todo
        }

        const currentVersion = todo.completionVersion ?? 0
        const incomingVersion = updatedTodo.completionVersion ?? 0

        if (incomingVersion < currentVersion) {
            return todo
        }

        return { ...todo, ...updatedTodo }
    }

    const matchesCurrentSearchAndFilters = (todo: Todo) => {
        const query = debouncedQuery.toLowerCase()
        if (query) {
            const haystack = `${todo.title} ${todo.content ?? ''}`.toLowerCase()
            if (!haystack.includes(query)) {
                return false
            }
        }

        if (filters.completed === 'completed' && !todo.completed) {
            return false
        }

        if (filters.completed === 'pending' && todo.completed) {
            return false
        }

        if (filters.visibility !== 'all' && todo.visibility !== filters.visibility) {
            return false
        }

        const dueDate = todo.dueDate ? new Date(todo.dueDate) : null
        const startOfToday = new Date()
        startOfToday.setUTCHours(0, 0, 0, 0)
        const startOfTomorrow = new Date(startOfToday)
        startOfTomorrow.setUTCDate(startOfTomorrow.getUTCDate() + 1)

        if (filters.due === 'with' && !dueDate) {
            return false
        }

        if (filters.due === 'without' && dueDate) {
            return false
        }

        if (filters.due === 'today' && (!dueDate || dueDate < startOfToday || dueDate >= startOfTomorrow)) {
            return false
        }

        if (filters.due === 'overdue' && (!dueDate || dueDate >= startOfToday)) {
            return false
        }

        const isDeleted = Boolean(todo.deleted)
        if (filters.deleted === 'hide' && isDeleted) {
            return false
        }

        if (filters.deleted === 'only' && !isDeleted) {
            return false
        }

        return true
    }

    const updateTodo = (updatedTodo: Todo) => {
        setTodos(prev => prev.map(todo => mergeTodoUpdate(todo, updatedTodo)))

        setSearchedTodos(prev => {
            if (!prev) {
                return prev
            }

            return prev.map(todo => mergeTodoUpdate(todo, updatedTodo)).filter(matchesCurrentSearchAndFilters)
        })
    }

    return (
        <div className='space-y-4'>
            <div className='flex gap-4'>
                <SearchBar value={searchQuery} onChange={setSearchQuery} isSearching={isSearching} filters={filters} onFiltersChange={setFilters} hasActiveFilters={hasActiveFilters} activeFilterCount={activeFilterCount} onClearFilters={() => setFilters(DEFAULT_FILTERS)} />

                <CreateTodoForm addOptimisticTodo={addOptimisticTodo} setTodos={setTodos} autoOpen={autoOpenCreate} />
            </div>

            {displayedTodos.length > 0 ? displayedTodos.map(todo => <TodoItem key={todo._id} todo={todo} setDeleteModalData={setDeleteModalData} onTodoUpdated={updateTodo} />) : <p className='text-center text-sm text-muted-foreground'>No todos found. Try adjusting your search or filters?</p>}

            <DeleteTodoModal modalData={deleteModalData} setModalData={setDeleteModalData} />
        </div>
    )
}
