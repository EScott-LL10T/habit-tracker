import { Header } from "./components/Header";
import { HabitForm } from "./components/HabitForm";
import { HabitList } from "./components/HabitList";
import { HabitProvider } from "./context/HabitProvider";
import { LoginPage } from "./components/LoginPage";
import { SignUpPage } from "./components/SignUpPage";
import { useAuth } from "./context/useAuth";
import { addWeeks, eachDayOfInterval, endOfWeek, startOfWeek } from "date-fns";
import { useState } from "react";
import { Footer } from "./components/Footer";



export default function App(){
  const { user, isLoading } = useAuth()
  const [authView, setAuthView] = useState<"login" | "signup">("login")
  const [weekOffset, setWeekOffset] = useState(0)

  if (isLoading) {
    return (
      <div className="max-w-2xl mx-auto p-4 flex flex-col gap-4">
        <p className="pt-12 text-center text-sm text-zinc-400">Loading...</p>
        <Footer />
      </div>
    )
  }

  if (!user) {
    return (
      <div className = "max-w-2xl mx-auto p-4 flex flex-col gap-4">
        {authView === "login" ? (
          <LoginPage onSwitchToSignUp={() => setAuthView("signup")} />
        ) : (
          <SignUpPage onSwitchToLogin={() => setAuthView("login")} />
        )}
        <Footer />
      </div>
    )
  }

  const week = addWeeks(new Date(), weekOffset)
  const visibleDates = eachDayOfInterval({
      start: startOfWeek(week, { weekStartsOn: 1 }),
      end: endOfWeek(week, { weekStartsOn: 1 })
  })

  return (
  <div className = "max-w-2xl mx-auto p-4 flex flex-col gap-4">
      <HabitProvider key={user.id} userId={user.id}>
      <Header visibleDates={visibleDates}
       onPrev={() => setWeekOffset(o => o - 1)}
       onNext={() => setWeekOffset(o => o + 1)} 
      />
      <HabitForm />
      <HabitList visibleDates={visibleDates} />
      </HabitProvider>
      <Footer />
  </div>
  )
}
