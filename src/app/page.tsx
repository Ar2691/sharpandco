'use client'

import { useEffect, useState } from 'react'
import React from 'react' 

const SHOP_ID = 'a1b2c3d4-0000-0000-0000-000000000001'

const TIME_SLOTS = [
  '09:00','09:30','10:00','10:30','11:00','11:30',
  '12:00','12:30','13:00','13:30','14:00','14:30',
  '15:00','15:30','16:00','16:30',
]
const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December']
const DAYS = ['Su','Mo','Tu','We','Th','Fr','Sa']

const SERVICE_ICONS: Record<string, string> = {
  'Classic haircut': '✂',
  'Beard trim': '🪒',
  'Cut & beard': '💈',
  'Hot towel shave': '🧼',
  'Kids cut': '⭐',
  'Hair & styling': '💇',
}

type Shop = { id: string; name: string; address: string; phone: string; description: string }
type Service = { id: string; name: string; duration_minutes: number; price: number }
type Barber = { id: string; name: string; role: string }
type Booking = {
  id: string; customer_name: string; customer_phone: string
  booking_date: string; booking_time: string; status: string
  services?: { name: string; price: number }
}

export default function Home() {
  const [page, setPage] = useState<'home' | 'book' | 'dashboard'>('home')
  const [shop, setShop] = useState<Shop | null>(null)
  const [services, setServices] = useState<Service[]>([])
  const [barbers, setBarbers] = useState<Barber[]>([])
  const [bookings, setBookings] = useState<Booking[]>([])

  // Booking flow state
  const [step, setStep] = useState(1)
  const [selectedService, setSelectedService] = useState<Service | null>(null)
  const [selectedDate, setSelectedDate] = useState<Date | null>(null)
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null)
  const [takenSlots, setTakenSlots] = useState<string[]>([])
  const [calMonth, setCalMonth] = useState(new Date().getMonth())
  const [calYear, setCalYear] = useState(new Date().getFullYear())
  const [fname, setFname] = useState('')
  const [lname, setLname] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [confirmed, setConfirmed] = useState<Booking | null>(null)
  const [submitting, setSubmitting] = useState(false)

  // Load shop data on mount
  useEffect(() => {
    async function load() {
      const base = window.location.origin
      const [shopRes, servicesRes, barbersRes] = await Promise.all([
        fetch(`${base}/api/shop?shopId=${SHOP_ID}`),
        fetch(`${base}/api/services?shopId=${SHOP_ID}`),
        fetch(`${base}/api/barbers?shopId=${SHOP_ID}`),
      ])
      
      const { shop } = await shopRes.json()
      const { services } = await servicesRes.json()
      const { barbers } = await barbersRes.json()
      setShop(shop)
      setServices(services)
      setBarbers(barbers)
    }
    load()
  }, [])

  // Load taken slots when date changes
  useEffect(() => {
    if (!selectedDate) return
    const dateStr = selectedDate.toISOString().split('T')[0]
    fetch(`/api/slots?shopId=${SHOP_ID}&date=${dateStr}`)
      .then(r => r.json())
      .then(({ taken }) => setTakenSlots(taken))
  }, [selectedDate])

  // Load bookings when dashboard opens
  useEffect(() => {
    if (page !== 'dashboard') return
    fetch(`/api/bookings?shopId=${SHOP_ID}`)
      .then(r => r.json())
      .then(({ bookings }) => setBookings(bookings ?? []))
  }, [page])

  async function handleConfirm() {
    if (!selectedService || !selectedDate || !selectedSlot) return
    setSubmitting(true)
    const res = await fetch('/api/bookings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        service_id: selectedService.id,
        customer_name: `${fname} ${lname}`.trim() || 'Guest',
        customer_phone: phone,
        customer_email: email,
        booking_date: selectedDate.toISOString().split('T')[0],
        booking_time: selectedSlot,
      }),
    })
    const { booking } = await res.json()
    setConfirmed({ ...booking, services: { name: selectedService.name, price: selectedService.price } })
    setSubmitting(false)
  }

  function resetBooking() {
    setStep(1); setSelectedService(null); setSelectedDate(null)
    setSelectedSlot(null); setTakenSlots([]); setFname(''); setLname('')
    setPhone(''); setEmail(''); setConfirmed(null)
  }

  function formatTime(t: string) {
    const [h, m] = t.split(':').map(Number)
    const ampm = h >= 12 ? 'PM' : 'AM'
    return `${h % 12 || 12}:${m.toString().padStart(2,'0')} ${ampm}`
  }

  function formatDate(d: Date) {
    return `${MONTHS[d.getMonth()].slice(0,3)} ${d.getDate()}, ${d.getFullYear()}`
  }

  // Calendar helpers
  const today = new Date()
  const firstDay = new Date(calYear, calMonth, 1).getDay()
  const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate()

  return (
    <div style={{ fontFamily: 'system-ui, sans-serif', minHeight: '100vh', background: '#FAF8F3', color: '#1A1A1A' }}>

      {/* NAV */}
      <nav style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'1rem 2rem', borderBottom:'1px solid #E8E4D9', background:'#fff', position:'sticky', top:0, zIndex:100 }}>
        <div style={{ fontFamily:'Georgia, serif', fontSize:20, fontWeight:700 }}>
          Sharp<span style={{ color:'#C9A84C' }}>&</span>Co
        </div>
        <div style={{ display:'flex', gap:8 }}>
          {(['home','book','dashboard'] as const).map(p => (
            <button key={p} onClick={() => { setPage(p); if(p==='book') resetBooking() }}
              style={{ background: page===p ? '#1A1A1A' : 'none', color: page===p ? '#fff' : '#666',
                border: '1px solid', borderColor: page===p ? '#1A1A1A' : '#E8E4D9',
                padding:'6px 16px', borderRadius:8, cursor:'pointer', fontSize:13, textTransform:'capitalize' }}>
              {p}
            </button>
          ))}
        </div>
      </nav>

      {/* HOME PAGE */}
      {page === 'home' && (
        <div>
          {/* Hero */}
          <div style={{ padding:'4rem 2rem 3rem', textAlign:'center', borderBottom:'1px solid #E8E4D9', background:'#fff' }}>
            <div style={{ display:'inline-block', fontSize:11, letterSpacing:'0.12em', textTransform:'uppercase', color:'#C9A84C', background:'#F5E6C0', padding:'4px 14px', borderRadius:100, marginBottom:'1rem', fontWeight:500 }}>
              Est. 2018 · Old San Juan
            </div>
            <h1 style={{ fontFamily:'Georgia,serif', fontSize:'clamp(2rem,5vw,3rem)', fontWeight:700, lineHeight:1.15, marginBottom:'0.75rem' }}>
              The art of a<br />perfect cut
            </h1>
            <p style={{ fontSize:15, color:'#666', maxWidth:400, margin:'0 auto 1.5rem', lineHeight:1.6 }}>
              {shop?.description}
            </p>
            <div style={{ display:'flex', justifyContent:'center', gap:12 }}>
              <button onClick={() => setPage('book')}
                style={{ background:'#C9A84C', color:'#fff', border:'none', padding:'10px 24px', borderRadius:8, fontSize:14, fontWeight:500, cursor:'pointer' }}>
                Book appointment
              </button>
            </div>
            <div style={{ display:'flex', justifyContent:'center', gap:'2rem', fontSize:13, color:'#888', marginTop:'1.5rem', flexWrap:'wrap' }}>
              <span>Mon–Sat 9am–7pm</span>
              <span>{shop?.address}</span>
              <span>{shop?.phone}</span>
            </div>
          </div>

          {/* Services */}
          <div style={{ padding:'2.5rem 2rem' }}>
            <h2 style={{ fontFamily:'Georgia,serif', fontSize:'1.4rem', marginBottom:4 }}>Services</h2>
            <p style={{ fontSize:13, color:'#888', marginBottom:'1.5rem' }}>Every cut backed by 15+ years of craft</p>
            <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(180px,1fr))', gap:12 }}>
              {services.map(s => (
                <div key={s.id} onClick={() => { setPage('book'); resetBooking(); setTimeout(() => setSelectedService(s), 50) }}
                  style={{ background:'#fff', border:'1px solid #E8E4D9', borderRadius:12, padding:'1.25rem', cursor:'pointer', transition:'border-color 0.15s' }}
                  onMouseOver={e => (e.currentTarget.style.borderColor='#C9A84C')}
                  onMouseOut={e => (e.currentTarget.style.borderColor='#E8E4D9')}>
                  <div style={{ fontSize:22, marginBottom:'0.75rem' }}>{SERVICE_ICONS[s.name] ?? '✂'}</div>
                  <div style={{ fontSize:14, fontWeight:500, marginBottom:4 }}>{s.name}</div>
                  <div style={{ fontSize:12, color:'#888', marginBottom:'0.75rem' }}>{s.duration_minutes} min</div>
                  <div style={{ fontSize:18, fontWeight:500, color:'#C9A84C' }}>${s.price}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Team */}
          <div style={{ padding:'0 2rem 2.5rem' }}>
            <h2 style={{ fontFamily:'Georgia,serif', fontSize:'1.4rem', marginBottom:4 }}>Meet the team</h2>
            <p style={{ fontSize:13, color:'#888', marginBottom:'1.5rem' }}>Your barber, your experience</p>
            <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(140px,1fr))', gap:12 }}>
              {barbers.map((b, i) => {
                const colors = [['#F5E6C0','#7A5D1E'],['#DBEAFE','#1e40af'],['#D1FAE5','#065f46']]
                const [bg, fg] = colors[i % colors.length]
                const initials = b.name.split(' ').map((n:string) => n[0]).join('')
                return (
                  <div key={b.id} style={{ background:'#fff', border:'1px solid #E8E4D9', borderRadius:12, padding:'1.25rem', textAlign:'center' }}>
                    <div style={{ width:52, height:52, borderRadius:'50%', background:bg, margin:'0 auto 0.75rem', display:'flex', alignItems:'center', justifyContent:'center', fontFamily:'Georgia,serif', fontSize:18, color:fg, fontWeight:700 }}>{initials}</div>
                    <div style={{ fontSize:14, fontWeight:500 }}>{b.name}</div>
                    <div style={{ fontSize:12, color:'#888', marginTop:2 }}>{b.role}</div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      )}

      {/* BOOK PAGE */}
      {page === 'book' && (
        <div style={{ padding:'2rem', maxWidth:560 }}>
          <h2 style={{ fontFamily:'Georgia,serif', fontSize:'1.4rem', marginBottom:4 }}>Book an appointment</h2>
          <p style={{ fontSize:13, color:'#888', marginBottom:'1.5rem' }}>Takes less than 2 minutes</p>

          {/* Step indicator */}
          {!confirmed && (
            <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:'2rem' }}>
              {[1,2,3].map((n, i) => (
                <React.Fragment key={n}>
                  <div style={{ display:'flex', alignItems:'center', gap:6, fontSize:12, color: step===n ? '#1A1A1A' : step>n ? '#C9A84C' : '#999', fontWeight: step===n ? 500 : 400 }}>
                    <div style={{ width:22, height:22, borderRadius:'50%', background: step>=n ? '#C9A84C' : '#F0EDE4', color: step>=n ? '#fff' : '#999', display:'flex', alignItems:'center', justifyContent:'center', fontSize:11, fontWeight:500 }}>
                      {step > n ? '✓' : n}
                    </div>
                    {['Service','Date & time','Details'][i]}
                  </div>
                  {i < 2 && <div style={{ flex:1, height:1, background:'#E8E4D9', maxWidth:32 }} />}
                </React.Fragment>
              ))}
            </div>
          )}

          {/* Step 1: Service */}
          {!confirmed && step === 1 && (
            <div>
              <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(160px,1fr))', gap:10 }}>
                {services.map(s => (
                  <div key={s.id} onClick={() => setSelectedService(s)}
                    style={{ background: selectedService?.id===s.id ? '#F5E6C0' : '#fff',
                      border: selectedService?.id===s.id ? '2px solid #C9A84C' : '1px solid #E8E4D9',
                      borderRadius:12, padding:'1rem', cursor:'pointer' }}>
                    <div style={{ fontSize:20, marginBottom:8 }}>{SERVICE_ICONS[s.name] ?? '✂'}</div>
                    <div style={{ fontSize:13, fontWeight:500, marginBottom:2 }}>{s.name}</div>
                    <div style={{ fontSize:11, color:'#888', marginBottom:8 }}>{s.duration_minutes} min</div>
                    <div style={{ fontSize:16, fontWeight:500, color:'#C9A84C' }}>${s.price}</div>
                  </div>
                ))}
              </div>
              <button onClick={() => setStep(2)} disabled={!selectedService}
                style={{ marginTop:'1.5rem', background: selectedService ? '#C9A84C' : '#E8E4D9', color: selectedService ? '#fff' : '#aaa', border:'none', padding:'10px 24px', borderRadius:8, fontSize:14, fontWeight:500, cursor: selectedService ? 'pointer' : 'not-allowed' }}>
                Continue
              </button>
            </div>
          )}

          {/* Step 2: Date & Time */}
          {!confirmed && step === 2 && (
            <div>
              {selectedService && (
                <div style={{ display:'inline-flex', alignItems:'center', gap:8, background:'#F5E6C0', border:'1px solid #C9A84C', borderRadius:100, padding:'4px 14px', fontSize:13, color:'#7A5D1E', marginBottom:'1.5rem' }}>
                  {SERVICE_ICONS[selectedService.name]} {selectedService.name} · ${selectedService.price}
                </div>
              )}

              {/* Calendar */}
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'1rem' }}>
                <button onClick={() => { if(calMonth===0){setCalMonth(11);setCalYear(y=>y-1)}else setCalMonth(m=>m-1) }}
                  style={{ background:'none', border:'1px solid #E8E4D9', width:28, height:28, borderRadius:8, cursor:'pointer', fontSize:14 }}>‹</button>
                <span style={{ fontSize:14, fontWeight:500 }}>{MONTHS[calMonth]} {calYear}</span>
                <button onClick={() => { if(calMonth===11){setCalMonth(0);setCalYear(y=>y+1)}else setCalMonth(m=>m+1) }}
                  style={{ background:'none', border:'1px solid #E8E4D9', width:28, height:28, borderRadius:8, cursor:'pointer', fontSize:14 }}>›</button>
              </div>

              <div style={{ display:'grid', gridTemplateColumns:'repeat(7,1fr)', gap:4, marginBottom:'1.5rem' }}>
                {DAYS.map(d => <div key={d} style={{ fontSize:11, color:'#888', textAlign:'center', padding:'4px 0', fontWeight:500 }}>{d}</div>)}
                {Array.from({ length: firstDay }).map((_,i) => <div key={`e${i}`} />)}
                {Array.from({ length: daysInMonth }).map((_,i) => {
                  const d = i + 1
                  const date = new Date(calYear, calMonth, d)
                  const isPast = date < new Date(today.getFullYear(), today.getMonth(), today.getDate())
                  const isSun = date.getDay() === 0
                  const isSel = selectedDate?.toDateString() === date.toDateString()
                  const disabled = isPast || isSun
                  return (
                    <div key={d} onClick={() => !disabled && (setSelectedDate(date), setSelectedSlot(null))}
                      style={{ aspectRatio:'1', display:'flex', alignItems:'center', justifyContent:'center', fontSize:13,
                        borderRadius:8, cursor: disabled ? 'default' : 'pointer',
                        background: isSel ? '#C9A84C' : 'transparent',
                        color: isSel ? '#fff' : disabled ? '#ccc' : '#1A1A1A',
                        border: isSel ? 'none' : '1px solid transparent',
                      }}
                      onMouseOver={e => { if(!disabled && !isSel) e.currentTarget.style.borderColor='#C9A84C' }}
                      onMouseOut={e => { if(!isSel) e.currentTarget.style.borderColor='transparent' }}>
                      {d}
                    </div>
                  )
                })}
              </div>

              {/* Time slots */}
              {selectedDate && (
                <>
                  <div style={{ fontSize:13, fontWeight:500, marginBottom:'0.75rem' }}>
                    Available times for {MONTHS[selectedDate.getMonth()].slice(0,3)} {selectedDate.getDate()}
                  </div>
                  <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:8, marginBottom:'1.5rem' }}>
                    {TIME_SLOTS.map(t => {
                      const taken = takenSlots.includes(t)
                      const sel = selectedSlot === t
                      return (
                        <div key={t} onClick={() => !taken && setSelectedSlot(t)}
                          style={{ padding:'8px', textAlign:'center', fontSize:13, borderRadius:8, cursor: taken ? 'default' : 'pointer',
                            background: sel ? '#C9A84C' : 'transparent', color: sel ? '#fff' : taken ? '#ccc' : '#1A1A1A',
                            border: `1px solid ${sel ? '#C9A84C' : taken ? '#F0EDE4' : '#E8E4D9'}`,
                            textDecoration: taken ? 'line-through' : 'none', opacity: taken ? 0.5 : 1 }}>
                          {formatTime(t)}
                        </div>
                      )
                    })}
                  </div>
                </>
              )}

              <div style={{ display:'flex', gap:8 }}>
                <button onClick={() => setStep(1)} style={{ background:'none', border:'1px solid #E8E4D9', padding:'10px 20px', borderRadius:8, fontSize:13, cursor:'pointer' }}>Back</button>
                <button onClick={() => setStep(3)} disabled={!selectedDate || !selectedSlot}
                  style={{ background: selectedDate && selectedSlot ? '#C9A84C' : '#E8E4D9', color: selectedDate && selectedSlot ? '#fff' : '#aaa', border:'none', padding:'10px 24px', borderRadius:8, fontSize:14, fontWeight:500, cursor: selectedDate && selectedSlot ? 'pointer' : 'not-allowed' }}>
                  Continue
                </button>
              </div>
            </div>
          )}

          {/* Step 3: Details */}
          {!confirmed && step === 3 && (
            <div>
              <div style={{ background:'#F5E6C0', border:'1px solid #C9A84C', borderRadius:10, padding:'10px 14px', fontSize:13, color:'#7A5D1E', marginBottom:'1.5rem' }}>
                {selectedService && SERVICE_ICONS[selectedService.name]} {selectedService?.name} &nbsp;·&nbsp;
                {selectedDate && formatDate(selectedDate)} at {selectedSlot && formatTime(selectedSlot)}
              </div>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12, marginBottom:12 }}>
                <div>
                  <label style={{ fontSize:11, fontWeight:500, color:'#888', textTransform:'uppercase', letterSpacing:'0.04em', display:'block', marginBottom:4 }}>First name</label>
                  <input value={fname} onChange={e => setFname(e.target.value)} placeholder="Carlos"
                    style={{ width:'100%', padding:'10px 12px', fontSize:14, border:'1px solid #E8E4D9', borderRadius:8, outline:'none', fontFamily:'inherit' }} />
                </div>
                <div>
                  <label style={{ fontSize:11, fontWeight:500, color:'#888', textTransform:'uppercase', letterSpacing:'0.04em', display:'block', marginBottom:4 }}>Last name</label>
                  <input value={lname} onChange={e => setLname(e.target.value)} placeholder="Rivera"
                    style={{ width:'100%', padding:'10px 12px', fontSize:14, border:'1px solid #E8E4D9', borderRadius:8, outline:'none', fontFamily:'inherit' }} />
                </div>
              </div>
              <div style={{ marginBottom:12 }}>
                <label style={{ fontSize:11, fontWeight:500, color:'#888', textTransform:'uppercase', letterSpacing:'0.04em', display:'block', marginBottom:4 }}>Phone</label>
                <input value={phone} onChange={e => setPhone(e.target.value)} placeholder="(787) 555-0100"
                  style={{ width:'100%', padding:'10px 12px', fontSize:14, border:'1px solid #E8E4D9', borderRadius:8, outline:'none', fontFamily:'inherit' }} />
              </div>
              <div style={{ marginBottom:'1.5rem' }}>
                <label style={{ fontSize:11, fontWeight:500, color:'#888', textTransform:'uppercase', letterSpacing:'0.04em', display:'block', marginBottom:4 }}>Email</label>
                <input value={email} onChange={e => setEmail(e.target.value)} placeholder="carlos@email.com"
                  style={{ width:'100%', padding:'10px 12px', fontSize:14, border:'1px solid #E8E4D9', borderRadius:8, outline:'none', fontFamily:'inherit' }} />
              </div>
              <div style={{ display:'flex', gap:8 }}>
                <button onClick={() => setStep(2)} style={{ background:'none', border:'1px solid #E8E4D9', padding:'10px 20px', borderRadius:8, fontSize:13, cursor:'pointer' }}>Back</button>
                <button onClick={handleConfirm} disabled={submitting}
                  style={{ background:'#C9A84C', color:'#fff', border:'none', padding:'10px 24px', borderRadius:8, fontSize:14, fontWeight:500, cursor:'pointer', opacity: submitting ? 0.7 : 1 }}>
                  {submitting ? 'Confirming...' : 'Confirm booking'}
                </button>
              </div>
            </div>
          )}

          {/* Confirmation */}
          {confirmed && (
            <div style={{ background:'#fff', border:'1px solid #E8E4D9', borderRadius:12, padding:'2rem', maxWidth:400, textAlign:'center' }}>
              <div style={{ width:52, height:52, borderRadius:'50%', background:'#F5E6C0', display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto 1.25rem', fontSize:22 }}>✓</div>
              <h3 style={{ fontFamily:'Georgia,serif', fontSize:'1.3rem', marginBottom:'0.5rem' }}>You're all set!</h3>
              <p style={{ fontSize:13, color:'#888', marginBottom:'1.5rem' }}>Your appointment has been saved. See you soon.</p>
              <div style={{ background:'#FAF8F3', borderRadius:8, padding:'1rem', textAlign:'left', marginBottom:'1.5rem', fontSize:13 }}>
                {[
                  ['Service', confirmed.services?.name],
                  ['Date', confirmed.booking_date],
                  ['Time', formatTime(confirmed.booking_time)],
                  ['Name', confirmed.customer_name],
                  ['Price', `$${confirmed.services?.price}`],
                ].map(([label, val]) => (
                  <div key={label} style={{ display:'flex', justifyContent:'space-between', padding:'4px 0', borderBottom:'1px solid #E8E4D9' }}>
                    <span style={{ color:'#888' }}>{label}</span>
                    <span style={{ fontWeight:500, color: label==='Price' ? '#C9A84C' : '#1A1A1A' }}>{val}</span>
                  </div>
                ))}
              </div>
              <button onClick={resetBooking} style={{ width:'100%', background:'#C9A84C', color:'#fff', border:'none', padding:'10px 24px', borderRadius:8, fontSize:14, fontWeight:500, cursor:'pointer' }}>
                Book another
              </button>
            </div>
          )}
        </div>
      )}

      {/* DASHBOARD PAGE */}
      {page === 'dashboard' && (
        <div>
          <div style={{ padding:'1.5rem 2rem 1rem', borderBottom:'1px solid #E8E4D9' }}>
            <h2 style={{ fontFamily:'Georgia,serif', fontSize:'1.4rem' }}>Dashboard</h2>
            <p style={{ fontSize:13, color:'#888', marginTop:2 }}>Sharp & Co · All bookings</p>
          </div>

          {/* Stats */}
          <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:12, padding:'1.5rem 2rem', borderBottom:'1px solid #E8E4D9' }}>
            {[
              ['Today', bookings.filter(b => b.booking_date === today.toISOString().split('T')[0]).length, 'appointments'],
              ['Total', bookings.length, 'all time'],
              ['Upcoming', bookings.filter(b => b.status === 'upcoming').length, 'pending'],
            ].map(([label, val, note]) => (
              <div key={label as string} style={{ background:'#F0EDE4', borderRadius:8, padding:'1rem' }}>
                <div style={{ fontSize:11, color:'#888', textTransform:'uppercase', letterSpacing:'0.06em', marginBottom:4 }}>{label}</div>
                <div style={{ fontSize:24, fontWeight:500 }}>{val}</div>
                <div style={{ fontSize:11, color:'#888', marginTop:2 }}>{note}</div>
              </div>
            ))}
          </div>

          {/* Bookings list */}
          <div style={{ padding:'1.5rem 2rem' }}>
            <div style={{ fontSize:14, fontWeight:500, marginBottom:'1rem' }}>All bookings</div>
            {bookings.length === 0 && <p style={{ fontSize:13, color:'#888' }}>No bookings yet.</p>}
            {bookings.map(b => {
              const initials = b.customer_name.split(' ').map((n:string) => n[0]).join('').slice(0,2).toUpperCase()
              return (
                <div key={b.id} style={{ display:'flex', alignItems:'center', gap:12, padding:'12px 0', borderBottom:'1px solid #E8E4D9' }}>
                  <div style={{ width:36, height:36, borderRadius:'50%', background:'#F5E6C0', color:'#7A5D1E', display:'flex', alignItems:'center', justifyContent:'center', fontSize:12, fontWeight:500, flexShrink:0 }}>
                    {initials}
                  </div>
                  <div style={{ flex:1 }}>
                    <div style={{ fontSize:14, fontWeight:500 }}>{b.customer_name}</div>
                    <div style={{ fontSize:12, color:'#888' }}>{b.services?.name} · ${b.services?.price}</div>
                  </div>
                  <div style={{ textAlign:'right', fontSize:12, color:'#888' }}>
                    <div style={{ fontSize:13, fontWeight:500, color:'#1A1A1A' }}>{formatTime(b.booking_time)}</div>
                    <div>{b.booking_date}</div>
                    <div style={{ marginTop:4, display:'inline-block', fontSize:11, padding:'2px 10px', borderRadius:100, fontWeight:500,
                      background: b.status==='upcoming' ? '#F5E6C0' : '#D1FAE5',
                      color: b.status==='upcoming' ? '#7A5D1E' : '#065f46' }}>
                      {b.status}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}