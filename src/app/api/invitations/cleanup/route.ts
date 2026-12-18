import { NextResponse } from "next/server";
import { purgeExpiredInvitations } from "@/lib/invitations-cleanup";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function POST() {
  const supabase = await createSupabaseServerClient();
  let userId: string | undefined;

  if (supabase) {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    userId = user?.id;
  }

  const deletedCount = await purgeExpiredInvitations(userId);
  return NextResponse.json({ deletedCount, ok: true });
}
