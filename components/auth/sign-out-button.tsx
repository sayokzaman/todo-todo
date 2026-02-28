'use client'

import { useTransition } from 'react'
import { signOut } from 'next-auth/react'
import { LogOut } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'

export default function SignOutButton() {
    const [isPending, startTransition] = useTransition()

    const handleSignOut = () => {
        startTransition(async () => {
            await signOut({ callbackUrl: '/signin' })
        })
    }

    return (
        <Button variant='ghost' className='w-full justify-start px-2' disabled={isPending} onClick={handleSignOut}>
            {isPending ? <Spinner className='h-4 w-4' /> : <LogOut className='h-4 w-4' />}
            Sign out
        </Button>
    )
}
