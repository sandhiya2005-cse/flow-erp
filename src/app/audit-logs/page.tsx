'use client'

import { useEffect, useState } from 'react'
import { formatDateShort } from '@/lib/utils'

interface AuditLogRow {
  id: string
  userName: string
  action: string
  entity: string
  entityId: string
  details: string | null
  timestamp: string
}

export default function AuditLogsPage() {
  const [logs, setLogs] = useState<AuditLogRow[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/audit-logs')
      .then(res => res.json())
      .then(setLogs)
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-600">Access Management</p>
        <h1 className="mt-2 text-3xl font-bold text-slate-950">System Audit Logs</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
          View all system activities, including who performed the action and when it occurred.
        </p>
      </div>

      <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
        <div className="overflow-hidden rounded-lg border border-slate-200">
          <table className="data-table">
            <thead>
              <tr>
                <th>Timestamp</th>
                <th>User</th>
                <th>Action</th>
                <th>Entity</th>
                <th>Entity ID</th>
                <th>Details</th>
              </tr>
            </thead>
            <tbody>
              {loading && !logs.length ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400">Loading logs...</td>
                </tr>
              ) : (
                logs.map((log) => (
                  <tr key={log.id}>
                    <td className="whitespace-nowrap">{formatDateShort(log.timestamp)}</td>
                    <td className="font-medium text-slate-900">{log.userName}</td>
                    <td>
                      <span className={`badge border text-[10px] font-bold tracking-wider uppercase ${
                        log.action === 'CREATE' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                        log.action === 'UPDATE' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                        log.action === 'DELETE' ? 'bg-rose-50 text-rose-700 border-rose-200' :
                        'bg-slate-50 text-slate-700 border-slate-200'
                      }`}>
                        {log.action}
                      </span>
                    </td>
                    <td className="font-semibold text-slate-700">{log.entity}</td>
                    <td className="text-slate-500 font-mono text-xs">{log.entityId}</td>
                    <td className="max-w-xs truncate text-xs text-slate-500" title={log.details || ''}>{log.details || '-'}</td>
                  </tr>
                ))
              )}
              {!loading && !logs.length && (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400">
                    No audit logs found in the system yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
