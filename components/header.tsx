import Link from 'next/link'
import { ModeToggle } from '@/components/mode-toggle'
import UserMenu from '@/components/user-menu'
import HeaderNav from '@/components/header-nav'
import ActivityLogSheet from '@/components/activity-log-sheet'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { Button } from '@/components/ui/button'
import MobileNav from '@/components/mobile-nav'

export default async function Header() {
    const session = await getServerSession(authOptions)
    const userId = session?.user?.id ?? null

    return (
        <>
            <header className='fixed inset-x-0 top-0 z-50 border-b bg-muted/50 backdrop-blur-lg'>
                <div className='mx-auto flex h-16 w-full max-w-5xl items-center justify-between px-4'>
                    <Link href='/' className='flex items-center space-x-2'>
                        <p className='text-xl font-bold font-mono tracking-tight'>
                            Todo-<span className='text-blue-400'>Todo</span>
                        </p>
                    </Link>

                    {session ? (
                        <div className='hidden md:block'>
                            <HeaderNav />
                        </div>
                    ) : (
                        <div />
                    )}

                    <div className='flex items-center gap-2'>
                        {session ? <ActivityLogSheet /> : null}

                        <ModeToggle />

                        {session ? (
                            <UserMenu />
                        ) : (
                            <>
                                <Button variant='outline' asChild>
                                    <Link href='/signin'>Sign in</Link>
                                </Button>
                                <Button asChild>
                                    <Link href='/signup'>Sign up</Link>
                                </Button>
                            </>
                        )}
                    </div>
                </div>
            </header>

            {userId ? <MobileNav userId={userId} userImage={session?.user?.image ?? null} /> : null}
        </>
    )
}
