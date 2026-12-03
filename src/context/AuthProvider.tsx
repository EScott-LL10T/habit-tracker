import { type ReactNode } from "react"
import { AuthContext } from "./useAuth"
import { useLocalStorage } from "../hooks/useLocalStorage"

export type UserProfile = {
    id: string
    name: string
    email: string
    createdAt: Date
}

type StoredUser = UserProfile & {
    passwordHash: string
}

type AuthProviderProps = {
    children: ReactNode
}

export function AuthProvider({ children }: AuthProviderProps) {
    const [users, setUsers] = useLocalStorage<StoredUser[]>("Users", [])
    const [user, setUser] = useLocalStorage<UserProfile | null>("UserProfile", null)

    async function signUp(name: string, email: string, password: string) {
        const normalizedEmail = normalizeEmail(email)
        const trimmedName = name.trim()

        if (users.some(u => u.email === normalizedEmail)) {
            throw new Error("An account with this email already exists.")
        }

        const passwordHash = await hashPassword(password)
        const profile: UserProfile = {
            id: crypto.randomUUID(),
            name: trimmedName,
            email: normalizedEmail,
            createdAt: new Date(),
        }

        const storedUser: StoredUser = {
            ...profile,
            passwordHash,
        }

        setUsers(curr => [...curr, storedUser])
        setUser(profile)
    }

    async function login(email: string, password: string) {
        const normalizedEmail = normalizeEmail(email)
        const existingUser = users.find(u => u.email === normalizedEmail)
        const passwordHash = await hashPassword(password)

        if (!existingUser || existingUser.passwordHash !== passwordHash) {
            throw new Error("Invalid email or password.")
        }

        const profile: UserProfile = {
            id: existingUser.id,
            name: existingUser.name,
            email: existingUser.email,
            createdAt: existingUser.createdAt,
        }

        setUser(profile)
    }

    function logout() {
        setUser(null)
    }

    return (
        <AuthContext value={{ user, login, signUp, logout }}>
            {children}
        </AuthContext>
    )
}

function normalizeEmail(email: string) {
    return email.trim().toLowerCase()
}

async function hashPassword(password: string) {
    if (typeof crypto !== "undefined" && crypto.subtle) {
        const data = new TextEncoder().encode(password)
        const digest = await crypto.subtle.digest("SHA-256", data)
        return Array.from(new Uint8Array(digest))
            .map(b => b.toString(16).padStart(2, "0"))
            .join("")
    }

    // Fallback for non-secure contexts where SubtleCrypto is unavailable
    let hash = 0
    for (let i = 0; i < password.length; i++) {
        hash = (hash << 5) - hash + password.charCodeAt(i)
        hash |= 0
    }
    return hash.toString(16)
}
