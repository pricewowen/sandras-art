'use client'
import { useState } from 'react'

type FieldProps = { label: string; children: React.ReactNode }
const Section = ({ title }: { title: string }) => (
  <h2 style={{ fontSize: '22px', fontWeight: 400, margin: '32px 0 20px' }}>{title}</h2>
)
const Label = ({ children }: { children: React.ReactNode }) => (
  <label style={{ display: 'block', fontSize: '13px', color: '#555', marginBottom: '6px' }}>{children}</label>
)
const inp: React.CSSProperties = {
  width: '100%', padding: '8px 10px', fontSize: '14px',
  border: '1px solid var(--fog)', background: '#f5f3f0',
  outline: 'none', fontFamily: 'inherit', color: 'var(--bark)',
}
const sel: React.CSSProperties = { ...inp, cursor: 'pointer', appearance: 'auto' }

export default function CommissionPage() {
  const [done, setDone] = useState(false)

  if (done) return (
    <div style={{ padding: '80px 32px' }}>
      <h1 style={{ fontSize: '36px', fontWeight: 400, marginBottom: '12px' }}>Request Submitted</h1>
      <p style={{ color: '#555', fontSize: '15px' }}>
        Sandra will be in touch within a few days.
      </p>
    </div>
  )

  return (
    <div style={{ padding: '48px 32px', maxWidth: '680px' }}>
      <h1 style={{ fontSize: '36px', fontWeight: 400, marginBottom: '8px' }}>Request a Commission</h1>

      <form onSubmit={e => { e.preventDefault(); setDone(true) }}>
        <Section title="Contact Information" />
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '16px' }}>
          <div><Label>First Name</Label><input style={inp} required /></div>
          <div><Label>Last Name</Label><input style={inp} required /></div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '16px' }}>
          <div><Label>Email Address</Label><input type="email" style={inp} required /></div>
          <div><Label>Phone No. (Optional)</Label><input style={inp} /></div>
        </div>
        <div style={{ marginBottom: '16px' }}>
          <Label>City / Location</Label><input style={inp} />
        </div>

        <Section title="Work Details" />
        <div style={{ marginBottom: '16px' }}>
          <Label>Type of Piece</Label>
          <select style={sel} required>
            <option value="">Select a piece...</option>
            <option>Mural / Wall Art</option>
            <option>Desktop / Table</option>
            <option>Other</option>
          </select>
        </div>
        <div style={{ marginBottom: '16px' }}>
          <Label>Dimensions (Inches)</Label>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            <div><label style={{ fontSize: '12px', color: 'var(--muted)' }}>Width</label><input style={inp} /></div>
            <div><label style={{ fontSize: '12px', color: 'var(--muted)' }}>Height</label><input style={inp} /></div>
          </div>
        </div>
        <div style={{ marginBottom: '16px' }}>
          <Label>Style Preferences</Label>
          <select style={sel}>
            <option value="">Select a style...</option>
            <option>Natural / Organic</option>
            <option>Geometric</option>
            <option>Abstract</option>
          </select>
        </div>
        <div style={{ marginBottom: '16px' }}>
          <Label>Budget</Label>
          <select style={sel}>
            <option value="">Select a range...</option>
            <option>Under $500</option>
            <option>$500 – $1,000</option>
            <option>$1,000 – $2,500</option>
            <option>$2,500+</option>
          </select>
        </div>
        <div style={{ marginBottom: '16px' }}>
          <Label>Timeline</Label>
          <select style={sel}>
            <option value="">Select a timeline...</option>
            <option>Within 1 month</option>
            <option>1 – 3 months</option>
            <option>3 – 6 months</option>
            <option>Flexible</option>
          </select>
        </div>

        <Section title="Your Vision" />
        <p style={{ fontSize: '11px', letterSpacing: '.1em', color: 'var(--muted)', marginBottom: '8px', textTransform: 'uppercase' }}>
          Describe the piece you have in mind
        </p>
        <textarea rows={6} style={{ ...inp, resize: 'none' }} />

        <div style={{ marginTop: '28px', textAlign: 'center' }}>
          <button type="submit" style={{
            padding: '12px 40px', fontSize: '14px', cursor: 'pointer',
            background: 'transparent', border: '1px solid var(--fog)',
            color: 'var(--bark)', fontFamily: 'inherit',
          }}>
            Submit Commission Request
          </button>
        </div>
      </form>
    </div>
  )
}
