import { useEffect, useState, type ReactNode } from "react"
import { format, isSameDay, parseISO } from "date-fns"
import { HabitContext } from "./useHabits"
import { apiFetch } from "../lib/api"

export type Habit = {
    id: string
    name: string
    completions: Date[]
}

type ApiHabit = {
    id: string
    name: string
    completions: string[]
}

type HabitsResponse = {
    habits: ApiHabit[]
}

type CreateHabitResponse = {
    habit: ApiHabit
}

type HabitProviderProps = {
    children: ReactNode
}

function toHabit(habit: ApiHabit): Habit {
    return {
        id: habit.id,
        name: habit.name,
        completions: habit.completions.map(date => parseISO(date)),
    }
}

export function HabitProvider({ children }: HabitProviderProps) {
    const [habits, setHabits] = useState<Habit[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        let cancelled = false

        async function loadHabits() {
            try {
                const data = await apiFetch<HabitsResponse>("/api/habits")
                if (!cancelled) {
                    setHabits(data.habits.map(toHabit))
                    setError(null)
                }
            } catch (err) {
                if (!cancelled) {
                    setError(err instanceof Error ? err.message : "Failed to load habits.")
                }
            } finally {
                if (!cancelled) {
                    setIsLoading(false)
                }
            }
        }

        loadHabits()
        return () => {
            cancelled = true
        }
    }, [])

    async function addHabit(name: string) {
        setError(null)
        try {
            const data = await apiFetch<CreateHabitResponse>("/api/habits", {
                method: "POST",
                body: JSON.stringify({ name }),
            })
            setHabits(curr => [...curr, toHabit(data.habit)])
        } catch (err) {
            setError(err instanceof Error ? err.message : "Failed to add habit.")
        }
    }

    async function deleteHabit(id: string) {
        const previous = habits
        setError(null)
        setHabits(curr => curr.filter(h => h.id !== id))

        try {
            await apiFetch<void>(`/api/habits/${id}`, { method: "DELETE" })
        } catch (err) {
            setHabits(previous)
            setError(err instanceof Error ? err.message : "Failed to delete habit.")
        }
    }

    async function toggleHabit(id: string, date: Date) {
        const target = habits.find(h => h.id === id)
        if (!target) return

        const alreadyDone = target.completions.some(c => isSameDay(c, date))
        const previous = habits
        const dateKey = format(date, "yyyy-MM-dd")

        setError(null)
        setHabits(curr =>
            curr.map(h => {
                if (h.id !== id) return h
                const completions = alreadyDone
                    ? h.completions.filter(c => !isSameDay(c, date))
                    : [...h.completions, date]
                return { ...h, completions }
            }),
        )

        try {
            await apiFetch<void>(`/api/habits/${id}/completions/${dateKey}`, {
                method: alreadyDone ? "DELETE" : "PUT",
            })
        } catch (err) {
            setHabits(previous)
            setError(err instanceof Error ? err.message : "Failed to update habit.")
        }
    }

    return (
        <HabitContext value={{ habits, isLoading, error, addHabit, deleteHabit, toggleHabit }}>
            {children}
        </HabitContext>
    )
}
