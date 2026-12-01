import { redirect } from "next/navigation";
import { ADMIN_PANEL } from "@/lib/adminPath";

export default function AdminHome() {
  redirect(`${ADMIN_PANEL}/blogs`);
}
