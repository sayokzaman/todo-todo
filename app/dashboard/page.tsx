import { authOptions } from '@/lib/auth'
import { getServerSession } from 'next-auth'
import React from 'react'

const Dashboard = async () => {
    const session = await getServerSession(authOptions)
    const user = session?.user

    return <div>{user ? <h1 className='text-2xl font-bold'>Welcome, {user?.name}</h1> : <h1>Error fetching user</h1>}</div>
}

export default Dashboard
