import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

if (!url || !key) {
  throw new Error(
    "Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY in frontend/.env.local",
  );
}

// Only the project URL and the publishable key live in the browser.
export const supabase = createClient(url, key);

export const PROFILE_AVATAR_BUCKET = "profile-avatars";

export function profileAvatarUrl(path: string) {
  if (!path) return null;
  return supabase.storage.from(PROFILE_AVATAR_BUCKET).getPublicUrl(path).data
    .publicUrl;
}