import { useEffect, useState, type ReactNode } from "react"
import { AuthContext } from "./useAuth"
import { apiFetch } from "../lib/api"

export type UserProfile = {
    id: string
    name: string
    email: string
    createdAt: Date
}

type ApiUserProfile = {
    id: string
    name: string
    email: string
    createdAt: string
}

type AuthResponse = {
    user: ApiUserProfile
}

type AuthProviderProps = {
    children: ReactNode
}

function toUserProfile(user: ApiUserProfile): UserProfile {
    return {
        ...user,
        createdAt: new Date(user.createdAt),
    }
}

export function AuthProvider({ children }: AuthProviderProps) {
    const [user, setUser] = useState<UserProfile | null>(null)
    const [isLoading, setIsLoading] = useState(true)

    useEffect(() => {
        let cancelled = false

        async function loadCurrentUser() {
            try {
                const data = await apiFetch<AuthResponse>("/api/auth/me")
                if (!cancelled) {
                    setUser(toUserProfile(data.user))
                }
            } catch {
                if (!cancelled) {
                    setUser(null)
                }
            } finally {
                if (!cancelled) {
                    setIsLoading(false)
                }
            }
        }

        loadCurrentUser()
        return () => {
            cancelled = true
        }
    }, [])

    async function signUp(name: string, email: string, password: string) {
        const data = await apiFetch<AuthResponse>("/api/auth/signup", {
            method: "POST",
            body: JSON.stringify({ name, email, password }),
        })
        setUser(toUserProfile(data.user))
    }

    async function login(email: string, password: string) {
        const data = await apiFetch<AuthResponse>("/api/auth/login", {
            method: "POST",
            body: JSON.stringify({ email, password }),
        })
        setUser(toUserProfile(data.user))
    }

    async function logout() {
        try {
            await apiFetch<void>("/api/auth/logout", {
                method: "POST",
            })
        } finally {
            setUser(null)
        }
    }

    return (
        <AuthContext value={{ user, isLoading, login, signUp, logout }}>
            {children}
        </AuthContext>
    )
}
