'use client'

import { useState, useTransition } from 'react'
import { createTodo } from '@/app/actions/todo'
import type { Todo } from '@/types/todo'

type CreateTodoFormProps = {
    addOptimisticTodo: (todo: Todo) => void
    setTodos: React.Dispatch<React.SetStateAction<Todo[]>>
}

export default function CreateTodoForm({ addOptimisticTodo, setTodos }: CreateTodoFormProps) {
    const [title, setTitle] = useState('')
    const [error, setError] = useState('')
    const [isPending, startTransition] = useTransition()

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        setError('')

        const tempId = 'temp-' + Date.now()

        const formData = new FormData()
        formData.append('title', title)

        startTransition(async () => {
            addOptimisticTodo({
                _id: tempId,
                title,
                completed: false,
                pending: true
            })

            const result = await createTodo(null, formData)

            if (!result.success || !result.todo) {
                setError(result.error ?? 'Unable to create todo')

                setTodos(prev => prev.filter(todo => todo._id !== tempId))

                return
            }

            setTodos(prev => [result.todo, ...prev.filter(todo => todo._id !== tempId)])
        })

        setTitle('')
    }

    return (
        <form onSubmit={handleSubmit} className='flex gap-2'>
            <input value={title} onChange={e => setTitle(e.target.value)} placeholder='Add new todo...' className='flex-1 border px-3 py-2 rounded-md' />

            <button type='submit' disabled={isPending} className='bg-black text-white px-4 py-2 rounded-md disabled:opacity-50'>
                {isPending ? 'Creating...' : 'Create'}
            </button>

            {error && <p className='text-red-500 text-sm mt-2'>{error}</p>}
        </form>
    )
}
