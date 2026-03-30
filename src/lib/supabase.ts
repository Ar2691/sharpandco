// lib/supabase.ts
// Install deps first:  npm install @supabase/supabase-js
// Add to .env.local:
//   NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
//   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key

import { createClient } from '@supabase/supabase-js'

// ─── Client ──────────────────────────────────────────────────────────────────

export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

// ─── Types ───────────────────────────────────────────────────────────────────

export type Shop = {
  id: string
  name: string
  address: string | null
  phone: string | null
  description: string | null
  owner_clerk_id: string | null
  created_at: string
}

export type Service = {
  id: string
  shop_id: string
  name: string
  duration_minutes: number
  price: number
  is_active: boolean
  created_at: string
}

export type Barber = {
  id: string
  shop_id: string
  name: string
  role: string
  is_active: boolean
  created_at: string
}

export type Booking = {
  id: string
  service_id: string
  barber_id: string | null
  customer_name: string
  customer_phone: string | null
  customer_email: string | null
  booking_date: string       // 'YYYY-MM-DD'
  booking_time: string       // 'HH:MM:SS'
  status: 'upcoming' | 'done' | 'cancelled'
  created_at: string
  // joined fields (optional, returned when you select with relations)
  services?: Pick<Service, 'name' | 'price' | 'duration_minutes'>
  barbers?: Pick<Barber, 'name'>
}

export type NewBooking = {
  service_id: string
  barber_id?: string
  customer_name: string
  customer_phone?: string
  customer_email?: string
  booking_date: string       // 'YYYY-MM-DD'
  booking_time: string       // 'HH:MM' — stored as time in Postgres
}

// ─── Shop ─────────────────────────────────────────────────────────────────────

/** Fetch the single demo shop (extend this if you add multi-tenancy). */
export async function getShop(shopId: string): Promise<Shop | null> {
  const { data, error } = await supabase
    .from('shops')
    .select('*')
    .eq('id', shopId)
    .single()

  if (error) { console.error('getShop:', error); return null }
  return data
}

// ─── Services ─────────────────────────────────────────────────────────────────

/** All active services for a shop. */
export async function getServices(shopId: string): Promise<Service[]> {
  const { data, error } = await supabase
    .from('services')
    .select('*')
    .eq('shop_id', shopId)
    .eq('is_active', true)
    .order('price', { ascending: true })

  if (error) { console.error('getServices:', error); return [] }
  return data ?? []
}

// ─── Barbers ──────────────────────────────────────────────────────────────────

/** All active barbers for a shop. */
export async function getBarbers(shopId: string): Promise<Barber[]> {
  const { data, error } = await supabase
    .from('barbers')
    .select('*')
    .eq('shop_id', shopId)
    .eq('is_active', true)

  if (error) { console.error('getBarbers:', error); return [] }
  return data ?? []
}

// ─── Bookings ─────────────────────────────────────────────────────────────────

/**
 * Returns the booked time strings ('HH:MM') for a given date and shop,
 * so the UI can grey out taken slots.
 */
export async function getTakenSlots(shopId: string, date: string): Promise<string[]> {
  // Join through services to filter by shop
  const { data, error } = await supabase
    .from('bookings')
    .select('booking_time, services!inner(shop_id)')
    .eq('services.shop_id', shopId)
    .eq('booking_date', date)
    .neq('status', 'cancelled')

  if (error) { console.error('getTakenSlots:', error); return [] }

  // Normalise to 'HH:MM' (Postgres returns 'HH:MM:SS')
  return (data ?? []).map((b) => b.booking_time.slice(0, 5))
}

/**
 * Create a new booking.
 * Returns the created booking or null on error.
 */
export async function createBooking(booking: NewBooking): Promise<Booking | null> {
  const { data, error } = await supabase
    .from('bookings')
    .insert([booking])
    .select()
    .single()

  if (error) { console.error('createBooking:', error); return null }
  return data
}

/**
 * All bookings for a shop (dashboard view), with service + barber names joined.
 * Optionally filter by date range.
 */
export async function getBookings(
  shopId: string,
  opts?: { from?: string; to?: string }
): Promise<Booking[]> {
  let query = supabase
    .from('bookings')
    .select(`
      *,
      services!inner ( name, price, duration_minutes, shop_id ),
      barbers ( name )
    `)
    .eq('services.shop_id', shopId)
    .order('booking_date', { ascending: true })
    .order('booking_time', { ascending: true })

  if (opts?.from) query = query.gte('booking_date', opts.from)
  if (opts?.to)   query = query.lte('booking_date', opts.to)

  const { data, error } = await query
  if (error) { console.error('getBookings:', error); return [] }
  return data ?? []
}

/**
 * Mark a booking as done or cancelled.
 */
export async function updateBookingStatus(
  bookingId: string,
  status: 'done' | 'cancelled'
): Promise<boolean> {
  const { error } = await supabase
    .from('bookings')
    .update({ status })
    .eq('id', bookingId)

  if (error) { console.error('updateBookingStatus:', error); return false }
  return true
}