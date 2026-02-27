import { withAuth } from 'next-auth/middleware'
import { NextResponse } from 'next/server'

export default withAuth(
    function middleware(req) {
        const isAuthenticated = Boolean(req.nextauth.token)
        const isRootRoute = req.nextUrl.pathname === '/'
        const isSignInRoute = req.nextUrl.pathname === '/api/auth/signin'

        if (isAuthenticated && (isRootRoute || isSignInRoute)) {
            return NextResponse.redirect(new URL('/dashboard', req.url))
        }

        return NextResponse.next()
    },
    {
        callbacks: {
            authorized: ({ token, req }) => {
                if (req.nextUrl.pathname.startsWith('/dashboard')) {
                    return Boolean(token)
                }

                return true
            }
        }
    }
)

export const config = {
    matcher: ['/', '/dashboard/:path*', '/api/auth/signin']
}
