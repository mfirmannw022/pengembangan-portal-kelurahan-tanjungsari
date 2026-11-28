export function getTrustedOrigins() {
  const candidates = [
    process.env.BETTER_AUTH_URL,
    ...(process.env.NODE_ENV === 'development'
      ? [
          'http://localhost:3000',
          process.env.V0_RUNTIME_URL,
          process.env.V0_DEV_APP_URL,
          process.env.V0_BUILD_URL,
          process.env.V0_SANDBOX_URL,
        ]
      : [
          process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined,
          process.env.VERCEL_PROJECT_PRODUCTION_URL
            ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
            : undefined,
        ]),
  ]

  return [...new Set(candidates.flatMap((candidate) => {
    if (!candidate) return []
    try {
      return [new URL(candidate).origin]
    } catch {
      return []
    }
  }))]
}
