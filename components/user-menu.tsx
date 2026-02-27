import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverDescription, PopoverHeader, PopoverTitle, PopoverTrigger } from '@/components/ui/popover'
import { authOptions } from '@/lib/auth'
import { LogOut, SmileIcon } from 'lucide-react'
import { getServerSession } from 'next-auth'
import Image from 'next/image'
import Link from 'next/link'

const UserMenu = async () => {
    const session = await getServerSession(authOptions)

    return (
        <Popover>
            <PopoverTrigger asChild>
                <Button asChild variant='outline' size='sm' className='rounded-full p-0 hover:outline-10 hover:outline-primary'>
                    <Image src={session?.user?.image || ''} alt={session?.user?.name || ''} width={32} height={32} className='rounded-full' />
                </Button>
            </PopoverTrigger>

            <PopoverContent align='end' className='w-52 mt-1 px-0 py-2'>
                <PopoverHeader className='text-base border-b pb-1 px-3'>
                    <PopoverTitle>{session?.user?.name}</PopoverTitle>
                    <PopoverDescription className='text-xs'>{session?.user?.email}</PopoverDescription>
                </PopoverHeader>

                <div className='pt-2 px-1'>
                    <Link href={`/users/${session?.user?.id}`}>
                        <Button variant='ghost' className='w-full justify-start px-2'>
                            <SmileIcon className='h-4 w-4' />
                            View Profile
                        </Button>
                    </Link>

                    <Link href='/api/auth/signout?callbackUrl=/'>
                        <Button variant='ghost' className='w-full justify-start px-2'>
                            <LogOut className='h-4 w-4' />
                            Sign out
                        </Button>
                    </Link>
                </div>
            </PopoverContent>
        </Popover>
    )
}

export default UserMenu
