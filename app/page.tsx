import { Button } from '@/components/ui/button'
import Link from 'next/link'

export default function Home() {
    return (
        <div className='flex min-h-[calc(100vh-7rem)] justify-center items-center gap-2'>
            <Button asChild>
                <Link href='/api/auth/signin?callbackUrl=/dashboard'>Sign up</Link>
            </Button>
        </div>
    )
}
