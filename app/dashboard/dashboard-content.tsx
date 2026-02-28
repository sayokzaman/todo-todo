'use client'

import { useMemo, useState } from 'react'
import type { DayButton } from 'react-day-picker'
import { format, isBefore, startOfDay } from 'date-fns'
import type { Todo } from '@/types/todo'
import { Calendar, CalendarDayButton } from '@/components/ui/calendar'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import TodoItemDashboard from './todo-item-dashboard'
import { cn } from '@/lib/utils'
import { ArrowRightIcon, CalendarClock, CalendarIcon, CheckCircle2, CircleDashed, Clock3, Globe2, Layers3, Lock, NotebookPenIcon, PlusCircleIcon, TriangleAlert } from 'lucide-react'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import Image from 'next/image'

type CommunityTodo = {
    _id: string
    userId: string
    title: string
    completed: boolean
    createdAt?: string | null
}

type CommunityUser = {
    userId: string
    name: string
    email: string
    image?: string
    todos: CommunityTodo[]
}

type DashboardContentProps = {
    todos: Todo[]
    followingUsers: CommunityUser[]
    followerUsers: CommunityUser[]
}

const dateKey = (date: Date) => format(date, 'yyyy-MM-dd')

export default function DashboardContent({ todos, followingUsers, followerUsers }: DashboardContentProps) {
    const [selectedDate, setSelectedDate] = useState<Date>(new Date())
    const [allTodos, setAllTodos] = useState<Todo[]>(todos)
    const [selectedFollowingId, setSelectedFollowingId] = useState(followingUsers[0]?.userId ?? '')
    const [selectedFollowerId, setSelectedFollowerId] = useState(followerUsers[0]?.userId ?? '')

    const activeTodos = useMemo(() => allTodos.filter(todo => !todo.deleted), [allTodos])

    const todoCountByDate = useMemo(() => {
        const countMap = new Map<string, number>()

        activeTodos.forEach(todo => {
            if (!todo.dueDate) {
                return
            }

            const key = dateKey(new Date(todo.dueDate))
            countMap.set(key, (countMap.get(key) ?? 0) + 1)
        })

        return countMap
    }, [activeTodos])

    const selectedDateTodos = useMemo(() => {
        const selectedKey = dateKey(selectedDate)

        return activeTodos
            .filter(todo => todo.dueDate && dateKey(new Date(todo.dueDate)) === selectedKey)
            .sort((a, b) => {
                const aFavorite = Boolean(a.favorite)
                const bFavorite = Boolean(b.favorite)

                if (aFavorite !== bFavorite) {
                    return aFavorite ? -1 : 1
                }

                const aDate = a.dueDate ? new Date(a.dueDate).getTime() : 0
                const bDate = b.dueDate ? new Date(b.dueDate).getTime() : 0
                return aDate - bDate
            })
    }, [activeTodos, selectedDate])

    const overview = useMemo(() => {
        const today = startOfDay(new Date())
        const upcomingLimit = new Date(today)
        upcomingLimit.setDate(upcomingLimit.getDate() + 7)

        const withDueDate = activeTodos.filter(todo => todo.dueDate)
        const completed = activeTodos.filter(todo => todo.completed).length
        const pending = activeTodos.length - completed
        const privateTodos = activeTodos.filter(todo => todo.visibility === 'private').length
        const publicTodos = activeTodos.filter(todo => todo.visibility === 'public').length
        const overdue = withDueDate.filter(todo => !todo.completed && isBefore(new Date(todo.dueDate as string), today)).length
        const upcomingWeek = withDueDate.filter(todo => {
            const due = new Date(todo.dueDate as string)
            return due >= today && due < upcomingLimit
        }).length

        return {
            total: activeTodos.length,
            completed,
            pending,
            privateTodos,
            publicTodos,
            withDueDate: withDueDate.length,
            overdue,
            upcomingWeek
        }
    }, [activeTodos])

    const selectedFollowingUser = useMemo(() => followingUsers.find(user => user.userId === selectedFollowingId) ?? followingUsers[0] ?? null, [followingUsers, selectedFollowingId])

    const selectedFollowerUser = useMemo(() => followerUsers.find(user => user.userId === selectedFollowerId) ?? followerUsers[0] ?? null, [followerUsers, selectedFollowerId])

    const DayWithTodoCount = ({ day, modifiers, className, children, ...props }: React.ComponentProps<typeof DayButton>) => {
        const count = todoCountByDate.get(dateKey(day.date)) ?? 0

        return (
            <CalendarDayButton day={day} modifiers={modifiers} className={cn('relative', className)} {...props}>
                {children}
                {count > 0 && (
                    <Badge variant='destructive' className='pointer-events-none absolute -right-1 -top-1 h-5 min-w-5 rounded-full px-1 text-[10px] leading-none'>
                        {count}
                    </Badge>
                )}
            </CalendarDayButton>
        )
    }

    const updateTodo = (updatedTodo: Todo) => {
        setAllTodos(prev =>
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
        <div className='flex flex-col gap-6'>
            <Card>
                <div className='border-b pb-4 flex flex-col gap-3 justify-center items-center text-center'>
                    <CardContent>
                        <CardTitle className=''>Quick Todo Overview</CardTitle>
                    </CardContent>

                    <CardContent className='flex flex-wrap gap-2 items-center justify-center'>
                        <Badge className='bg-blue-100 text-blue-700 border border-blue-200 dark:bg-blue-500/20 dark:text-blue-300 dark:border-blue-500/30'>
                            <Layers3 className='h-3 w-3' /> Total: {overview.total}
                        </Badge>
                        <Badge className='bg-amber-100 text-amber-800 border border-amber-200 dark:bg-amber-500/20 dark:text-amber-300 dark:border-amber-500/30'>
                            <CircleDashed className='h-3 w-3' /> Pending: {overview.pending}
                        </Badge>
                        <Badge className='bg-green-100 text-green-700 border border-green-200 dark:bg-green-500/20 dark:text-green-300 dark:border-green-500/30'>
                            <CheckCircle2 className='h-3 w-3' /> Completed: {overview.completed}
                        </Badge>
                        <Badge className='bg-purple-100 text-purple-700 border border-purple-200 dark:bg-purple-500/20 dark:text-purple-300 dark:border-purple-500/30'>
                            <CalendarClock className='h-3 w-3' /> With Due Date: {overview.withDueDate}
                        </Badge>
                        <Badge className='bg-cyan-100 text-cyan-700 border border-cyan-200 dark:bg-cyan-500/20 dark:text-cyan-300 dark:border-cyan-500/30'>
                            <Clock3 className='h-3 w-3' /> Upcoming 7 Days: {overview.upcomingWeek}
                        </Badge>
                        <Badge className='bg-slate-100 text-slate-700 border border-slate-200 dark:bg-slate-500/20 dark:text-slate-300 dark:border-slate-500/30'>
                            <Lock className='h-3 w-3' /> Private: {overview.privateTodos}
                        </Badge>
                        <Badge className='bg-indigo-100 text-indigo-700 border border-indigo-200 dark:bg-indigo-500/20 dark:text-indigo-300 dark:border-indigo-500/30'>
                            <Globe2 className='h-3 w-3' /> Public: {overview.publicTodos}
                        </Badge>
                        {overview.overdue > 0 && (
                            <Badge variant='destructive'>
                                <TriangleAlert className='h-3 w-3' /> Overdue: {overview.overdue}
                            </Badge>
                        )}
                    </CardContent>
                </div>

                <div className='flex flex-col-reverse sm:flex-row gap-6 sm:gap-0'>
                    <div className='flex flex-col gap-2 w-full'>
                        <CardHeader className='pb-2 flex justify-between items-center gap-2 sm:pr-0'>
                            <div className='space-y-2'>
                                <CardTitle className='text-base'>Todos List</CardTitle>
                                <p className='text-sm text-muted-foreground'>
                                    Date: <span className='text-primary font-semibold'>{format(selectedDate, 'MMM dd, yyyy')}</span>
                                </p>
                            </div>

                            <Link href='/todos'>
                                <Button variant='outline' size='sm'>
                                    Show All
                                    <ArrowRightIcon className='h-4 w-4' />
                                </Button>
                            </Link>
                        </CardHeader>

                        <CardContent className='space-y-3 w-full overflow-auto sm:max-h-80 sm:pr-2 h-full'>
                            {selectedDateTodos.length === 0 ? (
                                <div className='flex justify-center items-center h-full flex-1 border rounded-md border-dashed p-4'>
                                    <p className='text-sm text-muted-foreground'>No todos due on this day.</p>
                                </div>
                            ) : (
                                <>
                                    {selectedDateTodos.map(todo => (
                                        <TodoItemDashboard key={todo._id} todo={todo} onTodoUpdated={updateTodo} />
                                    ))}
                                </>
                            )}
                        </CardContent>
                    </div>

                    <div>
                        <div className='flex flex-col gap-4'>
                            <CardHeader>
                                <CardTitle className='text-base'>Calendar</CardTitle>
                                <p className='text-sm text-muted-foreground'>
                                    {format(selectedDate, 'EEEE, MMM dd, yyyy')} ·{' '}
                                    <span className='text-primary font-semibold'>
                                        {selectedDateTodos.length} todo{selectedDateTodos.length === 1 ? '' : 's'}
                                    </span>
                                </p>
                            </CardHeader>

                            <CardContent className='pt-0 flex justify-center items-center'>
                                <div className='border w-fit rounded-lg'>
                                    <Calendar mode='single' selected={selectedDate} onSelect={date => date && setSelectedDate(date)} components={{ DayButton: DayWithTodoCount }} />
                                </div>
                            </CardContent>
                        </div>

                        <div className='px-6'>
                            <Link href='/todos?create=1'>
                                <Button className='mt-4 w-full'>
                                    <PlusCircleIcon className='h-4 w-4' />
                                    Add New Todo
                                </Button>
                            </Link>
                        </div>
                    </div>
                </div>
            </Card>

            <Card>
                <CardHeader className='flex items-center justify-between'>
                    <CardTitle>Community</CardTitle>

                    <Link href='/users'>
                        <Button variant='outline' size='sm'>
                            Explore All Users
                            <ArrowRightIcon className='h-4 w-4' />
                        </Button>
                    </Link>
                </CardHeader>

                <CardContent className='space-y-4 border-t'>
                    <Tabs defaultValue='following' className='pt-4'>
                        <TabsList className='grid w-full grid-cols-2'>
                            <TabsTrigger value='following' className='cursor-pointer'>
                                Following
                            </TabsTrigger>
                            <TabsTrigger value='followers' className='cursor-pointer'>
                                Followers
                            </TabsTrigger>
                        </TabsList>

                        <TabsContent value='following' className='flex flex-col md:flex-row gap-4 pt-4'>
                            <div className='md:w-5/12'>
                                <CardTitle className='text-base'>People You Follow</CardTitle>
                                <CardDescription>Select a user to view their public todos.</CardDescription>

                                <div className='pt-4'>
                                    {followingUsers.length === 0 ? (
                                        <div className='w-full border rounded-md p-4 border-dashed'>
                                            <p className='text-sm text-muted-foreground'>You are not following anyone yet.</p>
                                        </div>
                                    ) : (
                                        <div className='space-y-2'>
                                            {followingUsers.map(user => (
                                                <button
                                                    key={user.userId}
                                                    type='button'
                                                    onClick={() => setSelectedFollowingId(user.userId)}
                                                    className={cn('w-full text-left border rounded-md px-3 py-2 transition-colors', selectedFollowingUser?.userId === user.userId ? 'bg-muted border-primary/40' : 'hover:bg-muted/50')}
                                                >
                                                    <div className='flex items-center gap-3'>
                                                        <Image src={user.image ?? '/default-profile.png'} alt={user.name} width={32} height={32} className='h-8 w-8 rounded-full object-cover' />

                                                        <div className='flex-1'>
                                                            <p className='text-sm font-medium capitalize truncate'>{user.name}</p>

                                                            <p className='text-xs text-muted-foreground truncate'>{user.email}</p>
                                                        </div>

                                                        <Badge className='gap-1 text-[10px] tracking-wider flex items-center font-semibold h-fit'>
                                                            <NotebookPenIcon className='h-3 w-3' />
                                                            Todos: <span>{user.todos.length}</span>
                                                        </Badge>
                                                    </div>
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className='md:w-7/12'>
                                <Card className='gap-4 py-4'>
                                    <CardHeader>
                                        <CardTitle className='text-base'>{selectedFollowingUser ? `${selectedFollowingUser.name}'s Public Todos` : 'Public Todos'}</CardTitle>

                                        <CardDescription>{selectedFollowingUser ? `Showing public todos for ${selectedFollowingUser.name}.` : 'Select a user to see their public todos.'}</CardDescription>
                                    </CardHeader>

                                    <CardContent className='border-t pt-3'>
                                        {!selectedFollowingUser || selectedFollowingUser.todos.length === 0 ? (
                                            <p className='text-sm text-muted-foreground text-center'>No todos to show.</p>
                                        ) : (
                                            <div className='flex flex-col gap-2'>
                                                {selectedFollowingUser.todos.slice(0, 8).map((todo, index) => (
                                                    <Card key={index} className='gap-2 py-2 rounded-sm w-full bg-background/50 border-border/70'>
                                                        <CardContent className='px-3 flex justify-between items-center'>
                                                            <div className='flex items-center gap-2 justify-start'>
                                                                <input type='checkbox' className='h-4 w-4 rounded-full border-2 border-primary accent-primary cursor-pointer transition-transform active:scale-90 disabled:cursor-not-allowed disabled:opacity-50' checked={todo.completed} readOnly />

                                                                <span className={cn('text-sm', todo.completed ? 'line-through' : '')}>{todo.title}</span>
                                                            </div>

                                                            <div className='flex gap-2 items-center'>
                                                                <Badge variant='outline' className='gap-1 text-[10px] tracking-wider flex items-center font-semibold'>
                                                                    <CalendarIcon className='h-3 w-3' />
                                                                    {todo.createdAt ? format(new Date(todo.createdAt), 'h:mm a, MMM dd') : 'Recent'}
                                                                </Badge>

                                                                {todo.completed && (
                                                                    <Badge className='bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/20 gap-1'>
                                                                        <CheckCircle2 className='h-3 w-3' /> Done
                                                                    </Badge>
                                                                )}
                                                            </div>
                                                        </CardContent>
                                                    </Card>
                                                ))}
                                            </div>
                                        )}
                                    </CardContent>
                                </Card>
                            </div>
                        </TabsContent>

                        <TabsContent value='followers' className='flex flex-col md:flex-row gap-4 pt-4'>
                            <div className='md:w-5/12'>
                                <CardTitle className='text-base'>Your Followers</CardTitle>
                                <CardDescription>Select a user to view their public todos.</CardDescription>

                                <div className='pt-4'>
                                    {followerUsers.length === 0 ? (
                                        <div className='w-full border rounded-md p-4 border-dashed'>
                                            <p className='text-sm text-muted-foreground'>No followers yet.</p>
                                        </div>
                                    ) : (
                                        <div className='space-y-2'>
                                            {followerUsers.map(user => (
                                                <button
                                                    key={user.userId}
                                                    type='button'
                                                    onClick={() => setSelectedFollowerId(user.userId)}
                                                    className={cn('w-full text-left border rounded-md px-3 py-2 transition-colors', selectedFollowerUser?.userId === user.userId ? 'bg-muted border-primary/40' : 'hover:bg-muted/50')}
                                                >
                                                    <div className='flex items-center gap-3'>
                                                        <Image src={user.image ?? '/default-profile.png'} alt={user.name} width={32} height={32} className='h-8 w-8 rounded-full object-cover' />

                                                        <div className='flex-1'>
                                                            <p className='text-sm font-medium capitalize truncate'>{user.name}</p>

                                                            <p className='text-xs text-muted-foreground truncate'>{user.email}</p>
                                                        </div>

                                                        <Badge className='gap-1 text-[10px] tracking-wider flex items-center font-semibold h-fit'>
                                                            <NotebookPenIcon className='h-3 w-3' />
                                                            Todos: <span>{user.todos.length}</span>
                                                        </Badge>
                                                    </div>
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className='md:w-7/12'>
                                <Card className='gap-4 py-4'>
                                    <CardHeader>
                                        <CardTitle className='text-base'>{selectedFollowerUser ? `${selectedFollowerUser.name}'s Public Todos` : 'Public Todos'}</CardTitle>

                                        <CardDescription>{selectedFollowerUser ? `Showing public todos for ${selectedFollowerUser.name}.` : 'Select a user to see their public todos.'}</CardDescription>
                                    </CardHeader>

                                    <CardContent className='border-t pt-3'>
                                        {!selectedFollowerUser || selectedFollowerUser.todos.length === 0 ? (
                                            <p className='text-sm text-muted-foreground text-center'>No todos to show.</p>
                                        ) : (
                                            <div className='flex flex-col gap-2'>
                                                {selectedFollowerUser.todos.slice(0, 8).map((todo, index) => (
                                                    <Card key={index} className='gap-2 py-2 rounded-sm w-full bg-background/50 border-border/70'>
                                                        <CardContent className='px-3 flex justify-between items-center'>
                                                            <div className='flex items-center gap-2 justify-start'>
                                                                <input type='checkbox' className='h-4 w-4 rounded-full border-2 border-primary accent-primary cursor-pointer transition-transform active:scale-90 disabled:cursor-not-allowed disabled:opacity-50' checked={todo.completed} readOnly />

                                                                <span className={cn('text-sm', todo.completed ? 'line-through' : '')}>{todo.title}</span>
                                                            </div>

                                                            <div className='flex gap-2 items-center'>
                                                                <Badge variant='outline' className='gap-1 text-[10px] tracking-wider flex items-center font-semibold'>
                                                                    <CalendarIcon className='h-3 w-3' />
                                                                    {todo.createdAt ? format(new Date(todo.createdAt), 'h:mm a, MMM dd') : 'Recent'}
                                                                </Badge>

                                                                {todo.completed && (
                                                                    <Badge className='bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/20 gap-1'>
                                                                        <CheckCircle2 className='h-3 w-3' /> Done
                                                                    </Badge>
                                                                )}
                                                            </div>
                                                        </CardContent>
                                                    </Card>
                                                ))}
                                            </div>
                                        )}
                                    </CardContent>
                                </Card>
                            </div>
                        </TabsContent>
                    </Tabs>
                </CardContent>
            </Card>
        </div>
    )
}
