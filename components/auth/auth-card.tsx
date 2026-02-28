import Link from 'next/link'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import OAuthButtons from '@/components/auth/oauth-buttons'

type AuthCardProps = {
    title: string
    description: string
    callbackUrl: string
    footerText: string
    footerLinkLabel: string
    footerLinkHref: string
}

export default function AuthCard({ title, description, callbackUrl, footerText, footerLinkLabel, footerLinkHref }: AuthCardProps) {
    return (
        <Card className='w-full max-w-md'>
            <CardHeader>
                <CardTitle className='text-2xl'>{title}</CardTitle>
                <CardDescription>{description}</CardDescription>
            </CardHeader>

            <CardContent className='space-y-4'>
                <OAuthButtons callbackUrl={callbackUrl} />

                <p className='text-center text-sm text-muted-foreground'>
                    {footerText}{' '}
                    <Link href={footerLinkHref} className='underline underline-offset-4 hover:text-foreground'>
                        {footerLinkLabel}
                    </Link>
                </p>
            </CardContent>
        </Card>
    )
}
