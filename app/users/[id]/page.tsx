import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getServerSession } from 'next-auth'
import mongoose from 'mongoose'
import { format } from 'date-fns'

import { authOptions } from '@/lib/auth'
import { connectDB } from '@/lib/mongodb'
import User from '@/models/User'
import Todo from '@/models/Todo'
import type { Todo as TodoType } from '@/types/todo'
import type { User as UserType } from '@/types/user'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardTitle } from '@/components/ui/card'
import { CalendarIcon, ChevronLeftIcon, NotebookPenIcon, UsersIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import TodoItemReadonly from '@/app/todos/todo-item-readonly'
import TodoList from '@/app/todos/todo-list'

type PageProps = {
    params: Promise<{ id: string }>
}

export default async function UserShowPage({ params }: PageProps) {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
        return null
    }

    const { id } = await params

    if (!mongoose.Types.ObjectId.isValid(id)) {
        notFound()
    }

    await connectDB()

    const user = (await User.findById(id).lean()) as UserType | null

    if (!user) {
        notFound()
    }

    const todos =
        id === session.user.id
            ? ((await Todo.find({
                  userId: id,
                  deleted: { $ne: true }
              })
                  .sort({ favorite: -1, createdAt: -1 })
                  .lean()) as TodoType[])
            : ((await Todo.find({
                  userId: id,
                  visibility: 'public',
                  deleted: { $ne: true }
              })
                  .sort({ favorite: -1, createdAt: -1 })
                  .lean()) as TodoType[])

    const serializedTodos: TodoType[] = todos.map(todo => ({
        ...todo,
        _id: todo._id.toString(),
        userId: todo.userId?.toString(),
        favorite: Boolean(todo.favorite),
        dueDate: todo.dueDate ? new Date(todo.dueDate).toISOString() : null,
        createdAt: todo.createdAt ? new Date(todo.createdAt).toISOString() : null,
        updatedAt: todo.updatedAt ? new Date(todo.updatedAt).toISOString() : null
    }))

    const displayName = user.name?.trim() || 'Unknown User'
    const fallbackInitial = displayName.charAt(0).toUpperCase() || 'U'
    const joinedDate = user.createdAt ? format(new Date(user.createdAt), 'MMM dd, yyyy') : 'Unknown'
    const followersCount = Array.isArray(user.followers) ? user.followers.length : 0
    const followingCount = Array.isArray(user.following) ? user.following.length : 0

    return (
        <div className='mx-auto max-w-5xl space-y-4'>
            <div className='flex items-center gap-4'>
                <Button asChild variant='outline' size='icon'>
                    <Link href='/users'>
                        <ChevronLeftIcon className='h-4 w-4' />
                    </Link>
                </Button>

                <h1 className='text-2xl font-bold'>User Profile</h1>
            </div>

            <Card className='py-4 justify-center'>
                <CardContent className='flex items-start gap-3'>
                    {user.image ? (
                        <Image src={user.image} alt={displayName} width={72} height={72} className='h-18 w-18 sm:size-32 rounded-full object-cover' />
                    ) : (
                        <div className='h-18 w-18 sm:size-32 rounded-full border flex items-center justify-center text-base font-semibold text-muted-foreground'>{fallbackInitial}</div>
                    )}

                    <div className='py-4 flex-1'>
                        <div className='border-b pb-2 space-y-1'>
                            <CardTitle className='capitalize'>{displayName}</CardTitle>
                            <p className='text-sm text-muted-foreground'>{user.email ?? 'No email'}</p>
                        </div>

                        <div className='mt-3 flex items-center gap-2'>
                            <h2 className='text-xs font-medium text-muted-foreground mb-1'>Overview: </h2>

                            <div className='flex items-center gap-2 flex-wrap'>
                                <Badge variant='secondary' className='gap-1 text-[10px] tracking-wider flex items-center font-semibold'>
                                    <CalendarIcon className='h-3 w-3' />
                                    Joined: <span>{joinedDate}</span>
                                </Badge>

                                <Badge className='gap-1 text-[10px] tracking-wider flex items-center font-semibold'>
                                    <NotebookPenIcon className='h-3 w-3' />
                                    Public Todos: <span>{serializedTodos.length}</span>
                                </Badge>

                                <Badge variant='outline' className='gap-1 text-[10px] tracking-wider flex items-center font-semibold'>
                                    <UsersIcon className='h-3 w-3' />
                                    Followers: <span>{followersCount}</span>
                                </Badge>

                                <Badge variant='outline' className='gap-1 text-[10px] tracking-wider flex items-center font-semibold'>
                                    <UsersIcon className='h-3 w-3' />
                                    Following: <span>{followingCount}</span>
                                </Badge>
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {id === session.user.id ? (
                <>
                    <h2 className='text-lg font-semibold'>My Todos</h2>
                    <TodoList initialTodos={serializedTodos} />
                </>
            ) : (
                <section className='space-y-3'>
                    <h2 className='text-lg font-semibold'>Public Todos</h2>

                    {serializedTodos.length === 0 ? <p className='text-sm text-muted-foreground'>This user has no public todos yet.</p> : serializedTodos.map(todo => <TodoItemReadonly key={todo._id} todo={todo} />)}
                </section>
            )}
        </div>
    )
}
