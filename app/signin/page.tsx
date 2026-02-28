import { redirect } from 'next/navigation'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import Link from 'next/link'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import OAuthButtons from '@/components/auth/oauth-buttons'

export default async function SignInPage() {
    const session = await getServerSession(authOptions)

    if (session) {
        redirect('/dashboard')
    }

    return (
        <div className='relative isolate grid min-h-[calc(100vh-4rem)] w-full lg:grid-cols-12'>
            <div className='absolute inset-0 -z-10 bg-cover bg-center bg-no-repeat' style={{ backgroundImage: "url('/signup-cover.jpg')" }} />
            <div className='absolute inset-0 -z-10 bg-black/35' />

            <div className='hidden lg:col-span-7 lg:flex lg:items-center z-10'>
                <div className='w-full space-y-4 bg-background/20 px-16 py-24 backdrop-blur-sm'>
                    <h1 className='text-balance text-5xl font-extrabold tracking-tight text-primary/90 font-mono'>
                        Todo-<span className='text-blue-400'>Todo</span>
                    </h1>

                    <h4 className='text-2xl text-gray-700 dark:text-gray-400'>
                        Start organizing all your tasks in one place, quick and easy.
                    </h4>
                </div>
            </div>

            <div className='flex items-center justify-center px-4 py-8 sm:px-6 lg:col-span-5 lg:bg-background/80 lg:backdrop-blur-sm'>
                <Card className='w-full max-w-md border-border/70 bg-card/95'>
                    <CardHeader>
                        <CardTitle className='text-2xl'>Sign in</CardTitle>
                        <CardDescription>Continue with OAuth to access your tasks.</CardDescription>
                    </CardHeader>

                    <CardContent className='space-y-4'>
                        <OAuthButtons callbackUrl='/dashboard' />

                        <p className='text-center text-sm text-muted-foreground'>
                            New here?{' '}
                            <Link href='/signup' className='underline underline-offset-4 hover:text-foreground'>
                                Create an account
                            </Link>
                        </p>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
