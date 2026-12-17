'use client'

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <html lang="en">
      <body>
        <main className="flex min-h-screen items-center justify-center bg-slate-950 px-6 text-white">
          <div className="max-w-md text-center">
            <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-white text-lg font-black text-slate-950">
              F
            </div>
            <h1 className="text-2xl font-bold">FlowERP recovered a critical error</h1>
            <p className="mt-3 text-sm leading-6 text-slate-300">
              The application shell could not render cleanly. Refresh the workspace or retry from here.
            </p>
            <button
              onClick={reset}
              className="mt-6 rounded-lg bg-white px-5 py-2 text-sm font-semibold text-slate-950 transition-colors hover:bg-slate-200"
            >
              Reload FlowERP
            </button>
          </div>
        </main>
      </body>
    </html>
  )
}
