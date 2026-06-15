// 'use client'
// import { useState } from 'react'
// import Link from 'next/link'

// const CATS = ['All', 'Wall Art', 'Tables', 'Commissions']

// const WORKS = [
//   { name: 'Forest at Dusk',        cat: 'Wall Art',    type: 'Wall Art',    size: '8ft × 4ft' },
//   { name: 'River Table No. 3',     cat: 'Tables',      type: 'Table',       size: 'Custom' },
//   { name: 'Mosaic Panel II',       cat: 'Commissions', type: 'Commission',  size: '4ft × 4ft' },
//   { name: 'Mountain Study',        cat: 'Wall Art',    type: 'Wall Art',    size: '6ft × 3ft' },
//   { name: 'Coffee Table I',        cat: 'Tables',      type: 'Table',       size: 'Custom' },
//   { name: 'Commissioned Triptych', cat: 'Commissions', type: 'Commission',  size: '3 × 2ft' },
// ]

// const Card = ({ name, type, size }: { name: string; type: string; size: string }) => (
//   <div style={{ cursor: 'pointer' }}>
//     <div style={{
//       aspectRatio: '1', background: '#e0dbd4', marginBottom: '10px',
//       display: 'flex', alignItems: 'center', justifyContent: 'center',
//     }} />
//     <p style={{ fontSize: '13px', marginBottom: '3px' }}>Name: {name}</p>
//     <p style={{ fontSize: '12px', color: 'var(--muted)' }}>Type: {type}</p>
//     <p style={{ fontSize: '12px', color: 'var(--muted)' }}>Size: {size}</p>
//   </div>
// )

// export default function PortfolioPage() {
//   const [active, setActive] = useState('All')
//   const filtered = active === 'All' ? WORKS : WORKS.filter(w => w.cat === active)

//   return (
//     <div style={{ padding: '48px 32px' }}>
//       <h1 style={{ fontSize: '36px', fontWeight: 400, marginBottom: '32px' }}>Portfolio</h1>

//       <div style={{ display: 'flex', gap: '10px', marginBottom: '36px' }}>
//         {CATS.map(cat => (
//           <button key={cat} onClick={() => setActive(cat)} style={{
//             padding: '7px 18px', fontSize: '13px', cursor: 'pointer',
//             background: active === cat ? 'var(--bark)' : 'transparent',
//             color: active === cat ? '#fff' : 'var(--bark)',
//             border: `1px solid ${active === cat ? 'var(--bark)' : 'var(--fog)'}`,
//           }}>
//             {cat}
//           </button>
//         ))}
//       </div>

//       <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '28px', marginBottom: '56px' }}>
//         {filtered.map(w => <Card key={w.name} {...w} />)}
//       </div>

//       <div style={{ textAlign: 'center' }}>
//         <Link href="/commission" style={{
//           display: 'inline-block', padding: '12px 36px', fontSize: '14px',
//           border: '1px solid var(--fog)', color: 'var(--bark)',
//         }}>
//           Request a Commission
//         </Link>
//       </div>
//     </div>
//   )
// }

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getArtworks } from "@/lib/api";

const CATS = ["All", "Wall Art", "Tables", "Commissions"];

const Card = ({
  title,
  category,
  dimensions,
}: {
  title: string;
  category: string;
  dimensions: string;
}) => (
  <div style={{ cursor: "pointer" }}>
    <div
      style={{
        aspectRatio: "1",
        background: "#e0dbd4",
        marginBottom: "10px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    />
    <p style={{ fontSize: "13px", marginBottom: "3px" }}>Name: {title}</p>
    <p style={{ fontSize: "12px", color: "var(--muted)" }}>Type: {category}</p>
    <p style={{ fontSize: "12px", color: "var(--muted)" }}>
      Size: {dimensions ?? "N/A"}
    </p>
  </div>
);

export default function PortfolioPage() {
  const [active, setActive] = useState("All");
  const [page, setPage] = useState(0);
  const [artworks, setArtworks] = useState<any[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    setError("");

    getArtworks(active, page)
      .then((data) => {
        setArtworks(data.data); // backend returns { data: [...] }
        setTotalPages(data.totalPages);
        setLoading(false);
      })
      .catch(() => {
        setError("Failed to load artworks");
        setLoading(false);
      });
  }, [active, page]);

  if (loading)
    return <p style={{ padding: "48px 32px" }}>Loading artworks...</p>;
  if (error)
    return <p style={{ padding: "48px 32px", color: "red" }}>{error}</p>;

  return (
    <div style={{ padding: "48px 32px" }}>
      <h1 style={{ fontSize: "36px", fontWeight: 400, marginBottom: "32px" }}>
        Portfolio
      </h1>

      {/* Category Filter */}
      <div style={{ display: "flex", gap: "10px", marginBottom: "36px" }}>
        {CATS.map((cat) => (
          <button
            key={cat}
            onClick={() => {
              setActive(cat);
              setPage(0);
            }}
            style={{
              padding: "7px 18px",
              fontSize: "13px",
              cursor: "pointer",
              background: active === cat ? "var(--bark)" : "transparent",
              color: active === cat ? "#fff" : "var(--bark)",
              border: `1px solid ${
                active === cat ? "var(--bark)" : "var(--fog)"
              }`,
            }}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Artwork Grid */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3,1fr)",
          gap: "28px",
          marginBottom: "56px",
        }}
      >
        {artworks.map((art) => (
          <Card
            key={art.id}
            title={art.title}
            category={art.category}
            dimensions={art.dimensions}
          />
        ))}
      </div>

      {/* Pagination */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginBottom: "40px",
        }}
      >
        <button
          disabled={page === 0}
          onClick={() => setPage(page - 1)}
          style={{
            padding: "8px 20px",
            border: "1px solid var(--fog)",
            opacity: page === 0 ? 0.5 : 1,
            cursor: page === 0 ? "not-allowed" : "pointer",
          }}
        >
          Previous
        </button>

        <button
          disabled={page + 1 >= totalPages}
          onClick={() => setPage(page + 1)}
          style={{
            padding: "8px 20px",
            border: "1px solid var(--fog)",
            opacity: page + 1 >= totalPages ? 0.5 : 1,
            cursor: page + 1 >= totalPages ? "not-allowed" : "pointer",
          }}
        >
          Next
        </button>
      </div>

      {/* Request a Commission */}
      <div style={{ textAlign: "center" }}>
        <Link
          href="/commission"
          style={{
            display: "inline-block",
            padding: "12px 36px",
            fontSize: "14px",
            border: "1px solid var(--fog)",
            color: "var(--bark)",
          }}
        >
          Request a Commission
        </Link>
      </div>
    </div>
  );
}

