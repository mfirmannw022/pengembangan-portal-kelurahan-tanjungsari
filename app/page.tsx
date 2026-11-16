import { AppShell } from '@/components/portal/app-shell'
import { getPortalContent } from '@/lib/db/portal-data'

export const dynamic = 'force-dynamic'

export default async function Page() {
  const portalContent = await getPortalContent()
  return <AppShell portalContent={portalContent} />
}
