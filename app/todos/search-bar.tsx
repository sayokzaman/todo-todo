import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { ListFilterIcon, SearchIcon } from 'lucide-react'
import { Spinner } from '@/components/ui/spinner'
import { Popover, PopoverContent, PopoverDescription, PopoverHeader, PopoverTitle, PopoverTrigger } from '@/components/ui/popover'

export type TodoFilters = {
    completed: 'all' | 'completed' | 'pending'
    visibility: 'all' | 'public' | 'private'
    due: 'all' | 'with' | 'without' | 'today' | 'overdue'
    deleted: 'hide' | 'only' | 'all'
}

type SearchBarProps = {
    value: string
    onChange: (value: string) => void
    isSearching: boolean
    filters: TodoFilters
    onFiltersChange: (filters: TodoFilters) => void
    hasActiveFilters: boolean
    activeFilterCount: number
    onClearFilters: () => void
}

const SearchBar = ({ value, onChange, isSearching, filters, onFiltersChange, hasActiveFilters, activeFilterCount, onClearFilters }: SearchBarProps) => {
    const setFilter = <K extends keyof TodoFilters>(key: K, nextValue: TodoFilters[K]) => {
        onFiltersChange({
            ...filters,
            [key]: nextValue
        })
    }

    return (
        <div className='w-full relative'>
            <Input placeholder='Search todos...' className='rounded-xl w-full pl-8 pr-20' value={value} onChange={event => onChange(event.target.value)} />
            <SearchIcon className='absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4' />

            {isSearching && <Spinner className='absolute right-14 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground' />}

            <Popover>
                <PopoverTrigger asChild>
                    <Button variant='ghost' className='absolute right-1 top-1/2 -translate-y-1/2 h-8 rounded-full p-0'>
                        {hasActiveFilters && activeFilterCount > 0 && <Badge className='absolute -top-3 -right-2 min-w-5 h-5 px-1 rounded-full flex items-center justify-center text-[10px] leading-none'>{activeFilterCount}</Badge>}
                        <ListFilterIcon className='h-4 w-4' />
                        Filters
                    </Button>
                </PopoverTrigger>
                <PopoverContent className='w-80'>
                    <PopoverHeader>
                        <PopoverTitle>Filter Todos</PopoverTitle>
                        <PopoverDescription>Refine your list by status, visibility, due date, and delete state.</PopoverDescription>
                    </PopoverHeader>

                    <div className='space-y-3 p-1'>
                        <div className='space-y-1.5'>
                            <p className='text-xs font-medium text-muted-foreground'>Completed</p>
                            <div className='flex flex-wrap gap-2'>
                                <Button variant={filters.completed === 'all' ? 'default' : 'outline'} size='sm' onClick={() => setFilter('completed', 'all')}>
                                    All
                                </Button>
                                <Button variant={filters.completed === 'completed' ? 'default' : 'outline'} size='sm' onClick={() => setFilter('completed', 'completed')}>
                                    Completed
                                </Button>
                                <Button variant={filters.completed === 'pending' ? 'default' : 'outline'} size='sm' onClick={() => setFilter('completed', 'pending')}>
                                    Pending
                                </Button>
                            </div>
                        </div>

                        <div className='space-y-1.5'>
                            <p className='text-xs font-medium text-muted-foreground'>Visibility</p>
                            <div className='flex flex-wrap gap-2'>
                                <Button variant={filters.visibility === 'all' ? 'default' : 'outline'} size='sm' onClick={() => setFilter('visibility', 'all')}>
                                    All
                                </Button>
                                <Button variant={filters.visibility === 'public' ? 'default' : 'outline'} size='sm' onClick={() => setFilter('visibility', 'public')}>
                                    Public
                                </Button>
                                <Button variant={filters.visibility === 'private' ? 'default' : 'outline'} size='sm' onClick={() => setFilter('visibility', 'private')}>
                                    Private
                                </Button>
                            </div>
                        </div>

                        <div className='space-y-1.5'>
                            <p className='text-xs font-medium text-muted-foreground'>Due Date</p>
                            <div className='flex flex-wrap gap-2'>
                                <Button variant={filters.due === 'all' ? 'default' : 'outline'} size='sm' onClick={() => setFilter('due', 'all')}>
                                    All
                                </Button>
                                <Button variant={filters.due === 'with' ? 'default' : 'outline'} size='sm' onClick={() => setFilter('due', 'with')}>
                                    With Date
                                </Button>
                                <Button variant={filters.due === 'without' ? 'default' : 'outline'} size='sm' onClick={() => setFilter('due', 'without')}>
                                    Without Date
                                </Button>
                                <Button variant={filters.due === 'today' ? 'default' : 'outline'} size='sm' onClick={() => setFilter('due', 'today')}>
                                    Today
                                </Button>
                                <Button variant={filters.due === 'overdue' ? 'default' : 'outline'} size='sm' onClick={() => setFilter('due', 'overdue')}>
                                    Overdue
                                </Button>
                            </div>
                        </div>

                        <div className='space-y-1.5'>
                            <p className='text-xs font-medium text-muted-foreground'>Deleted</p>
                            <div className='flex flex-wrap gap-2'>
                                <Button variant={filters.deleted === 'hide' ? 'default' : 'outline'} size='sm' onClick={() => setFilter('deleted', 'hide')}>
                                    Hide Deleted
                                </Button>
                                <Button variant={filters.deleted === 'only' ? 'default' : 'outline'} size='sm' onClick={() => setFilter('deleted', 'only')}>
                                    Soft Deleted Only
                                </Button>
                                <Button variant={filters.deleted === 'all' ? 'default' : 'outline'} size='sm' onClick={() => setFilter('deleted', 'all')}>
                                    All
                                </Button>
                            </div>
                        </div>

                        <div className='pt-1'>
                            <Button variant='outline' className='w-full' onClick={onClearFilters} disabled={!hasActiveFilters}>
                                Clear Filters
                            </Button>
                        </div>
                    </div>
                </PopoverContent>
            </Popover>
        </div>
    )
}

export default SearchBar
