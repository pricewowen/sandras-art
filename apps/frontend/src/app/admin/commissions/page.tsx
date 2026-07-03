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
        return <p className="p-6">Loading...</p>;
    }

    return (
        <div className="p-6">
            <h1 className="text-2xl font-semibold mb-6">
                Commission Requests
            </h1>

            {error && <p className="text-red-600 mb-4">{error}</p>}

            <div className="space-y-4">
                {commissions.map((c) => (
                    <Link
                        key={c.id}
                        href={`/admin/commissions/${c.id}`}
                        className="flex justify-between items-center p-4 border rounded hover:bg-gray-50 transition"
                    >
                        <div>
                            <p className="font-medium">
                                {c.firstName} {c.lastName}
                            </p>
                            <p className="text-sm text-gray-600">{c.email}</p>
                        </div>

                        <span className="px-3 py-1 text-sm rounded-full bg-yellow-100 text-yellow-800">
                            {c.status ?? "Pending"}
                        </span>
                    </Link>
                ))}

                {commissions.length === 0 && !error && (
                    <p className="text-gray-600">No commission requests found.</p>
                )}
            </div>
        </div>
    );
}
