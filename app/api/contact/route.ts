import type { NextRequest } from "next/server";
import { handleSubmission } from "@/lib/submit";

export const POST = (req: NextRequest) => handleSubmission("contact", req);
