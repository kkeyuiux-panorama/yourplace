import { NextResponse } from "next/server";
import { toPublicTeacher } from "@/lib/directory";
import { getTeachers } from "@/lib/content";

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const teacher = (await getTeachers()).find((t) => t.slug === slug);
  if (!teacher) return NextResponse.json({ error: "Teacher not found" }, { status: 404 });
  return NextResponse.json(toPublicTeacher(teacher), { headers: { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600" } });
}
