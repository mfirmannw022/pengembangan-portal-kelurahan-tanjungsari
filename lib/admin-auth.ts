import 'server-only'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { auth } from '@/lib/auth'

export type AdminRole = 'admin' | 'superadmin'

export async function getAdminSession() {
  const session = await auth.api.getSession({ headers: await headers() })
  const role = session?.user.role
  if (!session?.user || (role !== 'admin' && role !== 'superadmin')) return null
  return { ...session, user: { ...session.user, role: role as AdminRole } }
}

export async function requireAdmin() {
  const session = await getAdminSession()
  if (!session) redirect('/admin/login')
  return session
}

export async function requireSuperAdmin() {
  const session = await getAdminSession()
  if (!session) redirect('/admin/login')
  if (session.user.role !== 'superadmin') redirect('/admin?forbidden=1')
  return session
}
