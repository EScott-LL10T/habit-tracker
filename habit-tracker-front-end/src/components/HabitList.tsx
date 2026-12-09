import { HabitItem } from "./HabitItem"
import { useHabits } from "../context/useHabits"

export type HabitListProps = {
    visibleDates: Date[]
}

export function HabitList({ visibleDates }: HabitListProps) {
    const { habits, isLoading, error } = useHabits()

    if (isLoading) {
        return <p className="text-center text-zinc-500 py-12">Loading habits...</p>
    }

    return (
        <div className="flex flex-col gap-3">
            {error && <p className="text-sm text-red-400 text-center">{error}</p>}
            {habits.length === 0 ? (
                <p className="text-center text-zinc-500 py-12">
                    No habits yet. Add one to get started.
                </p>
            ) : (
                habits.map(habit => (
                    <HabitItem key={habit.id} habit={habit} visibleDates={visibleDates} />
                ))
            )}
        </div>
    )
}
