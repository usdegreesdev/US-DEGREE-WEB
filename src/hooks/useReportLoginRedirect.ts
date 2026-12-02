"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

import type { AuthUser } from "@/context/AuthContext";
import { consumeReportLoginIntent } from "@/lib/reportLoginIntent";

// After a signed-out user opened a "View in dashboard" email link and was sent
// to login, return them to that exact /profile?report=… URL once authenticated.
export function useReportLoginRedirect(user: AuthUser | null) {
  const router = useRouter();

  useEffect(() => {
    if (!user || typeof window === "undefined") return;
    const url = consumeReportLoginIntent();
    if (!url) return;
    const here = window.location.pathname + window.location.search + window.location.hash;
    if (here !== url) router.push(url);
  }, [user, router]);
}
