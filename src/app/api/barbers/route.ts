// src/app/api/barbers/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { getBarbers } from '@/lib/supabase'

export async function GET(req: NextRequest) {
  const shopId = new URL(req.url).searchParams.get('shopId')
  if (!shopId) return NextResponse.json({ error: 'shopId required' }, { status: 400 })
  const barbers = await getBarbers(shopId)
  return NextResponse.json({ barbers })
}