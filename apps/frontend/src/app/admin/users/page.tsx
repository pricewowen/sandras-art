'use client'

import { useCallback, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { getAdminUsers, createAdminUser, updateAdminUser } from '@/lib/api'
import { clearJwtToken, getJwtToken } from '@/lib/auth'
import { AdminStatusBadge } from '@/components/admin/AdminStatusBadge'
import type { Admin } from '@/types'

export default function AdminUsersPage() {
    const router = useRouter()
    const [admins, setAdmins] = useState<Admin[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    const [showForm, setShowForm] = useState(false)
    const [formError, setFormError] = useState('')
    const [submitting, setSubmitting] = useState(false)
    const [username, setUsername] = useState('')
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [phone, setPhone] = useState('')
    const [role, setRole] = useState<'ADMIN' | 'SUPER_ADMIN'>('ADMIN')

    const loadAdmins = useCallback(async () => {
        const token = getJwtToken()
        if (!token) return

        setLoading(true)
        setError('')
        try {
            const response = await getAdminUsers(token)
            setAdmins(response.data ?? [])
        } catch (err) {
            if (err instanceof Error && err.message === 'Unauthorized') {
                clearJwtToken()
                router.replace('/sign-in')
                return
            }
            setError('Unable to load admin accounts.')
            setAdmins([])
        } finally {
            setLoading(false)
        }
    }, [router])

    useEffect(() => {
        void loadAdmins()
    }, [loadAdmins])

    async function handleCreate(e: React.FormEvent) {
        e.preventDefault()
        setFormError('')
        const token = getJwtToken()
        if (!token) return

        setSubmitting(true)
        try {
            await createAdminUser(token, { username, email, password, phone, role })
            setUsername('')
            setEmail('')
            setPassword('')
            setPhone('')
            setRole('ADMIN')
            setShowForm(false)
            await loadAdmins()
        } catch (err) {
            setFormError(err instanceof Error ? err.message : 'Failed to create admin')
        } finally {
            setSubmitting(false)
        }
    }

    async function handleToggleEnabled(admin: Admin) {
        const token = getJwtToken()
        if (!token) return

        try {
            await updateAdminUser(token, admin.id, { enabled: !admin.enabled })
            await loadAdmins()
        } catch {
            setError('Failed to update admin account.')
        }
    }

    return (
        <div className="admin-browse-page">
            <header className="page-intro admin-browse-page__intro">
                <p className="subheading">Studio desk</p>
                <h1 className="page-intro__title font-display">Admin Users</h1>
                <p className="page-intro__lede">
                    Manage admin and super admin accounts. Super admin only.
                </p>
            </header>

            <div className="admin-desk-row__actions" style={{ marginBottom: '1.5rem' }}>
                <button
                    type="button"
                    className="browse-empty__action"
                    onClick={() => setShowForm((v) => !v)}
                >
                    {showForm ? 'Cancel' : '+ Add Admin'}
                </button>
            </div>

            {error ? (
                <div className="admin-error-block" role="alert">
                    <p className="admin-notice">{error}</p>
                </div>
            ) : null}

            {showForm && (
                <form onSubmit={handleCreate} style={{ marginBottom: '2rem' }}>
                    {formError ? (
                        <p className="admin-notice" role="alert">
                            {formError}
                        </p>
                    ) : null}

                    <div style={{ display: 'grid', gap: '1rem', maxWidth: '420px' }}>
                        <label>
                            <span>Username</span>
                            <input
                                type="text"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                required
                            />
                        </label>

                        <label>
                            <span>Email</span>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </label>

                        <label>
                            <span>Password</span>
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                        </label>

                        <label>
                            <span>Phone</span>
                            <input
                                type="tel"
                                value={phone}
                                onChange={(e) => setPhone(e.target.value)}
                                required
                            />
                        </label>

                        <label>
                            <span>Role</span>
                            <select
                                value={role}
                                onChange={(e) => setRole(e.target.value as 'ADMIN' | 'SUPER_ADMIN')}
                            >
                                <option value="ADMIN">Admin</option>
                                <option value="SUPER_ADMIN">Super Admin</option>
                            </select>
                        </label>

                        <button
                            type="submit"
                            className="browse-empty__action"
                            disabled={submitting}
                        >
                            {submitting ? 'Creating...' : 'Create Admin'}
                        </button>
                    </div>
                </form>
            )}

            {loading ? (
                <p className="admin-empty">Loading...</p>
            ) : admins.length === 0 && !error ? (
                <p className="admin-empty">No admin accounts found.</p>
            ) : (
                <ul className="admin-desk-list">
                    {admins.map((admin) => (
                        <li key={admin.id} className="admin-desk-row admin-desk-row--plain">
                            <div className="admin-desk-row__meta">
                                <div className="admin-desk-row__primary">
                                    <span>{admin.username}</span>
                                    <span className="admin-desk-row__aside">{admin.email}</span>
                                </div>
                            </div>
                            <div className="admin-desk-row__actions" style={{ gap: '0.75rem', display: 'flex', alignItems: 'center' }}>
                <span className={`admin-role-badge admin-role-badge--${admin.role === 'SUPER_ADMIN' ? 'super' : 'admin'}`}>
                  {admin.role === 'SUPER_ADMIN' ? 'Super Admin' : 'Admin'}
                </span>
                                <AdminStatusBadge
                                    label={admin.enabled ? 'Enabled' : 'Disabled'}
                                    pip={admin.enabled ? 'complete' : 'cancelled'}
                                />
                                <button
                                    type="button"
                                    className="browse-empty__action"
                                    onClick={() => handleToggleEnabled(admin)}
                                >
                                    {admin.enabled ? 'Disable' : 'Enable'}
                                </button>
                            </div>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    )
}