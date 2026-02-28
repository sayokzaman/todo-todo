import { withAuth } from 'next-auth/middleware'
import { NextResponse } from 'next/server'

export default withAuth(
    function middleware(req) {
        const isAuthenticated = Boolean(req.nextauth.token)
        const isRootRoute = req.nextUrl.pathname === '/'
        const isSignInRoute = req.nextUrl.pathname === '/signin'
        const isSignUpRoute = req.nextUrl.pathname === '/signup'

        if (isAuthenticated && (isRootRoute || isSignInRoute || isSignUpRoute)) {
            return NextResponse.redirect(new URL('/dashboard', req.url))
        }

        return NextResponse.next()
    },
    {
        pages: {
            signIn: '/signin'
        },
        callbacks: {
            authorized: ({ token, req }) => {
                const pathname = req.nextUrl.pathname

                if (pathname.startsWith('/dashboard') || pathname.startsWith('/todos') || pathname.startsWith('/users') || pathname.startsWith('/api/todos') || pathname.startsWith('/api/users')) {
                    return Boolean(token)
                }

                return true
            }
        }
    }
)

export const config = {
    matcher: ['/', '/signin', '/signup', '/dashboard/:path*', '/todos/:path*', '/users/:path*', '/api/todos/:path*', '/api/users/:path*']
}
