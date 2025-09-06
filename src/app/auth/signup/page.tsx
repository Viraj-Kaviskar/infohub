"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { AuthForm } from "@/components/AuthForm";
import { Suspense } from "react";

function SignUpContent() {
  const router = useRouter();
  const params = useSearchParams();
  const roleParam = params.get("role");
  const initialRole = roleParam === "TEACHER" || roleParam === "STUDENT" ? roleParam : undefined;

  return (
    <div className="min-h-screen bg-blue-50">
      <AuthForm
        initialMode="signup"
        initialRole={initialRole}
        onClose={() => router.push("/")}
        onSuccess={() => router.push("/dashboard")}
      />
    </div>
  );
}

export default function SignUpPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-blue-50 flex items-center justify-center">Loading...</div>}>
      <SignUpContent />
    </Suspense>
  );
}


