'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { HomeIcon, NotebookPenIcon, PlusIcon, UsersIcon } from 'lucide-react'
import Image from 'next/image'

type MobileNavProps = {
    userId: string
    userImage: string | null
}

export default function MobileNav({ userId, userImage }: MobileNavProps) {
    const pathname = usePathname()
    const isAuthRoute = pathname === '/signin' || pathname === '/signup'

    if (isAuthRoute) {
        return null
    }

    return (
        <nav className='fixed inset-x-0 bottom-0 z-50 border-t bg-muted/80 backdrop-blur-lg md:hidden'>
            <div className='mx-auto flex h-16 max-w-5xl items-center justify-between px-4'>
                <Link href='/dashboard'>
                    <Button variant='ghost' size='icon' className={cn('h-10 w-10', pathname === '/dashboard' && 'bg-primary text-secondary')}>
                        <HomeIcon className='h-5 w-5' />
                        <span className='sr-only'>Dashboard</span>
                    </Button>
                </Link>

                <Link href='/todos'>
                    <Button variant='ghost' size='icon' className={cn('h-10 w-10', pathname.startsWith('/todos') && 'bg-primary text-secondary')}>
                        <NotebookPenIcon className='h-5 w-5' />
                        <span className='sr-only'>Todos</span>
                    </Button>
                </Link>

                <Link href='/todos?create=1'>
                    <Button size='icon' className='h-12 w-12 rounded-full'>
                        <PlusIcon className='h-6 w-6' />
                        <span className='sr-only'>Create Todo</span>
                    </Button>
                </Link>

                <Link href='/users'>
                    <Button variant='ghost' size='icon' className={cn('h-10 w-10', pathname.startsWith('/users') && pathname !== `/users/${userId}` && 'bg-primary text-secondary')}>
                        <UsersIcon className='h-5 w-5' />
                        <span className='sr-only'>Users</span>
                    </Button>
                </Link>

                <Link href={`/users/${userId}`}>
                    <Button variant='ghost' size='icon' className={cn('h-10 w-10', pathname === `/users/${userId}` && 'bg-primary text-secondary')}>
                        <Image src={userImage || ''} alt={'Profile'} width={32} height={32} className='rounded-full' />
                    </Button>
                </Link>
            </div>
        </nav>
    )
}
