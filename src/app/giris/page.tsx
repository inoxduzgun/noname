import type { Metadata } from "next";
import AuthForms from "@/components/auth/AuthForms";

export const metadata: Metadata = { title: "Üye Girişi" };

export default function LoginPage() {
  return <AuthForms mode="login" />;
}
