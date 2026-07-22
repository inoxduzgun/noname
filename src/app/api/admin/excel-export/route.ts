import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { buildExportWorkbook } from "@/lib/excel";

export async function GET() {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") {
    return NextResponse.json({ error: "Yetkisiz" }, { status: 403 });
  }

  const buffer = await buildExportWorkbook();
  const date = new Date().toISOString().slice(0, 10);
  return new NextResponse(buffer as unknown as BodyInit, {
    headers: {
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="urunler-${date}.xlsx"`,
    },
  });
}
