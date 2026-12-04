import type { AnyFieldApi } from '@tanstack/react-form'

export default function FieldError({field}: {field: AnyFieldApi}) {
    return (
        <>
        {field.state.meta.isTouched && field.state.meta.errors.length > 0 && (
                <p role="alert" className="mt-1.5 flex items-start gap-1.5 text-xs font-medium text-rose-400">
                    <svg className="mt-px h-3.5 w-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                        <circle cx="12" cy="12" r="9" />
                        <path d="M12 8v5m0 3.5v.01" strokeLinecap="round" />
                    </svg>
                    <span>{field.state.meta.errors.map((err) => err?.message).join(", ")}</span>
                </p>
            )}
        </>
    )
}