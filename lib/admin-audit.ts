import 'server-only'
import { db } from '@/lib/db'
import { portalAdminAudit } from '@/lib/db/schema'

export async function recordAdminAction(input: {
  actorId: string
  action: string
  targetType: string
  targetId?: string
  details?: Record<string, unknown>
}) {
  await db.insert(portalAdminAudit).values({
    id: crypto.randomUUID(),
    actorId: input.actorId,
    action: input.action,
    targetType: input.targetType,
    targetId: input.targetId,
    details: input.details ?? {},
  })
}
