export default function AboutPage() {
  return (
    <div style={{ padding: '48px 32px', maxWidth: '860px' }}>
      <p style={{ fontSize: '12px', letterSpacing: '.12em', textTransform: 'uppercase',
                  color: 'var(--muted)', marginBottom: '8px' }}>The Artist</p>
      <h1 style={{ fontSize: '42px', fontWeight: 400, marginBottom: '32px' }}>Sandra Armstrong</h1>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 280px', gap: '48px', marginBottom: '48px' }}>
        <div>
          <p style={{ fontSize: '14px', lineHeight: 1.8, color: '#444', marginBottom: '16px' }}>
            Sandra Armstrong is an independent artist based in Calgary, Alberta, creating handcrafted
            wood mosaic artwork composed of natural wood cross-sections arranged into intricate patterns
            and functional pieces.
          </p>
          <p style={{ fontSize: '14px', lineHeight: 1.8, color: '#444', marginBottom: '32px' }}>
            Her work spans wall art panels, tabletops, and custom installations — each piece a unique
            composition of texture, grain, and natural colour.
          </p>
          <blockquote style={{ borderLeft: '2px solid var(--fog)', paddingLeft: '20px' }}>
            <p style={{ fontSize: '16px', fontStyle: 'italic', marginBottom: '8px', color: 'var(--bark)' }}>
              &ldquo; I let the wood speak first. My job is to listen, and then arrange. &rdquo;
            </p>
            <footer style={{ fontSize: '11px', letterSpacing: '.12em', textTransform: 'uppercase',
                             color: 'var(--muted)' }}>— Sandra Armstrong</footer>
          </blockquote>
        </div>
        {/* Photo placeholder */}
        <div style={{ background: '#ddd', aspectRatio: '3/4' }} />
      </div>

      {/* Process */}
      <p style={{ fontSize: '11px', letterSpacing: '.12em', textTransform: 'uppercase',
                  color: 'var(--muted)', marginBottom: '8px' }}>Process</p>
      <h2 style={{ fontSize: '26px', fontWeight: 400, marginBottom: '20px' }}>How a Piece Is Made</h2>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 200px', gap: '32px', marginBottom: '48px' }}>
        <ol style={{ listStyle: 'none', padding: 0, margin: 0 }}>
          {['Select and source natural wood cross-sections',
            'Design the pattern and composition',
            'Cut, shape, and arrange each piece by hand'].map((s, i) => (
            <li key={i} style={{ display: 'flex', gap: '16px', marginBottom: '14px', fontSize: '14px', color: '#444' }}>
              <span style={{ color: 'var(--muted)', minWidth: '52px' }}>Step {i + 1}</span>
              <span>{s}</span>
            </li>
          ))}
        </ol>
        <div>
          <div style={{ background: '#ddd', aspectRatio: '1', marginBottom: '12px' }} />
          <div style={{ background: '#ddd', aspectRatio: '1' }} />
        </div>
      </div>

      {/* Materials */}
      <p style={{ fontSize: '11px', letterSpacing: '.12em', textTransform: 'uppercase',
                  color: 'var(--muted)', marginBottom: '8px' }}>Materials</p>
      <h2 style={{ fontSize: '26px', fontWeight: 400, marginBottom: '20px' }}>Woods Sandra Works With</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '32px' }}>
        {[
          { head: 'Species',   items: ['Oak', 'Maple', 'Walnut'] },
          { head: 'Origin',    items: ['Local', 'Canadian', 'Reclaimed'] },
          { head: 'Character', items: ['Fine grain', 'Rich tone', 'Varied texture'] },
        ].map(({ head, items }) => (
          <div key={head}>
            <p style={{ fontSize: '13px', fontWeight: 500, marginBottom: '12px' }}>{head}</p>
            {items.map(i => (
              <p key={i} style={{ fontSize: '13px', color: '#444', marginBottom: '6px' }}>{i}</p>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
