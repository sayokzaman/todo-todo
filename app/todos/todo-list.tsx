'use client'

import { useEffect, useOptimistic, useState } from 'react'
import CreateTodoForm from './create-todo-form'
import TodoItem from './todo-item'
import type { Todo } from '@/types/todo'
import DeleteTodoModal from '@/app/todos/delete-todo-modal'
import SearchBar from '@/app/todos/search-bar'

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

    const updateTodo = (updatedTodo: Todo) => {
        setTodos(prev =>
            prev.map(todo => {
                if (todo._id !== updatedTodo._id) {
                    return todo
                }

                const currentVersion = todo.completionVersion ?? 0
                const incomingVersion = updatedTodo.completionVersion ?? 0

                if (incomingVersion < currentVersion) {
                    return todo
                }

                return { ...todo, ...updatedTodo }
            })
        )
    }

    return (
        <div className='space-y-4'>
            <div className='flex gap-4'>
                <SearchBar />

                <CreateTodoForm addOptimisticTodo={addOptimisticTodo} setTodos={setTodos} />
            </div>

            {optimisticTodos.map(todo => (
                <TodoItem key={todo._id} todo={todo} setDeleteModalData={setDeleteModalData} onTodoUpdated={updateTodo} />
            ))}

            <DeleteTodoModal modalData={deleteModalData} setModalData={setDeleteModalData} />
        </div>
    )
}
