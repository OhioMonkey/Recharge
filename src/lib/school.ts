import type { SupabaseClient } from "@supabase/supabase-js";

/** Attach the member's school so the row-level insert policy can accept it. */
export function withSchoolId<T extends object>(record: T, schoolId: string): T & { school_id: string } {
  const id = schoolId.trim();
  if (!id) throw new Error("This account is not a member of a school.");
  return { ...record, school_id: id };
}

export async function memberSchoolId(supabase: SupabaseClient): Promise<string> {
  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError) throw new Error(userError.message);
  const userId = userData.user?.id;
  if (!userId) throw new Error("Sign in with a school account before saving.");

  const { data, error } = await supabase
    .from("school_members")
    .select("school_id")
    .eq("user_id", userId)
    .limit(1)
    .maybeSingle();

  if (error) throw new Error(error.message);
  const schoolId = typeof data?.school_id === "string" ? data.school_id : "";
  if (!schoolId) throw new Error("This account is not a member of a school.");
  return schoolId;
}
