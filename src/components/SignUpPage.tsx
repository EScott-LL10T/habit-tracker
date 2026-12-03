import { useState, type SubmitEvent } from "react"
import { Button } from "./Button"
import { useAuth } from "../context/useAuth"

type SignUpPageProps = {
    onSwitchToLogin: () => void
}

export function SignUpPage({ onSwitchToLogin }: SignUpPageProps) {
    const { signUp } = useAuth()
    const [name, setName] = useState("")
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [confirmPassword, setConfirmPassword] = useState("")
    const [error, setError] = useState<string | null>(null)
    const [isSubmitting, setIsSubmitting] = useState(false)

    async function handleSubmit(e: SubmitEvent) {
        e.preventDefault()
        setError(null)

        if (name.trim() === "") {
            setError("Please enter your name.")
            return
        }

        if (password.length < 6) {
            setError("Password must be at least 6 characters.")
            return
        }

        if (password !== confirmPassword) {
            setError("Passwords do not match.")
            return
        }

        setIsSubmitting(true)
        try {
            await signUp(name, email, password)
        } catch (err) {
            setError(err instanceof Error ? err.message : "Failed to create account.")
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <div className="max-w-md w-full mx-auto pt-12 flex flex-col gap-6">
            <div className="flex flex-col gap-1 text-center">
                <h1 className="text-3xl font-bold">Habit Tracker</h1>
                <span className="text-zinc-400 text-sm">Create an account to get started</span>
            </div>

            <form
                onSubmit={handleSubmit}
                className="rounded-xl bg-zinc-800 p-6 flex flex-col gap-4"
            >
                <div className="flex flex-col gap-1">
                    <label htmlFor="signup-name" className="text-sm text-zinc-400">
                        Name
                    </label>
                    <input
                        id="signup-name"
                        type="text"
                        autoComplete="name"
                        value={name}
                        onChange={e => setName(e.target.value)}
                        placeholder="Enter your name"
                        required
                        className="rounded-lg bg-zinc-900 px-4 py-2 outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                    />
                </div>

                <div className="flex flex-col gap-1">
                    <label htmlFor="signup-email" className="text-sm text-zinc-400">
                        Email
                    </label>
                    <input
                        id="signup-email"
                        type="email"
                        autoComplete="email"
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        required
                        className="rounded-lg bg-zinc-900 px-4 py-2 outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                    />
                </div>

                <div className="flex flex-col gap-1">
                    <label htmlFor="signup-password" className="text-sm text-zinc-400">
                        Password
                    </label>
                    <input
                        id="signup-password"
                        type="password"
                        autoComplete="new-password"
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                        placeholder="At least 6 characters"
                        required
                        className="rounded-lg bg-zinc-900 px-4 py-2 outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                    />
                </div>

                <div className="flex flex-col gap-1">
                    <label htmlFor="signup-confirm-password" className="text-sm text-zinc-400">
                        Confirm Password
                    </label>
                    <input
                        id="signup-confirm-password"
                        type="password"
                        autoComplete="new-password"
                        value={confirmPassword}
                        onChange={e => setConfirmPassword(e.target.value)}
                        placeholder="Re-enter your password"
                        required
                        className="rounded-lg bg-zinc-900 px-4 py-2 outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                    />
                </div>

                {error && <p className="text-sm text-red-400">{error}</p>}

                <Button
                    type="submit"
                    disabled={
                        isSubmitting ||
                        name.trim() === "" ||
                        email.trim() === "" ||
                        password === "" ||
                        confirmPassword === ""
                    }
                    className="rounded-lg px-4 py-2 font-medium"
                >
                    Sign Up
                </Button>

                <p className="text-center text-sm text-zinc-400">
                    Already have an account?{" "}
                    <Button
                        variant = "navigate"
                        onClick={onSwitchToLogin}
                        type = "button"
                    >
                        Log in
                    </Button>
                </p>
            </form>
        </div>
    )
}
