import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-2xl items-center justify-center">
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-lg font-bold text-slate-700">
          404
        </div>
        <h2 className="text-xl font-bold text-slate-950">Page not found</h2>
        <p className="mt-2 text-sm text-slate-500">
          This FlowERP section does not exist or may have moved.
        </p>
        <Link
          href="/dashboard"
          className="mt-6 inline-flex rounded-lg bg-slate-950 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-slate-800"
        >
          Back to Dashboard
        </Link>
      </div>
    </div>
  )
}
