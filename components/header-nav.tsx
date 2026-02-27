'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { HomeIcon, NotebookPenIcon, UsersIcon } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'

export default function HeaderNav() {
    const pathname = usePathname()

    return (
        <div className='flex items-center gap-3'>
            <nav className='flex items-center gap-2 text-sm font-medium'>
                <Tooltip>
                    <TooltipTrigger asChild>
                        <Link className='hover:text-primary transition-colors' href='/dashboard'>
                            <Button variant='ghost' size='icon' className={cn('bg-background', pathname === '/dashboard' && 'bg-primary/10 text-primary')}>
                                <HomeIcon className='h-4 w-4' />
                            </Button>
                        </Link>
                    </TooltipTrigger>
                    <TooltipContent>
                        <p>Dashboard</p>
                    </TooltipContent>
                </Tooltip>

                <Tooltip>
                    <TooltipTrigger asChild>
                        <Link className='hover:text-primary transition-colors' href='/todos'>
                            <Button variant='ghost' size='icon' className={cn('bg-background', pathname.startsWith('/todos') && 'bg-primary text-secondary')}>
                                <NotebookPenIcon className='h-4 w-4' />
                            </Button>
                        </Link>
                    </TooltipTrigger>
                    <TooltipContent>
                        <p>Todos</p>
                    </TooltipContent>
                </Tooltip>

                <Tooltip>
                    <TooltipTrigger asChild>
                        <Link className='hover:text-primary transition-colors' href='/users'>
                            <Button variant='ghost' size='icon' className={cn('bg-background', pathname.startsWith('/users') && 'bg-primary/10 text-primary')}>
                                <UsersIcon className='h-4 w-4' />
                            </Button>
                        </Link>
                    </TooltipTrigger>
                    <TooltipContent>
                        <p>Users</p>
                    </TooltipContent>
                </Tooltip>
            </nav>
        </div>
    )
}
