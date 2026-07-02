//
// "use client";
//
// import { useEffect, useState } from "react";
// import { useRouter } from "next/navigation";
//
// interface Commission {
//     id: number;
//     first_name: string;
//     last_name: string;
//     email: string;
//     status: string;
// }
//
// export default function AdminCommissionsPage() {
//     const router = useRouter();
//     const [commissions, setCommissions] = useState<Commission[]>([]);
//     const [loading, setLoading] = useState(true);
//
//     function getToken(): string | null {
//         const cookie = document.cookie
//             .split("; ")
//             .find((row) => row.startsWith("jwt="));
//
//         if (!cookie) return null;
//         return cookie.split("=")[1];
//     }
//
//     useEffect(() => {
//         const token = getToken();
//
//         if (!token) {
//             router.push("/admin/login");
//             return;
//         }
//
//         async function fetchCommissions() {
//             try {
//                 const res = await fetch(
//                     "http://localhost:8082/api/v1/commissions",
//                     {
//                         headers: {
//                             Authorization: `Bearer ${token}`,
//                         },
//                     }
//                 );
//
//                 if (res.ok) {
//                     const body = await res.json();
//                     setCommissions(body.data ?? []);
//                 } else {
//                     setCommissions([]);
//                 }
//             } catch {
//                 setCommissions([]);
//             }
//
//             setLoading(false);
//         }
//
//         fetchCommissions();
//     }, [router]);
//
//     if (loading) {
//         return <p className="p-6">Loading...</p>;
//     }
//
//     return (
//         <div className="p-6">
//             <h1 className="text-2xl font-semibold mb-6">
//                 Commission Requests
//             </h1>
//
//             <div className="space-y-4">
//                 {commissions.map((c) => (
//                     <a
//                         key={c.id}
//                         href={`/admin/commissions/${c.id}`}
//                         className="flex justify-between items-center p-4 border rounded hover:bg-gray-50 transition"
//                     >
//                         <div>
//                             <p className="font-medium">
//                                 {c.first_name} {c.last_name}
//                             </p>
//                             <p className="text-sm text-gray-600">{c.email}</p>
//                         </div>
//
//                         <span className="px-3 py-1 text-sm rounded-full bg-yellow-100 text-yellow-800">
//               {c.status ?? "Pending"}
//             </span>
//                     </a>
//                 ))}
//
//                 {commissions.length === 0 && (
//                     <p className="text-gray-600">No commission requests found.</p>
//                 )}
//             </div>
//         </div>
//     );
// }
//
//

//Used Mock Data
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

interface Commission {
    id: number;
    first_name: string;
    last_name: string;
    email: string;
    status: string;
}

export default function AdminCommissionsPage() {
    const router = useRouter();
    const [commissions, setCommissions] = useState<Commission[]>([]);
    const [loading, setLoading] = useState(true);

    function getToken(): string | null {
        const cookie = document.cookie
            .split("; ")
            .find((row) => row.startsWith("jwt="));

        if (!cookie) return null;
        return cookie.split("=")[1];
    }

    useEffect(() => {
        const token = getToken();

        if (!token) {
            router.push("/admin/login");
            return;
        }

        async function fetchCommissions() {

            //  MOCK DATA FOR SPRINT 2 
            const mock = [
                {
                    id: 1,
                    first_name: "John",
                    last_name: "Doe",
                    email: "john@example.com",
                    status: "Pending",
                },
                {
                    id: 2,
                    first_name: "Sarah",
                    last_name: "Lee",
                    email: "sarah@example.com",
                    status: "Pending",
                },
            ];

            setCommissions(mock);
            setLoading(false);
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

            <div className="space-y-4">
                {commissions.map((c) => (
                    <a
                        key={c.id}
                        href={`/admin/commissions/${c.id}`}
                        className="flex justify-between items-center p-4 border rounded hover:bg-gray-50 transition"
                    >
                        <div>
                            <p className="font-medium">
                                {c.first_name} {c.last_name}
                            </p>
                            <p className="text-sm text-gray-600">{c.email}</p>
                        </div>

                        <span className="px-3 py-1 text-sm rounded-full bg-yellow-100 text-yellow-800">
                            {c.status ?? "Pending"}
                        </span>
                    </a>
                ))}

                {commissions.length === 0 && (
                    <p className="text-gray-600">No commission requests found.</p>
                )}
            </div>
        </div>
    );
}

