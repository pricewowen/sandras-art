export default function ContactPage() {
  return (
    <div style={{ padding: '48px 32px', maxWidth: '760px' }}>
      <p style={{ fontSize: '11px', letterSpacing: '.12em', textTransform: 'uppercase',
                  color: 'var(--muted)', marginBottom: '8px' }}>Get in Touch</p>
      <h1 style={{ fontSize: '36px', fontWeight: 400, marginBottom: '36px' }}>Contact Sandra</h1>

      {/* 3 contact cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '16px', marginBottom: '36px' }}>
        {[
          { icon: '✉', label: 'EMAIL',     value: 'sandrasart@gmail.com',  href: 'mailto:sandrasart@gmail.com' },
          { icon: '◎', label: 'INSTAGRAM', value: '@sandrasart',           href: 'https://instagram.com' },
          { icon: '☎', label: 'PHONE',     value: '+1 (403) 586-8978',     href: 'tel:+14035868978' },
        ].map(({ icon, label, value, href }) => (
          <a key={label} href={href} style={{
            display: 'block', padding: '28px 20px', background: '#ece8e2',
            textAlign: 'center', color: 'var(--bark)', textDecoration: 'none',
          }}>
            <div style={{ fontSize: '22px', marginBottom: '16px' }}>{icon}</div>
            <p style={{ fontSize: '11px', letterSpacing: '.12em', color: 'var(--muted)',
                        marginBottom: '8px' }}>{label}</p>
            <p style={{ fontSize: '13px' }}>{value}</p>
          </a>
        ))}
      </div>

      {/* Location + Hours */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start',
                      padding: '24px', background: '#f5f3f0' }}>
          <span style={{ fontSize: '18px' }}>⊙</span>
          <div>
            <p style={{ fontSize: '11px', letterSpacing: '.12em', textTransform: 'uppercase',
                        color: 'var(--muted)', marginBottom: '8px' }}>Location</p>
            <p style={{ fontSize: '14px' }}>Alberta, Canada</p>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start',
                      padding: '24px', background: '#f5f3f0' }}>
          <span style={{ fontSize: '18px' }}>⏱</span>
          <div>
            <p style={{ fontSize: '11px', letterSpacing: '.12em', textTransform: 'uppercase',
                        color: 'var(--muted)', marginBottom: '8px' }}>Hours</p>
            <p style={{ fontSize: '13px', marginBottom: '4px' }}>Mon – Fri : 10 am to 7 pm</p>
            <p style={{ fontSize: '13px', color: 'var(--muted)' }}>Sat : Closed</p>
            <p style={{ fontSize: '13px', color: 'var(--muted)' }}>Sun : Closed</p>
          </div>
        </div>
      </div>
    </div>
  )
}
