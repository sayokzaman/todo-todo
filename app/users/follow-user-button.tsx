'use client'

import { useTransition } from 'react'
import { Button } from '@/components/ui/button'
import { CheckIcon, PlusIcon } from 'lucide-react'
import { toast } from 'sonner'
import { Spinner } from '@/components/ui/spinner'

type FollowUserButtonProps = {
    userId: string
    isFollowing: boolean
    onFollowingChange: (nextFollowing: boolean, followersCount?: number) => void
}

export default function FollowUserButton({ userId, isFollowing, onFollowingChange }: FollowUserButtonProps) {
    const [isPending, startTransition] = useTransition()

    const handleClick = () => {
        startTransition(async () => {
            const previous = isFollowing
            const next = !previous
            onFollowingChange(next)

            try {
                const response = await fetch(`/api/users/${userId}/follow`, {
                    method: previous ? 'DELETE' : 'POST'
                })

                if (!response.ok) {
                    onFollowingChange(previous)
                    toast.error(previous ? 'Failed to unfollow user' : 'Failed to follow user')
                    return
                }

                const payload: { success: boolean; following: boolean; followersCount?: number } = await response.json()

                if (!payload.success) {
                    onFollowingChange(previous)
                    toast.error(previous ? 'Failed to unfollow user' : 'Failed to follow user')
                    return
                }

                onFollowingChange(payload.following, payload.followersCount)
            } catch (error) {
                onFollowingChange(previous)
                toast.error(previous ? 'Failed to unfollow user' : 'Failed to follow user')
                console.error(error)
            }
        })
    }

    return (
        <Button onClick={handleClick} disabled={isPending} variant={isFollowing ? 'outline' : 'default'}>
            {isPending ? <Spinner className='h-4 w-4' /> : isFollowing ? <CheckIcon className='h-4 w-4' /> : <PlusIcon className='h-4 w-4' />}
            {isPending ? 'Loading...' : isFollowing ? 'Following' : 'Follow'}
        </Button>
    )
}
