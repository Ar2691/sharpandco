// src/app/dashboard/page.tsx
// This page is protected by middleware — only signed-in owners can reach it.

import { auth, currentUser } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import { getBookings } from '@/lib/supabase'
import DashboardClient from './DashboardClient'

const SHOP_ID = 'a1b2c3d4-0000-0000-0000-000000000001'

export default async function DashboardPage() {
  const { userId } = await auth()

  // Middleware already blocks unauthenticated users, but double-check here
  if (!userId) redirect('/sign-in')

  // Fetch bookings server-side — safe because this only runs on the server
  const bookings = await getBookings(SHOP_ID)
  const user = await currentUser()

  return <DashboardClient bookings={bookings} ownerName={user?.firstName ?? 'Owner'} userId={userId} />
}