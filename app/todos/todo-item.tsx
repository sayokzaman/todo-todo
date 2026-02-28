'use client'

import { useState, useTransition } from 'react'
import type { Todo } from '@/types/todo'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import { Trash2Icon, GlobeIcon, LockIcon, CalendarIcon, CheckCircle2, EllipsisVerticalIcon, RotateCcwIcon, StarIcon, PencilIcon } from 'lucide-react'
import { differenceInCalendarDays, format, startOfDay } from 'date-fns'
import { updateTodoCompletion, updateTodoFavorite } from '@/app/actions/todo'
import { toast } from 'sonner'
import { Spinner } from '@/components/ui/spinner'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Popover, PopoverContent, PopoverDescription, PopoverHeader, PopoverTitle, PopoverTrigger } from '@/components/ui/popover'
import EditTodoForm from './edit-todo-form'

const MIN_PENDING_MS = 300

type TodoItemProps = {
    todo: Todo
    setDeleteModalData: (todo: Todo | null) => void
    onTodoUpdated: (todo: Todo) => void
}

export default function TodoItem({ todo, setDeleteModalData, onTodoUpdated }: TodoItemProps) {
    const [isPending, startTransition] = useTransition()
    const [isEditOpen, setIsEditOpen] = useState(false)
    const localCompleted = todo.completed
    const isDeleted = Boolean(todo.deleted)

    const dateDisplay = todo.updatedAt ? format(new Date(todo.updatedAt), 'MMM dd, h:mm a') : 'Recent'
    const dueDate = todo.dueDate ? new Date(todo.dueDate) : null
    const dueDateStatus = (() => {
        if (!dueDate) {
            return null
        }

        const daysUntilDue = differenceInCalendarDays(startOfDay(dueDate), startOfDay(new Date()))

        if (daysUntilDue < 0) {
            return {
                label: 'Overdue',
                variant: 'destructive' as const
            }
        }

        if (daysUntilDue === 0) {
            return {
                label: 'Today',
                variant: 'secondary' as const
            }
        }

        if (daysUntilDue <= 5) {
            return {
                label: `Due in ${daysUntilDue} day${daysUntilDue > 1 ? 's' : ''}`,
                variant: 'secondary' as const
            }
        }

        return {
            label: `Due ${format(dueDate, 'MMM dd, yyyy')}`,
            variant: 'outline' as const
        }
    })()

    const handleCompletionChange = (checked: boolean) => {
        if (isDeleted) {
            return
        }

        const nextMutationVersion = Math.max((todo.completionVersion ?? 0) + 1, Date.now())

        onTodoUpdated({
            ...todo,
            completed: checked,
            completionVersion: nextMutationVersion
        })

        startTransition(async () => {
            await new Promise(resolve => setTimeout(resolve, MIN_PENDING_MS))

            const result = await updateTodoCompletion(todo._id, checked, nextMutationVersion)

            if (!result.success || !result.todo) {
                toast.error(result.error ?? 'Failed to update todo status')
                return
            }

            onTodoUpdated(result.todo)
        })
    }

    const handleRestore = () => {
        if (!isDeleted) {
            return
        }

        startTransition(async () => {
            const response = await fetch(`/api/todos/${todo._id}`, {
                method: 'PATCH'
            })

            if (!response.ok) {
                toast.error('Failed to restore todo')
                return
            }

            const payload: { success: boolean; todo?: Todo } = await response.json()

            if (!payload.success || !payload.todo) {
                toast.error('Failed to restore todo')
                return
            }

            onTodoUpdated(payload.todo)
            toast.success('Todo restored')
        })
    }

    const handleFavoriteToggle = () => {
        if (isDeleted) {
            return
        }

        const nextFavorite = !Boolean(todo.favorite)

        onTodoUpdated({
            ...todo,
            favorite: nextFavorite
        })

        startTransition(async () => {
            const result = await updateTodoFavorite(todo._id, nextFavorite)

            if (!result.success || !result.todo) {
                toast.error(result.error ?? 'Failed to update favorite status')
                onTodoUpdated({
                    ...todo,
                    favorite: Boolean(todo.favorite)
                })
                return
            }

            onTodoUpdated(result.todo)
        })
    }

    return (
        <>
            <Card className={cn('group relative flex flex-col gap-2 pb-4', (todo.pending || isPending) && 'opacity-60 grayscale-[0.5]', localCompleted && 'bg-muted/20', isDeleted && 'border-dashed')}>
                <CardHeader>
                    <div className='flex items-start gap-3'>
                        <div className='relative flex items-center justify-center mt-1'>
                            <input
                                type='checkbox'
                                checked={localCompleted}
                                disabled={isDeleted || isPending}
                                onChange={event => handleCompletionChange(event.target.checked)}
                                className='h-5 w-5 rounded-full border-2 border-primary accent-primary cursor-pointer transition-transform active:scale-90 disabled:cursor-not-allowed disabled:opacity-50'
                            />
                        </div>

                        <div className='space-y-1 flex gap-2 items-start flex-1'>
                            <div>
                                <h3 className={cn('font-semibold leading-none tracking-tight text-lg transition-all', localCompleted && 'text-muted-foreground line-through')}>{todo.title}</h3>
                                <p className={cn('text-sm leading-relaxed text-muted-foreground line-clamp-3 whitespace-pre-wrap', localCompleted && 'opacity-60')}>{todo.content}</p>
                            </div>

                            {todo.deleted && (
                                <div className='flex items-center gap-2 pt-2'>
                                    <Badge variant='outline' className='text-destructive border-destructive'>
                                        Deleted
                                    </Badge>
                                </div>
                            )}
                        </div>
                    </div>

                    <Popover>
                        <PopoverTrigger asChild>
                            <Button variant='ghost' size='sm' className='absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity h-8 w-8 p-0 text-muted-foreground hover:text-primary hover:bg-primary/20 rounded-full'>
                                <EllipsisVerticalIcon className='h-4 w-4' />
                                <span className='sr-only'>Task options</span>
                            </Button>
                        </PopoverTrigger>
                        <PopoverContent align='end' className='w-32 mt-1 px-1 py-2'>
                            <PopoverHeader>
                                <PopoverTitle className='px-1'>Actions</PopoverTitle>
                                <PopoverDescription />
                            </PopoverHeader>

                            <div className='px-1'>
                                {isDeleted ? (
                                    <Button variant='outline' className='w-full justify-start px-2' onClick={handleRestore} disabled={isPending}>
                                        <RotateCcwIcon className='h-4 w-4' />
                                        Restore
                                        <span className='sr-only'>Task options</span>
                                    </Button>
                                ) : (
                                    <div className='space-y-2'>
                                        <Button variant='outline' className='w-full justify-start px-2' onClick={() => setIsEditOpen(true)} disabled={isPending || localCompleted || isDeleted}>
                                            <PencilIcon className='h-4 w-4' />
                                            Edit
                                            <span className='sr-only'>Edit todo</span>
                                        </Button>

                                        <Button variant='destructive' className='w-full justify-start px-2' onClick={() => setDeleteModalData(todo)} disabled={isPending}>
                                            <Trash2Icon className='h-4 w-4' />
                                            Delete
                                            <span className='sr-only'>Task options</span>
                                        </Button>
                                    </div>
                                )}
                            </div>
                        </PopoverContent>
                    </Popover>
                </CardHeader>

                <CardContent className='flex items-center justify-between border-t pt-3 mt-1'>
                    <div className='flex gap-2 items-center'>
                        <span className='text-sm text-muted-foreground'>Tags:</span>

                        <div className='flex flex-wrap gap-2'>
                            {todo.visibility === 'public' ? (
                                <Badge variant='secondary' className='gap-1 text-[10px] uppercase tracking-wider flex items-center font-semibold'>
                                    <GlobeIcon className='h-3 w-3' /> <span>Public</span>
                                </Badge>
                            ) : (
                                <Badge variant='outline' className='gap-1 text-[10px] uppercase tracking-wider flex items-center font-semibold'>
                                    <LockIcon className='h-3 w-3' /> <span>Private</span>
                                </Badge>
                            )}

                            <Badge className='gap-1 text-[10px] uppercase tracking-wider flex items-center font-semibold'>
                                <CalendarIcon className='h-3 w-3' />
                                <span>{dateDisplay}</span>
                            </Badge>

                            {todo.pending || isPending ? (
                                <Badge className='bg-yellow-500/10 text-yellow-600 hover:bg-yellow-500/20 gap-1'>
                                    <Spinner className='h-3 w-3' /> Pending
                                </Badge>
                            ) : (
                                localCompleted && (
                                    <Badge className='bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/20 gap-1'>
                                        <CheckCircle2 className='h-3 w-3' /> Done
                                    </Badge>
                                )
                            )}

                            {!localCompleted && dueDateStatus && (
                                <Badge variant={dueDateStatus.variant} className='gap-1 text-[10px] tracking-wider flex items-center font-semibold'>
                                    <span className='size-2 rounded-full bg-destructive' />
                                    <span>{dueDateStatus.label}</span>
                                </Badge>
                            )}
                        </div>
                    </div>

                    {/* Mark as favorite TODO */}
                    <Button variant='ghost' size='sm' onClick={handleFavoriteToggle} disabled={isDeleted || isPending} className='h-8 w-8 p-0 text-muted-foreground hover:text-yellow-500 hover:bg-yellow-500/10 transition-colors disabled:opacity-50'>
                        <StarIcon className={cn('h-4 w-4 transition-colors', todo.favorite && 'fill-yellow-500 text-yellow-500')} />
                        <span className='sr-only'>{todo.favorite ? 'Remove from favorites' : 'Mark as favorite'}</span>
                    </Button>
                </CardContent>
            </Card>

            <EditTodoForm key={`${todo._id}-${isEditOpen ? 'open' : 'closed'}-${todo.updatedAt ?? ''}`} open={isEditOpen} onOpenChange={setIsEditOpen} todo={todo} onTodoUpdated={onTodoUpdated} />
        </>
    )
}
