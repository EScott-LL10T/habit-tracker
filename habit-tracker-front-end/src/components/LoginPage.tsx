import { useState, type SubmitEvent } from "react"
import { Button } from "./Button"
import { Input } from "./Input"
import { useAuth } from "../context/useAuth"

type LoginPageProps = {
    onSwitchToSignUp: () => void
}

export function LoginPage({ onSwitchToSignUp }: LoginPageProps) {
    const { login } = useAuth()
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [error, setError] = useState<string | null>(null)
    const [isSubmitting, setIsSubmitting] = useState(false)

    async function handleSubmit(e: SubmitEvent) {
        e.preventDefault()
        setError(null)

        if (email.trim() === "" || password === "") {
            setError("Please enter your email and password.")
            return
        }

        setIsSubmitting(true)
        try {
            await login(email, password)
        } catch (err) {
            setError(err instanceof Error ? err.message : "Failed to log in.")
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <div className="max-w-md w-full mx-auto pt-12 flex flex-col gap-6">
            <div className="flex flex-col gap-1 text-center">
                <h1 className="text-3xl font-bold">Habit Tracker</h1>
                <span className="text-zinc-400 text-sm">Log in to your account</span>
            </div>

            <form
                onSubmit={handleSubmit}
                className="rounded-xl bg-zinc-800 p-6 flex flex-col gap-4"
            >
                <Input
                    id="login-email"
                    label="Email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="you@example.com"
                />

                <Input
                    id="login-password"
                    label="Password"
                    type="password"
                    autoComplete="current-password"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="Enter your password"
                />

                {error && <p className="text-sm text-red-400">{error}</p>}

                <Button
                    type="submit"
                    disabled={isSubmitting || email.trim() === "" || password === ""}
                    className="rounded-lg px-4 py-2 font-medium"
                >
                    Log In
                </Button>

                <p className="text-center text-sm text-zinc-400">
                    Don&apos;t have an account?{" "}
                    <Button
                        variant = "navigate"
                        type="button"
                        onClick={onSwitchToSignUp}
                    >
                        Sign up
                    </Button>
                </p>
            </form>
        </div>
    )
}
