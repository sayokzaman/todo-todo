import { Input } from '@/components/ui/input'
import { SearchIcon } from 'lucide-react'
import React from 'react'

const SearchBar = () => {
    return (
        <div className='w-full relative'>
            <Input placeholder='Search todos...' className='rounded-xl w-full pl-8' />
            <SearchIcon className='absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4' />
        </div>
    )
}

export default SearchBar
