import { createContext, useContext } from "react"
import type { Habit } from "./HabitProvider"

type HabitContextType = {
    habits: Habit[]
    isLoading: boolean
    error: string | null
    addHabit: (name: string) => Promise<void>
    deleteHabit: (id: string) => Promise<void>
    toggleHabit: (id: string, date: Date) => Promise<void>
}

export const HabitContext = createContext<HabitContextType | null>(null)

export function useHabits() {
    const habitContext = useContext(HabitContext)
    if (habitContext === null) {
        throw new Error("HabitContext is null")
    }
    return habitContext
}
