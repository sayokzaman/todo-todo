import { NextAuthOptions } from 'next-auth'
import GoogleProvider from 'next-auth/providers/google'
import GitHubProvider from 'next-auth/providers/github'
import { connectDB } from '@/lib/mongodb'
import User from '@/models/User'

const providers = []

if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
    providers.push(
        GoogleProvider({
            clientId: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET
        })
    )
}

if (process.env.GITHUB_ID && process.env.GITHUB_SECRET) {
    providers.push(
        GitHubProvider({
            clientId: process.env.GITHUB_ID,
            clientSecret: process.env.GITHUB_SECRET
        })
    )
}

export const authOptions: NextAuthOptions = {
    providers,
    pages: {
        signIn: '/signin'
    },

    callbacks: {
        async signIn({ user }) {
            if (!user.email) {
                return false
            }

            await connectDB()

            const existingUser = await User.findOne({ email: user.email })

            if (!existingUser) {
                await User.create({
                    name: user.name,
                    email: user.email,
                    image: user.image
                })
            }

            return true
        },

        async session({ session }) {
            if (!session.user?.email) {
                return session
            }

            await connectDB()

            const dbUser = await User.findOne({ email: session.user.email })

            if (dbUser) {
                session.user.id = dbUser._id.toString()
            }

            return session
        }
    },

    secret: process.env.NEXTAUTH_SECRET
}
