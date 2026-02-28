'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { CalendarIcon, ExternalLinkIcon, NotebookPenIcon, UsersIcon } from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import FollowUserButton from './follow-user-button'
import { cn } from '@/lib/utils'
import { format } from 'date-fns'

type UserExploreCardProps = {
    userId: string
    displayName: string
    fallbackInitial: string
    image?: string
    email?: string
    dateDisplay: string
    publicTodoCount: number
    recentTodos: { title: string; completed: boolean; date: string | null }[]
    initialFollowersCount: number
    followingCount: number
    initiallyFollowing: boolean
}

export default function UserExploreCard({ userId, displayName, fallbackInitial, image, email, dateDisplay, publicTodoCount, recentTodos, initialFollowersCount, followingCount, initiallyFollowing }: UserExploreCardProps) {
    const [isFollowing, setIsFollowing] = useState(initiallyFollowing)
    const [followersCount, setFollowersCount] = useState(initialFollowersCount)

    const handleFollowingChange = (nextFollowing: boolean, nextFollowersCount?: number) => {
        setIsFollowing(previousFollowing => {
            if (typeof nextFollowersCount === 'number') {
                setFollowersCount(Math.max(0, nextFollowersCount))

                if (nextFollowing === previousFollowing) {
                    return previousFollowing
                }

                return nextFollowing
            }

            if (nextFollowing === previousFollowing) {
                return previousFollowing
            }

            setFollowersCount(previousCount => Math.max(0, previousCount + (nextFollowing ? 1 : -1)))
            return nextFollowing
        })
    }

    return (
        <Card className='gap-3 pb-4'>
            <CardHeader className='flex items-center justify-between'>
                <div className='flex items-center gap-3'>
                    {image ? <Image src={image} alt={displayName} width={40} height={40} className='h-10 w-10 rounded-full object-cover' /> : <div className='h-10 w-10 rounded-full border flex items-center justify-center text-sm font-semibold text-muted-foreground'>{fallbackInitial}</div>}

                    <div>
                        <div className='flex gap-2 items-center'>
                            <Link href={`/users/${userId}`} className='font-medium truncate capitalize hover:underline underline-offset-2'>
                                {displayName}
                            </Link>
                            <ExternalLinkIcon className='h-4 w-4 text-muted-foreground' />
                        </div>

                        <p className='text-sm text-muted-foreground truncate'>{email ?? 'No email'}</p>
                    </div>
                </div>

                <FollowUserButton userId={userId} isFollowing={isFollowing} onFollowingChange={handleFollowingChange} />
            </CardHeader>

            <CardContent className='flex items-center justify-between border-t pt-3 mt-1'>
                <div className='flex gap-2 items-center'>
                    <span className='text-sm text-muted-foreground'>Tags:</span>

                    <div className='flex flex-wrap gap-2'>
                        <Badge className='gap-1 text-[10px] tracking-wider flex items-center font-semibold'>
                            <NotebookPenIcon className='h-3 w-3' />
                            Todos: <span>{publicTodoCount}</span>
                        </Badge>

                        <Badge variant='outline' className='gap-1 text-[10px] tracking-wider flex items-center font-semibold'>
                            <UsersIcon className='h-3 w-3' />
                            Followers: <span>{followersCount}</span>
                        </Badge>

                        <Badge variant='outline' className='gap-1 text-[10px] tracking-wider flex items-center font-semibold'>
                            <UsersIcon className='h-3 w-3' />
                            Following: <span>{followingCount}</span>
                        </Badge>

                        <Badge variant='secondary' className='gap-1 text-[10px] tracking-wider flex items-center font-semibold'>
                            <CalendarIcon className='h-3 w-3' />
                            Joined: <span className='uppercase'>{dateDisplay}</span>
                        </Badge>
                    </div>
                </div>
            </CardContent>

            <CardContent className='border-t pt-3'>
                <div className='space-y-1 flex items-start gap-2'>
                    <p className='text-sm text-muted-foreground'>Todos:</p>

                    {recentTodos.length > 0 ? (
                        <div className='space-y-1 w-full'>
                            {recentTodos.map((todo, index) => (
                                <Card key={index} className='gap-2 py-2 rounded-sm w-full max-w-md bg-background/50 border-border/70'>
                                    <CardContent className='px-3 flex justify-between items-center'>
                                        <div className='flex items-center gap-2 justify-start'>
                                            <input type='checkbox' className='h-4 w-4 rounded-full border-2 border-primary accent-primary cursor-pointer transition-transform active:scale-90 disabled:cursor-not-allowed disabled:opacity-50' checked={todo.completed} readOnly />

                                            <span className={cn('text-sm', todo.completed ? 'line-through' : '')}>{todo.title}</span>
                                        </div>

                                        <Badge variant='outline' className='gap-1 text-[10px] tracking-wider flex items-center font-semibold'>
                                            <CalendarIcon className='h-3 w-3' />
                                            {todo.date ? format(new Date(todo.date), 'h:mm a, MMM dd') : 'Recent'}
                                        </Badge>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    ) : (
                        <p className='text-sm text-muted-foreground'>No public todos yet.</p>
                    )}
                </div>
            </CardContent>
        </Card>
    )
}
