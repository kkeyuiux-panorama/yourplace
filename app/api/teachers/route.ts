import { NextResponse, type NextRequest } from "next/server";
import { directoryQuery, queryTeachers, toPublicTeacher } from "@/lib/directory";
import { getTeachers } from "@/lib/content";

export async function GET(req: NextRequest) {
  const parsed = directoryQuery.safeParse({ ...Object.fromEntries(req.nextUrl.searchParams), instrument: req.nextUrl.searchParams.getAll("instrument") });
  if (!parsed.success)
    return NextResponse.json(
      { error: "Invalid query", details: parsed.error.issues.map((i) => ({ field: String(i.path[0]), message: i.message })) },
      { status: 400 },
    );
  const { teachers, ...page } = queryTeachers(await getTeachers(), parsed.data);
  return NextResponse.json(
    { ...page, results: teachers.map(toPublicTeacher), ...(page.total === 0 && { message: "No teachers match these filters." }) },
    { headers: { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600" } },
  );
}
