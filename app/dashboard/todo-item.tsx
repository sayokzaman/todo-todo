'use client'

import type { Todo } from '@/types/todo'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

type TodoItemProps = {
    todo: Todo
    setDeleteModalData: (todo: Todo | null) => void
}

export default function TodoItem({ todo, setDeleteModalData }: TodoItemProps) {
    return (
        <>
            <div className={`flex flex-col gap-4 border p-3 rounded-md transition-opacity truncate ${todo.pending ? 'opacity-50' : ''}`}>
                <div className='flex items-center gap-2'>
                    <input type='checkbox' checked={todo.completed} readOnly />
                    <span className={cn('text-wrap', todo.completed ? 'line-through text-gray-400' : '')}>{todo.title}</span>
                </div>

                <Button variant='destructive' size='sm' onClick={() => setDeleteModalData(todo)}>
                    Delete
                </Button>
            </div>
        </>
    )
}
