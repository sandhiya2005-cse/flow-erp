'use client'

import { useEffect, useState, FormEvent } from 'react'
import { formatDateShort } from '@/lib/utils'
import { toast } from 'sonner'

interface UserRow {
  id: string
  name: string
  email: string
  role: string
  createdAt: string
}

// Removing ADMIN from assignable roles so only the inbuilt admin exists
const ASSIGNABLE_ROLES = [
  'OWNER',
  'SALES',
  'PURCHASE',
  'MANUFACTURING',
  'INVENTORY',
  'UNASSIGNED'
]

export default function UsersPage() {
  const [users, setUsers] = useState<UserRow[]>([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)

  // Form state
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState('SALES')

  const fetchUsers = () => {
    setLoading(true)
    fetch('/api/users')
      .then((response) => response.json())
      .then(setUsers)
      .catch(console.error)
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    fetchUsers()
  }, [])

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    
    try {
      const res = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password, role }),
      })

      if (!res.ok) {
        const error = await res.json()
        throw new Error(error.error || 'Failed to create user')
      }

      toast.success('User created successfully')
      setName('')
      setEmail('')
      setPassword('')
      setRole('SALES')
      fetchUsers()
    } catch (err: any) {
      toast.error(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  const handleUpdateRole = async (userId: string, newRole: string) => {
    try {
      const res = await fetch(`/api/users/${userId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: newRole }),
      })

      if (!res.ok) {
        const error = await res.json()
        throw new Error(error.error || 'Failed to update role')
      }

      toast.success('Role assigned successfully')
      fetchUsers()
    } catch (err: any) {
      toast.error(err.message)
    }
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-600">Access Management</p>
        <h1 className="mt-2 text-3xl font-bold text-slate-950">System Users</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
          Create new users and assign them appropriate roles for system access.
        </p>
      </div>

      <section className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-base font-bold text-slate-900 mb-4">Add New User</h2>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-5 gap-4 items-end">
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Name</label>
            <input 
              type="text" 
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. John Doe"
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Email</label>
            <input 
              type="email" 
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="user@flowerp.com"
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Password</label>
            <input 
              type="password" 
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Role</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
            >
              {ASSIGNABLE_ROLES.map(r => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
          </div>
          <div>
            <button 
              type="submit" 
              disabled={submitting}
              className="w-full bg-slate-900 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-slate-800 disabled:opacity-50 transition-colors"
            >
              {submitting ? 'Adding...' : 'Add User'}
            </button>
          </div>
        </form>
      </section>

      <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-base font-bold text-slate-900">Active User Directory</h2>
        <div className="mt-4 overflow-hidden rounded-lg border border-slate-200">
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Created</th>
              </tr>
            </thead>
            <tbody>
              {loading && !users.length ? (
                <tr>
                  <td colSpan={4} className="py-8 text-center text-slate-400">Loading users...</td>
                </tr>
              ) : (
                users.map((user) => (
                  <tr key={user.id}>
                    <td className="font-semibold text-slate-900">{user.name}</td>
                    <td>{user.email}</td>
                    <td>
                      {user.email === 'admin@flowerp.com' ? (
                        <span className="badge bg-slate-800 text-white border-slate-900 shadow-sm" title="Compulsory System Admin">
                          {user.role} 🔒
                        </span>
                      ) : (
                        <select
                          value={user.role}
                          onChange={(e) => handleUpdateRole(user.id, e.target.value)}
                          className={`px-2 py-1 text-xs font-semibold border rounded-md focus:outline-none focus:ring-2 cursor-pointer shadow-sm ${
                            user.role === 'UNASSIGNED' 
                              ? 'border-amber-300 bg-amber-50 text-amber-900 focus:ring-amber-500'
                              : 'border-blue-200 bg-blue-50 text-blue-700 focus:ring-blue-500'
                          }`}
                        >
                          {ASSIGNABLE_ROLES.map(r => (
                            <option key={r} value={r}>{r}</option>
                          ))}
                        </select>
                      )}
                    </td>
                    <td>{formatDateShort(user.createdAt)}</td>
                  </tr>
                ))
              )}
              {!loading && !users.length && (
                <tr>
                  <td colSpan={4} className="py-8 text-center text-slate-400">
                    No users found.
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

