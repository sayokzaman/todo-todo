'use client'

import { Moon, Sun } from 'lucide-react'
import { useTheme } from 'next-themes'
import { Button } from '@/components/ui/button'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'

export function ModeToggle() {
    const { setTheme } = useTheme()

    return (
        <Tooltip>
            <TooltipTrigger asChild>
                <Button
                    variant='outline'
                    size='icon'
                    type='button'
                    aria-label='Toggle theme'
                    onClick={() => {
                        const isDark = document.documentElement.classList.contains('dark')
                        setTheme(isDark ? 'light' : 'dark')
                    }}
                >
                    <Sun className='hidden dark:block' />
                    <Moon className='block dark:hidden' />
                </Button>
            </TooltipTrigger>
            <TooltipContent>
                <p>Toggle theme</p>
            </TooltipContent>
        </Tooltip>
    )
}
