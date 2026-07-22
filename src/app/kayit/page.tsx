import type { Metadata } from "next";
import AuthForms from "@/components/auth/AuthForms";

export const metadata: Metadata = { title: "Yeni Üyelik" };

export default function RegisterPage() {
  return <AuthForms mode="register" />;
}
