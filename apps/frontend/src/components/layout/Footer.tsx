export default function Footer() {
  return (
    <footer style={{ borderTop: '1px solid var(--fog)', padding: '20px 32px',
                     fontSize: '12px', color: 'var(--muted)', textAlign: 'center' }}>
      © {new Date().getFullYear()} Sandra Armstrong · Calgary, AB
    </footer>
  )
}
