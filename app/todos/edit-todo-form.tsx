'use client'

import { useEffect, useState, useTransition } from 'react'
import { format } from 'date-fns'
import { CalendarIcon, GlobeIcon, LockIcon } from 'lucide-react'
import { toast } from 'sonner'

import type { Todo } from '@/types/todo'
import { updateTodoDetails } from '@/app/actions/todo'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Spinner } from '@/components/ui/spinner'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'

type EditTodoFormProps = {
    open: boolean
    onOpenChange: (open: boolean) => void
    todo: Todo
    onTodoUpdated: (todo: Todo) => void
}

export default function EditTodoForm({ open, onOpenChange, todo, onTodoUpdated }: EditTodoFormProps) {
    const [title, setTitle] = useState(todo.title)
    const [content, setContent] = useState(todo.content ?? '')
    const [visibility, setVisibility] = useState<'private' | 'public'>(todo.visibility)
    const [dueDate, setDueDate] = useState<Date | undefined>(todo.dueDate ? new Date(todo.dueDate) : undefined)
    const [error, setError] = useState('')
    const [isPending, startTransition] = useTransition()

    useEffect(() => {
        if (!error) {
            return
        }

        toast.error(error)
    }, [error])

    const handleSubmit = (event: React.FormEvent) => {
        event.preventDefault()
        setError('')

        if (todo.completed || todo.deleted) {
            setError('Completed or deleted todos cannot be updated')
            return
        }

        startTransition(async () => {
            const result = await updateTodoDetails({
                todoId: todo._id,
                title,
                content,
                visibility,
                dueDate: dueDate ? format(dueDate, 'yyyy-MM-dd') : null
            })

            if (!result.success || !result.todo) {
                setError(result.error ?? 'Failed to update todo')
                return
            }

            onTodoUpdated(result.todo)
            onOpenChange(false)
            toast.success('Todo updated')
        })
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className='sm:max-w-xl'>
                <DialogHeader className='space-y-1'>
                    <DialogTitle className='text-center'>Edit Todo</DialogTitle>
                </DialogHeader>

                <form onSubmit={handleSubmit} className='space-y-4'>
                    <div className='space-y-1.5'>
                        <label htmlFor='edit-todo-title' className='text-xs font-medium text-muted-foreground'>
                            Title <span className='text-red-500'>*</span>
                        </label>
                        <Input id='edit-todo-title' value={title} onChange={event => setTitle(event.target.value)} placeholder='What needs to be done?' disabled={isPending} />
                    </div>

                    <div className='space-y-1.5'>
                        <label htmlFor='edit-todo-content' className='text-xs font-medium text-muted-foreground'>
                            Content <span className='text-red-500'>*</span>
                        </label>
                        <Textarea id='edit-todo-content' value={content} className='min-h-32 resize-none' onChange={event => setContent(event.target.value)} placeholder='Add a short description...' disabled={isPending} />
                    </div>

                    <div className='space-y-1.5'>
                        <label htmlFor='edit-todo-visibility' className='text-xs font-medium text-muted-foreground'>
                            Visibility <span className='text-red-500'>*</span>
                        </label>
                        <div id='edit-todo-visibility' className='flex items-center justify-between rounded-md border border-input px-3 py-2'>
                            <div className='flex items-center gap-2 text-sm text-muted-foreground'>
                                {visibility === 'public' ? <GlobeIcon className='h-4 w-4' /> : <LockIcon className='h-4 w-4' />}
                                <span>{visibility === 'public' ? 'Public' : 'Private'}</span>
                            </div>
                            <Switch checked={visibility === 'public'} onCheckedChange={checked => setVisibility(checked ? 'public' : 'private')} aria-label='Toggle todo visibility' disabled={isPending} />
                        </div>
                    </div>

                    <div className='space-y-1.5'>
                        <label htmlFor='edit-todo-due-date' className='text-xs font-medium text-muted-foreground'>
                            Due Date <span className='text-muted-foreground/80'>(optional)</span>
                        </label>
                        <div className='flex items-center gap-2'>
                            <Popover>
                                <PopoverTrigger asChild>
                                    <Button id='edit-todo-due-date' type='button' variant='outline' className={cn('w-full justify-start text-left font-normal', !dueDate && 'text-muted-foreground')} disabled={isPending}>
                                        <CalendarIcon className='mr-2 h-4 w-4' />
                                        {dueDate ? format(dueDate, 'PPP') : 'Pick a date'}
                                    </Button>
                                </PopoverTrigger>
                                <PopoverContent className='w-auto p-0' align='start'>
                                    <Calendar mode='single' selected={dueDate} onSelect={setDueDate} initialFocus />
                                </PopoverContent>
                            </Popover>
                            <Button type='button' variant='ghost' className='px-3 text-xs' onClick={() => setDueDate(undefined)} disabled={isPending}>
                                Unassigned
                            </Button>
                        </div>
                    </div>

                    <div className='flex items-center justify-end gap-2 border-t pt-3'>
                        <Button type='submit' disabled={isPending || todo.completed || Boolean(todo.deleted)} className='min-w-28'>
                            {isPending ? (
                                <span className='inline-flex items-center gap-2'>
                                    <Spinner className='h-4 w-4' />
                                    Updating
                                </span>
                            ) : (
                                'Update Todo'
                            )}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    )
}
