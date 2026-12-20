
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Loader2, Waves } from "lucide-react";

const supabase = createClient();

export default function InvitationConfirmPage() {
  const router = useRouter();
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function verifyInvitation() {
      try {
        // Allow Supabase to process the access tokens in the URL.
        const {
          data: { session },
          error: sessionError,
        } = await supabase.auth.getSession();

        if (sessionError || !session) {
          if (active) {
            setError(
              "Your invitation link is invalid or has expired. Please request a new invitation."
            );
          }
          return;
        }

        const {
          data: { user },
          error: userError,
        } = await supabase.auth.getUser();

        if (userError || !user) {
          if (active) {
            setError(
              "We could not verify your invitation. Please request a new one."
            );
          }
          return;
        }

        if (active) {
          router.replace("/admin/setup-password");
        }
      } catch {
        if (active) {
          setError("Unable to verify your invitation. Please try again.");
        }
      }
    }

    verifyInvitation();

    return () => {
      active = false;
    };
  }, [router]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f4f7fb] px-5 py-10">
      <div className="w-full max-w-md rounded-3xl border border-white bg-white p-8 text-center shadow-[0_25px_80px_rgba(15,35,65,0.10)]">
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#082b49]">
          <Waves className="h-7 w-7 text-cyan-300" />
        </div>

        <h1 className="text-2xl font-semibold text-[#102d46]">
          Verifying your invitation
        </h1>

        {!error ? (
          <>
            <Loader2 className="mx-auto mt-6 h-7 w-7 animate-spin text-[#1683b7]" />
            <p className="mt-4 text-sm text-slate-500">
              Please wait while we verify your account.
            </p>
          </>
        ) : (
          <p
            role="alert"
            className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-6 text-red-700"
          >
            {error}
          </p>
        )}
      </div>
    </main>
  );
}
