import { NextRequest, NextResponse } from "next/server";
import { subscribeNewsletter } from "@/actions/forms";

export async function POST(req: NextRequest) {
  const formData = await req.formData();
  const result = await subscribeNewsletter(formData);
  // Footer formu klasik POST yaptığı için ana sayfaya geri dön
  const url = new URL("/", req.url);
  url.searchParams.set("bulten", result.ok ? "ok" : "hata");
  return NextResponse.redirect(url, 303);
}
