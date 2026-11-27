"use client";

import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/browser";

export function LogoutButton({ className = "" }: { className?: string }) {
  const router = useRouter();
  async function deconnecter() {
    await createClient().auth.signOut();
    router.push("/");
    router.refresh();
  }
  return <button type="button" onClick={deconnecter} className={className}>Déconnexion</button>;
}
