export function isSameOriginRequest(request: Request) {
  const origin = request.headers.get('origin')
  const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host')
  const forwardedProtocol = request.headers.get('x-forwarded-proto')?.split(',')[0]?.trim()
  const protocol = forwardedProtocol ? `${forwardedProtocol}:` : new URL(request.url).protocol
  if (!origin || !host) return false

  try {
    const parsed = new URL(origin)
    return parsed.host === host && parsed.protocol === protocol
  } catch {
    return false
  }
}
