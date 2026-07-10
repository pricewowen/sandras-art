"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { getCommissions } from "@/lib/api";
import { clearJwtToken, getJwtToken } from "@/lib/auth";
import type { Commission } from "@/types";

export default function AdminCommissionsPage() {
    const router = useRouter();
    const [commissions, setCommissions] = useState<Commission[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const token = getJwtToken();
        if (!token) return;

        async function fetchCommissions() {
            try {
                const response = await getCommissions(token!);
                setCommissions(response.data ?? []);
            } catch (err) {
                if (err instanceof Error && err.message === "Unauthorized") {
                    clearJwtToken();
                    router.replace("/sign-in");
                    return;
                }
                setError("Unable to load commission requests.");
                setCommissions([]);
            } finally {
                setLoading(false);
            }
        }

        fetchCommissions();
    }, [router]);

    if (loading) {
        return <p className="admin-empty">Loading...</p>;
    }

    return (
        <div>
            <h1 className="admin-page-title">
                Commission Requests
            </h1>

            {error && <p className="admin-error">{error}</p>}

            <div className="admin-portfolio-list">
                {commissions.map((c) => (
                    <Link
                        key={c.id}
                        href={`/admin/commissions/${c.id}`}
                        className="admin-commission-row"
                    >
                        <div>
                            <p className="admin-portfolio-row__title">
                                {c.firstName} {c.lastName}
                            </p>
                            <p className="admin-portfolio-row__detail">{c.email}</p>
                        </div>

                        <span className="admin-status-badge admin-status-badge--available">
                            {c.status ?? "Pending"}
                        </span>
                    </Link>
                ))}

                {commissions.length === 0 && !error && (
                    <p className="admin-empty">No commission requests found.</p>
                )}
            </div>
        </div>
    );
}
