import type { ComponentProps } from "react"
import { twMerge } from "tailwind-merge"

type InputProps = {
    label: string
    id: string
} & ComponentProps<"input">

export function Input({
    label,
    id,
    className,
    required = true,
    ...props
}: InputProps) {
    return (
        <div className="flex flex-col gap-1">
            <label htmlFor={id} className="text-sm text-zinc-400">
                {label}
            </label>
            <input
                id={id}
                required={required}
                {...props}
                className={twMerge(
                    "rounded-lg bg-zinc-900 px-4 py-2 outline-none focus-visible:ring-2 focus-visible:ring-blue-500",
                    className,
                )}
            />
        </div>
    )
}
