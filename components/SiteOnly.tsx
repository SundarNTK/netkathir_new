"use client";

import { usePathname } from "next/navigation";
import { ADMIN_PANEL } from "@/lib/adminPath";

/** Renders the public-site chrome (intro, 3D background, nav, footer, effects) everywhere except the staff panel. */
export default function SiteOnly({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  if (path?.startsWith(ADMIN_PANEL)) return null;
  return <>{children}</>;
}
