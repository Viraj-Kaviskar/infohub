"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";

export default function DashboardIndex() {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === "authenticated") {
      if (session.user?.role === "TEACHER") router.replace("/dashboard/teacher");
      else router.replace("/dashboard/student");
    }
  }, [status, session, router]);

  return null;
}


