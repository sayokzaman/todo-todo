import { Button } from '@/components/ui/button'
import Link from 'next/link'

export default function Home() {
    return (
        <div className='h-screen flex justify-center items-center gap-2'>
            <Button asChild>
                <Link href='/api/auth/signin?callbackUrl=/dashboard'>Sign up</Link>
            </Button>
        </div>
    )
}
