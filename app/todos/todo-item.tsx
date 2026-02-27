'use client'

import { useTransition } from 'react'
import type { Todo } from '@/types/todo'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import { Trash2Icon, GlobeIcon, LockIcon, CalendarIcon, CheckCircle2, EllipsisVerticalIcon } from 'lucide-react'
import { differenceInCalendarDays, format, startOfDay } from 'date-fns'
import { updateTodoCompletion } from '@/app/actions/todo'
import { toast } from 'sonner'
import { Spinner } from '@/components/ui/spinner'

const MIN_PENDING_MS = 300

type TodoItemProps = {
    todo: Todo
    setDeleteModalData: (todo: Todo | null) => void
    onTodoUpdated: (todo: Todo) => void
}

export default function TodoItem({ todo, setDeleteModalData, onTodoUpdated }: TodoItemProps) {
    const [isPending, startTransition] = useTransition()
    const localCompleted = todo.completed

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

    return (
        <div className={cn('group relative flex flex-col gap-3 p-5 rounded-xl border bg-card text-card-foreground shadow-sm transition-all hover:shadow-md', (todo.pending || isPending) && 'opacity-60 grayscale-[0.5]', localCompleted && 'bg-muted/20')}>
            <div>
                <div className='flex items-start gap-3'>
                    <div className='relative flex items-center justify-center mt-1'>
                        <input type='checkbox' checked={localCompleted} onChange={event => handleCompletionChange(event.target.checked)} className='h-5 w-5 rounded-full border-2 border-primary accent-primary cursor-pointer transition-transform active:scale-90' />
                    </div>

                    <div className='space-y-1 flex-1'>
                        <h3 className={cn('font-semibold leading-none tracking-tight text-lg transition-all', localCompleted && 'text-muted-foreground line-through')}>{todo.title}</h3>
                        <p className={cn('text-sm leading-relaxed text-muted-foreground line-clamp-3 whitespace-pre-wrap', localCompleted && 'opacity-60')}>{todo.content}</p>
                    </div>
                </div>

                <div>
                    <Button variant='ghost' size='sm' className='absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity h-8 w-8 p-0 text-muted-foreground hover:text-primary hover:bg-primary/10' onClick={() => setDeleteModalData(todo)}>
                        <EllipsisVerticalIcon className='h-4 w-4' />
                        <span className='sr-only'>Task options</span>
                    </Button>
                </div>
            </div>

            <div className='flex items-center justify-between border-t pt-3 mt-1'>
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

                        {dueDateStatus && (
                            <Badge variant={dueDateStatus.variant} className='gap-1 text-[10px] tracking-wider flex items-center font-semibold'>
                                <span className='size-2 rounded-full bg-destructive' />
                                <span>{dueDateStatus.label}</span>
                            </Badge>
                        )}
                    </div>
                </div>

                <Button variant='ghost' size='sm' className='h-8 w-8 p-0 text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors' onClick={() => setDeleteModalData(todo)}>
                    <Trash2Icon className='h-4 w-4' />
                    <span className='sr-only'>Delete task</span>
                </Button>
            </div>
        </div>
    )
}
