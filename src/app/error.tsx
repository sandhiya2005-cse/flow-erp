'use client'

import { useEffect } from 'react'

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-2xl items-center justify-center">
      <div className="rounded-xl border border-red-200 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-lg font-bold text-red-700">
          !
        </div>
        <h2 className="text-xl font-bold text-slate-950">Something needs attention</h2>
        <p className="mt-2 text-sm text-slate-500">
          FlowERP could not load this workspace section. Try again, or check the server logs if the issue repeats.
        </p>
        {error.digest && (
          <p className="mt-3 text-xs font-medium text-slate-400">Reference: {error.digest}</p>
        )}
        <button
          onClick={reset}
          className="mt-6 rounded-lg bg-slate-950 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-slate-800"
        >
          Retry
        </button>
      </div>
    </div>
  )
}
