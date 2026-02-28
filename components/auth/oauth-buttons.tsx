'use client'

import { useEffect, useMemo, useState, useTransition } from 'react'
import { signIn, getProviders } from 'next-auth/react'
import { ChromeIcon, GithubIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'

type OAuthButtonsProps = {
    callbackUrl: string
}

type ProviderConfig = {
    id: string
    name: string
}

const getProviderIcon = (providerId: string) => {
    if (providerId === 'google') {
        return ChromeIcon
    }

    if (providerId === 'github') {
        return GithubIcon
    }

    return null
}

export default function OAuthButtons({ callbackUrl }: OAuthButtonsProps) {
    const [isPending, startTransition] = useTransition()
    const [pendingProviderId, setPendingProviderId] = useState<string | null>(null)
    const [providers, setProviders] = useState<ProviderConfig[]>([])

    useEffect(() => {
        const loadProviders = async () => {
            const availableProviders = await getProviders()

            if (!availableProviders) {
                return
            }

            const filteredProviders = Object.values(availableProviders)
                .filter(provider => provider.id !== 'credentials' && provider.id !== 'email')
                .map(provider => ({
                    id: provider.id,
                    name: provider.name
                }))

            setProviders(filteredProviders)
        }

        void loadProviders()
    }, [])

    const hasProviders = useMemo(() => providers.length > 0, [providers])

    const handleSignIn = (providerId: string) => {
        setPendingProviderId(providerId)

        startTransition(async () => {
            await signIn(providerId, { callbackUrl })
            setPendingProviderId(null)
        })
    }

    if (!hasProviders) {
        return <p className='text-sm text-muted-foreground'>No OAuth provider is configured yet.</p>
    }

    return (
        <div className='grid gap-2'>
            {providers.map(provider => {
                const Icon = getProviderIcon(provider.id)
                const isLoading = isPending && pendingProviderId === provider.id

                return (
                    <Button key={provider.id} variant='outline' className='w-full' disabled={isPending} onClick={() => handleSignIn(provider.id)}>
                        {isLoading ? (
                            <Spinner className='size-4' />
                        ) : (
                            <>
                                {Icon ? <Icon className='size-4' /> : null}
                                Continue with {provider.name}
                            </>
                        )}
                    </Button>
                )
            })}
        </div>
    )
}
