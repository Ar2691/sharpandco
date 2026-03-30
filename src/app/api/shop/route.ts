// src/app/api/shop/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { getShop } from '@/lib/supabase'

export async function GET(req: NextRequest) {
  const shopId = new URL(req.url).searchParams.get('shopId')
  if (!shopId) return NextResponse.json({ error: 'shopId required' }, { status: 400 })
  const shop = await getShop(shopId)
  return NextResponse.json({ shop })
}