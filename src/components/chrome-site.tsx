"use client";

import { usePathname } from "next/navigation";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { AssistantWidget } from "@/components/assistant-widget";

export function ChromeSite({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const estAdmin = pathname === "/admin" || pathname.startsWith("/admin/");

  if (estAdmin) return <>{children}</>;

  return (
    <>
      <SiteHeader />
      <main className="flex-1">{children}</main>
      <SiteFooter />
      <AssistantWidget />
    </>
  );
}
