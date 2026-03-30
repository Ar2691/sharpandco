'use client'

// src/app/dashboard/DashboardClient.tsx
// The interactive dashboard — receives pre-fetched data from the server component.

import { useRouter } from 'next/navigation'
import { useClerk } from '@clerk/nextjs'
import type { Booking } from '@/lib/supabase'

type Props = {
  bookings: Booking[]
  ownerName: string
  userId: string
}

export default function DashboardClient({ bookings, ownerName, userId }: Props) {
  const { signOut } = useClerk()
  const router = useRouter()
  const today = new Date().toISOString().split('T')[0]

  function formatTime(t: string) {
    const [h, m] = t.split(':').map(Number)
    return `${h % 12 || 12}:${m.toString().padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}`
  }

  const todayCount    = bookings.filter(b => b.booking_date === today).length
  const upcomingCount = bookings.filter(b => b.status === 'upcoming').length
  const totalCount    = bookings.length

  return (
    <div style={{ fontFamily: 'system-ui, sans-serif', minHeight: '100vh', background: '#FAF8F3' }}>

      {/* Nav */}
      <nav style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1rem 2rem', borderBottom: '1px solid #E8E4D9', background: '#fff' }}>
        <div style={{ fontFamily: 'Georgia, serif', fontSize: 20, fontWeight: 700 }}>
          Sharp<span style={{ color: '#C9A84C' }}>&</span>Co
          <span style={{ fontSize: 12, fontWeight: 400, color: '#888', marginLeft: 12 }}>Dashboard</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ fontSize: 13, color: '#666' }}>👋 {ownerName}</span>
          <button
            onClick={() => signOut(() => router.push('/'))}
            style={{ background: 'none', border: '1px solid #E8E4D9', padding: '6px 16px', borderRadius: 8, fontSize: 13, cursor: 'pointer', color: '#666' }}>
            Sign out
          </button>
        </div>
      </nav>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, padding: '1.5rem 2rem', borderBottom: '1px solid #E8E4D9' }}>
        {[
          ['Today', todayCount, 'appointments'],
          ['Upcoming', upcomingCount, 'pending'],
          ['Total', totalCount, 'all time'],
        ].map(([label, val, note]) => (
          <div key={label as string} style={{ background: '#F0EDE4', borderRadius: 8, padding: '1rem' }}>
            <div style={{ fontSize: 11, color: '#888', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>{label}</div>
            <div style={{ fontSize: 24, fontWeight: 500 }}>{val}</div>
            <div style={{ fontSize: 11, color: '#888', marginTop: 2 }}>{note}</div>
          </div>
        ))}
      </div>

      {/* Bookings list */}
      <div style={{ padding: '1.5rem 2rem' }}>
        <div style={{ fontSize: 14, fontWeight: 500, marginBottom: '1rem' }}>All bookings</div>
        {bookings.length === 0 && <p style={{ fontSize: 13, color: '#888' }}>No bookings yet.</p>}
        {bookings.map(b => {
          const initials = b.customer_name.split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase()
          return (
            <div key={b.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 0', borderBottom: '1px solid #E8E4D9' }}>
              <div style={{ width: 36, height: 36, borderRadius: '50%', background: '#F5E6C0', color: '#7A5D1E', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 500, flexShrink: 0 }}>
                {initials}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 14, fontWeight: 500 }}>{b.customer_name}</div>
                <div style={{ fontSize: 12, color: '#888' }}>
                  {(b.services as any)?.name} · ${(b.services as any)?.price}
                </div>
              </div>
              <div style={{ textAlign: 'right', fontSize: 12, color: '#888' }}>
                <div style={{ fontSize: 13, fontWeight: 500, color: '#1A1A1A' }}>{formatTime(b.booking_time)}</div>
                <div>{b.booking_date}</div>
                <div style={{ marginTop: 4, display: 'inline-block', fontSize: 11, padding: '2px 10px', borderRadius: 100, fontWeight: 500, background: b.status === 'upcoming' ? '#F5E6C0' : '#D1FAE5', color: b.status === 'upcoming' ? '#7A5D1E' : '#065f46' }}>
                  {b.status}
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}