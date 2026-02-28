'use client'

import { useCallback, useEffect, useMemo, useState, useTransition } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { ListFilterIcon, SearchIcon } from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Popover, PopoverContent, PopoverDescription, PopoverHeader, PopoverTitle, PopoverTrigger } from '@/components/ui/popover'
import { Spinner } from '@/components/ui/spinner'

export type UserRelationFilter = 'all' | 'following' | 'not-following'
export type UserTodoFilter = 'all' | 'with-public' | 'without-public'

type UserSearchBarProps = {
    initialQuery: string
    relation: UserRelationFilter
    todo: UserTodoFilter
}

export default function UserSearchBar({ initialQuery, relation, todo }: UserSearchBarProps) {
    const router = useRouter()
    const pathname = usePathname()
    const searchParams = useSearchParams()

    const [isPending, startTransition] = useTransition()
    const [query, setQuery] = useState(initialQuery)

    useEffect(() => {
        setQuery(initialQuery)
    }, [initialQuery])

    const hasActiveFilters = useMemo(() => {
        return relation !== 'all' || todo !== 'all' || query.trim().length > 0
    }, [query, relation, todo])

    const activeFilterCount = useMemo(() => {
        let count = 0

        if (relation !== 'all') {
            count += 1
        }

        if (todo !== 'all') {
            count += 1
        }

        return count
    }, [relation, todo])

    const updateUrl = useCallback(
        (next: { query?: string; relation?: UserRelationFilter; todo?: UserTodoFilter }) => {
            const params = new URLSearchParams(searchParams.toString())

            const nextQuery = next.query ?? query
            const nextRelation = next.relation ?? relation
            const nextTodo = next.todo ?? todo

            if (nextQuery.trim()) {
                params.set('q', nextQuery.trim())
            } else {
                params.delete('q')
            }

            if (nextRelation === 'all') {
                params.delete('relation')
            } else {
                params.set('relation', nextRelation)
            }

            if (nextTodo === 'all') {
                params.delete('todo')
            } else {
                params.set('todo', nextTodo)
            }

            const queryString = params.toString()

            startTransition(() => {
                router.replace(queryString ? `${pathname}?${queryString}` : pathname)
            })
        },
        [pathname, query, relation, router, searchParams, todo]
    )

    useEffect(() => {
        const timer = setTimeout(() => {
            if (query !== initialQuery) {
                updateUrl({ query })
            }
        }, 300)

        return () => clearTimeout(timer)
    }, [initialQuery, query, updateUrl])

    return (
        <div className='w-full relative'>
            <Input placeholder='Search users by name or email...' className='rounded-xl w-full pl-8 pr-24' value={query} onChange={event => setQuery(event.target.value)} />
            <SearchIcon className='absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4' />

            {isPending && <Spinner className='absolute right-16 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground' />}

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
                        <PopoverTitle>Filter Users</PopoverTitle>
                        <PopoverDescription>Refine users by relationship and public todo availability.</PopoverDescription>
                    </PopoverHeader>

                    <div className='space-y-3 p-1'>
                        <div className='space-y-1.5'>
                            <p className='text-xs font-medium text-muted-foreground'>Relationship</p>
                            <div className='flex flex-wrap gap-2'>
                                <Button variant={relation === 'all' ? 'default' : 'outline'} size='sm' onClick={() => updateUrl({ relation: 'all' })}>
                                    All
                                </Button>
                                <Button variant={relation === 'following' ? 'default' : 'outline'} size='sm' onClick={() => updateUrl({ relation: 'following' })}>
                                    Following
                                </Button>
                                <Button variant={relation === 'not-following' ? 'default' : 'outline'} size='sm' onClick={() => updateUrl({ relation: 'not-following' })}>
                                    Not Following
                                </Button>
                            </div>
                        </div>

                        <div className='space-y-1.5'>
                            <p className='text-xs font-medium text-muted-foreground'>Public Todos</p>
                            <div className='flex flex-wrap gap-2'>
                                <Button variant={todo === 'all' ? 'default' : 'outline'} size='sm' onClick={() => updateUrl({ todo: 'all' })}>
                                    All
                                </Button>
                                <Button variant={todo === 'with-public' ? 'default' : 'outline'} size='sm' onClick={() => updateUrl({ todo: 'with-public' })}>
                                    Has Public Todos
                                </Button>
                                <Button variant={todo === 'without-public' ? 'default' : 'outline'} size='sm' onClick={() => updateUrl({ todo: 'without-public' })}>
                                    No Public Todos
                                </Button>
                            </div>
                        </div>

                        <div className='pt-1'>
                            <Button
                                variant='outline'
                                className='w-full'
                                disabled={!hasActiveFilters}
                                onClick={() => {
                                    setQuery('')
                                    startTransition(() => router.replace(pathname))
                                }}
                            >
                                Clear Search & Filters
                            </Button>
                        </div>
                    </div>
                </PopoverContent>
            </Popover>
        </div>
    )
}
