// src/app/api/services/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { getServices } from '@/lib/supabase'

export async function GET(req: NextRequest) {
  const shopId = new URL(req.url).searchParams.get('shopId')
  if (!shopId) return NextResponse.json({ error: 'shopId required' }, { status: 400 })
  const services = await getServices(shopId)
  return NextResponse.json({ services })
}