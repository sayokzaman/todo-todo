'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { CalendarIcon, ExternalLinkIcon, NotebookPenIcon, UsersIcon } from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import FollowUserButton from './follow-user-button'

type UserExploreCardProps = {
    userId: string
    displayName: string
    fallbackInitial: string
    image?: string
    email?: string
    dateDisplay: string
    publicTodoCount: number
    initialFollowersCount: number
    followingCount: number
    initiallyFollowing: boolean
}

export default function UserExploreCard({ userId, displayName, fallbackInitial, image, email, dateDisplay, publicTodoCount, initialFollowersCount, followingCount, initiallyFollowing }: UserExploreCardProps) {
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
        </Card>
    )
}
