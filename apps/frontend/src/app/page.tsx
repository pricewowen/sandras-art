import Link from "next/link";

export default function HomePage() {
  return (
    <div style={{ padding: "48px 32px", maxWidth: "960px" }}>
      <p
        style={{ fontSize: "13px", color: "var(--muted)", marginBottom: "8px" }}
      >
        Handcrafted Wood Mosaic Art · Calgary, AB
      </p>
      <h1 style={{ fontSize: "42px", fontWeight: 400, marginBottom: "16px" }}>
        Sandra Armstrong
      </h1>
      <p
        style={{
          fontSize: "15px",
          lineHeight: 1.7,
          color: "#444",
          maxWidth: "520px",
          marginBottom: "36px",
        }}
      >
        Bespoke wall panels, tabletops, and custom installations composed of
        natural wood cross-sections, hand-arranged into intricate patterns.
      </p>
      <div style={{ display: "flex", gap: "16px", alignItems: "center" }}>
        <Link
          href="/portfolio"
          style={{
            background: "var(--bark)",
            color: "#fff",
            padding: "11px 28px",
            fontSize: "13px",
            letterSpacing: ".06em",
          }}
        >
          View Portfolio
        </Link>
        <Link
          href="/commission"
          style={{
            color: "var(--bark)",
            fontSize: "13px",
            letterSpacing: ".06em",
            borderBottom: "1px solid var(--bark)",
            paddingBottom: "1px",
          }}
        >
          Request a Commission →
        </Link>
      </div>

      {/* Follow Us */}
      <div
        style={{
          marginTop: "64px",
          textAlign: "center",
          color: "var(--muted)",
          fontSize: "13px",
        }}
      >
        <p style={{ marginBottom: "10px" }}>Follow Us</p>
        <div style={{ display: "flex", justifyContent: "center", gap: "16px" }}>
          <a
            href="https://facebook.com"
            target="_blank"
            rel="noopener noreferrer"
            style={{ color: "var(--bark)", fontSize: "20px" }}
          >
            𝗳
          </a>
          <a
            href="https://instagram.com"
            target="_blank"
            rel="noopener noreferrer"
            style={{ color: "var(--bark)", fontSize: "20px" }}
          >
            ⊙
          </a>
        </div>
      </div>
    </div>
  );
}
