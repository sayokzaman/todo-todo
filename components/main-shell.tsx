'use client'

import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'

type MainShellProps = {
    children: React.ReactNode
}

export default function MainShell({ children }: MainShellProps) {
    const pathname = usePathname()
    const isAuthRoute = pathname === '/signin' || pathname === '/signup'

    return <main className={cn('w-full', isAuthRoute ? 'pb-0 px-0 pt-16' : 'mx-auto max-w-5xl px-4 pb-24 pt-20 md:pb-8')}>{children}</main>
}
