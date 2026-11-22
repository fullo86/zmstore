import "server-only";

import { headers } from "next/headers";
import { ActivityLog } from "@/models";
import type { AuthUser } from "@/lib/auth";

export async function logActivity(input: {
  user: AuthUser | null;
  action: string;
  subjectType?: string | null;
  subjectId?: string | number | null;
  description?: string | null;
  properties?: Record<string, unknown> | null;
}) {
  try {
    let ip: string | null = null;
    let userAgent: string | null = null;
    try {
      const store = await headers();
      ip = store.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null;
      userAgent = store.get("user-agent");
    } catch {
      // headers() tidak tersedia di konteks tertentu (mis. script) — abaikan.
    }

    await ActivityLog.create({
      user_id: input.user?.id ?? null,
      action: input.action,
      subject_type: input.subjectType ?? null,
      subject_id: input.subjectId == null ? null : String(input.subjectId),
      description: input.description ?? null,
      ip,
      user_agent: userAgent ? userAgent.slice(0, 255) : null,
      properties: input.properties ?? null,
    });
  } catch {
    // Logging aktivitas tidak boleh menggagalkan operasi utama.
  }
}
