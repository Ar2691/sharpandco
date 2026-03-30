// app/api/slots/route.ts
// GET /api/slots?shopId=...&date=YYYY-MM-DD
// Returns the list of time strings that are already booked for that date.

import { NextRequest, NextResponse } from 'next/server'
import { getTakenSlots } from '@/lib/supabase'

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const shopId = searchParams.get('shopId')
  const date   = searchParams.get('date')

  if (!shopId || !date) {
    return NextResponse.json({ error: 'shopId and date are required' }, { status: 400 })
  }

  const taken = await getTakenSlots(shopId, date)
  return NextResponse.json({ taken })
}