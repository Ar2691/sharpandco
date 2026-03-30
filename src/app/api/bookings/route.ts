// app/api/bookings/route.ts
// POST /api/bookings  — create a new booking
// GET  /api/bookings?shopId=...&from=YYYY-MM-DD&to=YYYY-MM-DD  — dashboard list

import { NextRequest, NextResponse } from 'next/server'
import { createBooking, getBookings } from '@/lib/supabase'

export async function POST(req: NextRequest) {
  const body = await req.json()

  const { service_id, barber_id, customer_name, customer_phone, customer_email, booking_date, booking_time } = body

  if (!service_id || !customer_name || !booking_date || !booking_time) {
    return NextResponse.json(
      { error: 'service_id, customer_name, booking_date and booking_time are required' },
      { status: 400 }
    )
  }

  const booking = await createBooking({
    service_id,
    barber_id,
    customer_name,
    customer_phone,
    customer_email,
    booking_date,
    booking_time,
  })

  if (!booking) {
    return NextResponse.json({ error: 'Failed to create booking' }, { status: 500 })
  }

  return NextResponse.json({ booking }, { status: 201 })
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const shopId = searchParams.get('shopId')
  const from   = searchParams.get('from') ?? undefined
  const to     = searchParams.get('to')   ?? undefined

  if (!shopId) {
    return NextResponse.json({ error: 'shopId is required' }, { status: 400 })
  }

  const bookings = await getBookings(shopId, { from, to })
  return NextResponse.json({ bookings })
}