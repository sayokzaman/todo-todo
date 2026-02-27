import Link from 'next/link'
import { ModeToggle } from '@/components/mode-toggle'
import UserMenu from '@/components/user-menu'
import HeaderNav from '@/components/header-nav'
import ActivityLogSheet from '@/components/activity-log-sheet'

export default function Header() {
    return (
        <header className='fixed inset-x-0 top-0 z-50 border-b bg-muted/50 backdrop-blur-lg'>
            <div className='mx-auto flex h-16 w-full max-w-5xl items-center justify-between px-4'>
                <Link href='/' className='flex items-center space-x-2'>
                    <p className='text-xl font-bold'>My Todo App</p>
                </Link>

                <HeaderNav />

                <div className='flex items-center gap-2'>
                    <ActivityLogSheet />

                    <ModeToggle />

                    <UserMenu />
                </div>
            </div>
        </header>
    )
}
