import { getTrustedOrigins } from '@/lib/trusted-origins'

export function isSameOriginRequest(request: Request) {
  const origin = request.headers.get('origin')
  if (!origin) return false

  try {
    return getTrustedOrigins().includes(new URL(origin).origin)
  } catch {
    return false
  }
}
