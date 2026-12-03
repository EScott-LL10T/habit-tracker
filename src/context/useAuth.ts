import { createContext, useContext } from "react"
import type { UserProfile } from "./AuthProvider"

type AuthContextType = {
    user: UserProfile | null
    login: (email: string, password: string) => Promise<void>
    signUp: (name: string, email: string, password: string) => Promise<void>
    logout: () => void
}

export const AuthContext = createContext<AuthContextType | null>(null)

export function useAuth() {
    const authContext = useContext(AuthContext)
    if (authContext === null) {
        throw new Error("AuthContext is null")
    }
    return authContext
}
