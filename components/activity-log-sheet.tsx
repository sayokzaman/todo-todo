'use client'

import { useCallback, useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { cn } from '@/lib/utils'
import { ClipboardClockIcon } from 'lucide-react'
import type { ActivityLog } from '@/types/activity-log'
import { format } from 'date-fns'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { Badge } from '@/components/ui/badge'

const POLL_MS = 3000

const formatActivityValue = (value: unknown): string => {
    if (value === null) {
        return 'null'
    }

    if (value === undefined) {
        return 'undefined'
    }

    if (typeof value === 'string') {
        return value
    }

    if (typeof value === 'number' || typeof value === 'boolean') {
        return String(value)
    }

    try {
        return JSON.stringify(value)
    } catch {
        return '[unserializable]'
    }
}

const getLogChanges = (log: ActivityLog) => {
    const metadata = log.metadata

    if (!metadata || typeof metadata !== 'object') {
        return []
    }

    const changes = metadata.changes
    if (!Array.isArray(changes)) {
        return []
    }

    return changes.filter(change => typeof change === 'object' && change !== null && 'field' in change && 'previous' in change && 'next' in change)
}

const ActivityLogSheet = () => {
    const [open, setOpen] = useState(false)
    const [logs, setLogs] = useState<ActivityLog[]>([])

    const fetchLogs = useCallback(async () => {
        try {
            const response = await fetch('/api/activity-logs', {
                cache: 'no-store'
            })

            if (!response.ok) {
                return
            }

            const payload: { success: boolean; logs?: ActivityLog[] } = await response.json()

            if (!payload.success || !Array.isArray(payload.logs)) {
                return
            }

            setLogs(payload.logs)
        } catch {
            return
        }
    }, [])

    useEffect(() => {
        const timeout = window.setTimeout(() => {
            void fetchLogs()
        }, 0)

        const interval = window.setInterval(() => {
            void fetchLogs()
        }, POLL_MS)

        return () => {
            window.clearTimeout(timeout)
            window.clearInterval(interval)
        }
    }, [fetchLogs])

    const handleOpenChange = (nextOpen: boolean) => {
        setOpen(nextOpen)

        if (nextOpen) {
            window.setTimeout(() => {
                void fetchLogs()
            }, 0)
        }
    }

    return (
        <Sheet open={open} onOpenChange={handleOpenChange}>
            <Tooltip>
                <SheetTrigger asChild>
                    <TooltipTrigger asChild>
                        <Button variant='outline' size='icon'>
                            <ClipboardClockIcon className='h-4 w-4' />
                            <span className='sr-only'>Open activity log</span>
                        </Button>
                    </TooltipTrigger>
                </SheetTrigger>
                <TooltipContent>
                    <p>Activity Log</p>
                </TooltipContent>
            </Tooltip>
            <SheetContent>
                <SheetHeader>
                    <SheetTitle>Activity Log</SheetTitle>
                    <SheetDescription>Live updates for successful actions from both Server Actions and API routes.</SheetDescription>
                </SheetHeader>

                <div className='flex flex-col gap-2 px-4'>
                    {logs.length === 0 ? (
                        <p className='text-sm text-muted-foreground'>No activity yet.</p>
                    ) : (
                        logs.map(log => (
                            <div key={log._id} className={cn('rounded-md border p-3', log.tone === 'positive' ? 'border-emerald-500/40 bg-emerald-500/5' : 'border-red-500/40 bg-red-500/5')}>
                                <div className='flex items-center gap-2'>
                                    <p className={cn('text-sm font-medium', log.tone === 'positive' ? 'text-emerald-700 dark:text-emerald-300' : 'text-red-700 dark:text-red-300')}>{log.action}</p>

                                    <Badge variant={'outline'} className='text-xs text-muted-foreground font-semibold bg-background'>
                                        {log.createdAt ? format(new Date(log.createdAt), ' HH:mm:ss dd-MM-yyyy') : 'Unknown time'}
                                    </Badge>
                                </div>

                                <div className='mt-1 text-sm text-muted-foreground'>
                                    <p>
                                        Module: <span className='capitalize text-primary font-semibold'>{log.entityType}</span>
                                    </p>

                                    <p>ID: <span className='capitalize text-primary font-semibold'>{log.entityId}</span></p>
                                </div>

                                {getLogChanges(log).map((change, index) => {
                                    const activityChange = change as { field: string; previous: unknown; next: unknown }

                                    return (
                                        <p key={`${log._id}-change-${activityChange.field}-${index}`} className='mt-1 text-xs text-muted-foreground'>
                                            Change ({activityChange.field}): {formatActivityValue(activityChange.previous)} → {formatActivityValue(activityChange.next)}
                                        </p>
                                    )
                                })}
                            </div>
                        ))
                    )}
                </div>
            </SheetContent>
        </Sheet>
    )
}

export default ActivityLogSheet
