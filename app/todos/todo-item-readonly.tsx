import type { Todo } from '@/types/todo'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import { CalendarIcon, CheckCircle2, GlobeIcon, LockIcon, StarIcon } from 'lucide-react'
import { differenceInCalendarDays, format, startOfDay } from 'date-fns'

type TodoItemReadonlyProps = {
    todo: Todo
}

export default function TodoItemReadonly({ todo }: TodoItemReadonlyProps) {
    const dueDate = todo.dueDate ? new Date(todo.dueDate) : null
    const dateDisplay = todo.updatedAt ? format(new Date(todo.updatedAt), 'MMM dd, h:mm a') : todo.createdAt ? format(new Date(todo.createdAt), 'MMM dd, h:mm a') : 'Recent'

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

    return (
        <Card className={cn('relative flex flex-col gap-2 pb-4', todo.completed && 'bg-muted/20')}>
            <CardHeader className='flex justify-between items-start'>
                <div className='flex items-start gap-3'>
                    <div className='relative flex items-center justify-center mt-1'>
                        <input type='checkbox' checked={todo.completed} readOnly disabled className='h-5 w-5 rounded-full border-2 border-primary accent-primary cursor-not-allowed opacity-60' />
                    </div>

                    <div className='space-y-1 flex-1'>
                        <h3 className={cn('font-semibold leading-none tracking-tight text-lg transition-all', todo.completed && 'text-muted-foreground line-through')}>{todo.title}</h3>
                        <p className={cn('text-sm leading-relaxed text-muted-foreground whitespace-pre-wrap', todo.completed && 'opacity-60')}>{todo.content}</p>
                    </div>
                </div>

                {todo.favorite && <StarIcon className='h-5 w-5 text-yellow-500 fill-yellow-500' />}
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

                        {todo.completed && (
                            <Badge className='bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/20 gap-1'>
                                <CheckCircle2 className='h-3 w-3' /> Done
                            </Badge>
                        )}

                        {dueDateStatus && (
                            <Badge variant={dueDateStatus.variant} className='gap-1 text-[10px] tracking-wider flex items-center font-semibold'>
                                <span className='size-2 rounded-full bg-destructive' />
                                <span>{dueDateStatus.label}</span>
                            </Badge>
                        )}
                    </div>
                </div>
            </CardContent>
        </Card>
    )
}
