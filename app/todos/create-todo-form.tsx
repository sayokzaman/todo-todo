'use client'

import { useEffect, useState, useTransition } from 'react'
import { createTodo } from '@/app/actions/todo'
import type { Todo } from '@/types/todo'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { CalendarIcon, GlobeIcon, LockIcon, PlusCircleIcon } from 'lucide-react'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { toast } from 'sonner'
import { Spinner } from '@/components/ui/spinner'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Calendar } from '@/components/ui/calendar'
import { format } from 'date-fns'
import { cn } from '@/lib/utils'

type CreateTodoFormProps = {
    addOptimisticTodo: (todo: Todo) => void
    setTodos: React.Dispatch<React.SetStateAction<Todo[]>>
    autoOpen?: boolean
}

export default function CreateTodoForm({ addOptimisticTodo, setTodos, autoOpen = false }: CreateTodoFormProps) {
    const [open, setOpen] = useState(autoOpen)
    const [title, setTitle] = useState('')
    const [content, setContent] = useState('')
    const [visibility, setVisibility] = useState<'private' | 'public'>('private')
    const [dueDate, setDueDate] = useState<Date | undefined>(undefined)
    const [error, setError] = useState('')
    const [isPending, startTransition] = useTransition()

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        setError('')

        const tempId = 'temp-' + Date.now()

        const formData = new FormData()
        formData.append('title', title)
        formData.append('content', content)
        formData.append('visibility', visibility)
        formData.append('dueDate', dueDate ? format(dueDate, 'yyyy-MM-dd') : '')

        setOpen(false)

        startTransition(async () => {
            addOptimisticTodo({
                _id: tempId,
                title,
                content,
                visibility,
                dueDate: dueDate ? new Date(Date.UTC(dueDate.getFullYear(), dueDate.getMonth(), dueDate.getDate())).toISOString() : null,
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
        setContent('')
        setVisibility('private')
        setDueDate(undefined)
    }

    useEffect(() => {
        if (error) {
            toast.error(error, {
                description: 'Please try again later.'
            })
        }
    }, [error])

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button className='justify-center gap-2 rounded-xl'>
                    <PlusCircleIcon className='h-4 w-4' />
                    Create New
                </Button>
            </DialogTrigger>
            <DialogContent className='sm:max-w-xl'>
                <DialogHeader className='space-y-1'>
                    <DialogTitle className='text-center'>Create New Todo</DialogTitle>
                </DialogHeader>

                <form onSubmit={handleSubmit} className='space-y-4'>
                    <div className='space-y-1.5'>
                        <label htmlFor='todo-title' className='text-xs font-medium text-muted-foreground'>
                            Title <span className='text-red-500'>*</span>
                        </label>
                        <Input id='todo-title' value={title} onChange={e => setTitle(e.target.value)} placeholder='What needs to be done?' />
                    </div>

                    <div className='space-y-1.5'>
                        <label htmlFor='todo-content' className='text-xs font-medium text-muted-foreground'>
                            Content <span className='text-red-500'>*</span>
                        </label>
                        <Textarea id='todo-content' value={content} className='min-h-32 resize-none' onChange={e => setContent(e.target.value)} placeholder='Add a short description...' />
                    </div>

                    <div className='space-y-1.5'>
                        <label htmlFor='todo-visibility' className='text-xs font-medium text-muted-foreground'>
                            Visibility <span className='text-red-500'>*</span>
                        </label>
                        <div id='todo-visibility' className='flex items-center justify-between rounded-md border border-input px-3 py-2'>
                            <div className='flex items-center gap-2 text-sm text-muted-foreground'>
                                {visibility === 'public' ? <GlobeIcon className='h-4 w-4' /> : <LockIcon className='h-4 w-4' />}
                                <span>{visibility === 'public' ? 'Public' : 'Private'}</span>
                            </div>
                            <Switch checked={visibility === 'public'} onCheckedChange={checked => setVisibility(checked ? 'public' : 'private')} aria-label='Toggle todo visibility' />
                        </div>
                    </div>

                    <div className='space-y-1.5'>
                        <label htmlFor='todo-due-date' className='text-xs font-medium text-muted-foreground'>
                            Due Date <span className='text-muted-foreground/80'>(optional)</span>
                        </label>
                        <div className='flex items-center gap-2'>
                            <Popover>
                                <PopoverTrigger asChild>
                                    <Button id='todo-due-date' type='button' variant='outline' className={cn('w-full justify-start text-left font-normal', !dueDate && 'text-muted-foreground')}>
                                        <CalendarIcon className='mr-2 h-4 w-4' />
                                        {dueDate ? format(dueDate, 'PPP') : 'Pick a date'}
                                    </Button>
                                </PopoverTrigger>
                                <PopoverContent className='w-auto p-0' align='start'>
                                    <Calendar mode='single' selected={dueDate} onSelect={setDueDate} initialFocus />
                                </PopoverContent>
                            </Popover>
                            <Button type='button' variant='ghost' className='px-3 text-xs' onClick={() => setDueDate(undefined)}>
                                Unassigned
                            </Button>
                        </div>
                    </div>

                    <div className='flex items-center justify-end gap-2 border-t pt-3'>
                        <Button type='submit' disabled={isPending} className='min-w-28'>
                            {isPending ? (
                                <span className='inline-flex items-center gap-2'>
                                    <Spinner className='h-4 w-4' />
                                    Creating
                                </span>
                            ) : (
                                'Create Todo'
                            )}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    )
}
