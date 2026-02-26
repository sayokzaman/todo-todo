'use client'

import { useEffect, useOptimistic, useState } from 'react'
import CreateTodoForm from './create-todo-form'
import TodoItem from './todo-item'
import type { Todo } from '@/types/todo'
import DeleteTodoModal from '@/app/dashboard/delete-todo-modal'

type TodoListProps = {
    initialTodos: Todo[]
}

export default function TodoList({ initialTodos }: TodoListProps) {
    const [todos, setTodos] = useState(initialTodos)

    useEffect(() => {
        setTodos(initialTodos)
    }, [initialTodos])

    const [optimisticTodos, addOptimisticTodo] = useOptimistic(todos, (state: Todo[], newTodo: Todo) => [newTodo, ...state])

    const [deleteModalData, setDeleteModalData] = useState<Todo | null>(null)

    return (
        <div className='space-y-4'>
            <CreateTodoForm addOptimisticTodo={addOptimisticTodo} setTodos={setTodos} />

            {optimisticTodos.map(todo => (
                <TodoItem key={todo._id} todo={todo} setDeleteModalData={setDeleteModalData} />
            ))}

            <DeleteTodoModal modalData={deleteModalData} setModalData={setDeleteModalData} />
        </div>
    )
}
