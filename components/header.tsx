import Link from 'next/link'
import { ModeToggle } from '@/components/mode-toggle'
import UserMenu from '@/components/user-menu'
import { Button } from '@/components/ui/button'

export default async function Header() {
    return (
        <header className='fixed inset-x-0 top-0 z-50 border-b bg-background/90 backdrop-blur-lg'>
            <div className='mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4'>
                <nav className='flex items-center gap-4 text-sm font-medium'>
                    <Link className='hover:text-primary transition-colors' href='/'>
                        Home
                    </Link>
                    <Link className='hover:text-primary transition-colors' href='/todos'>
                        <Button variant='ghost'>My Todos</Button>
                    </Link>
                </nav>

                <div className='flex items-center gap-2'>
                    <ModeToggle />

                    <UserMenu />
                </div>
            </div>
        </header>
    )
}
