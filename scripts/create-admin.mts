// Usage: node --env-file=.env.local scripts/create-admin.mts <email> <password> [--demo]
// Admin is granted by app_metadata.role (not a table). Sign-ups are off, so this is the only way in.
import { createClient } from "@supabase/supabase-js";

const [email, password, flag] = process.argv.slice(2);
if (!email || !password) {
  console.error("Usage: create-admin.mts <email> <password> [--demo]");
  process.exit(1);
}

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const secretKey = process.env.SUPABASE_SECRET_KEY;
if (!url || !secretKey) {
  console.error("NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SECRET_KEY must be set (use --env-file=.env.local).");
  process.exit(1);
}

const admin = createClient(url, secretKey, { auth: { autoRefreshToken: false, persistSession: false } });
const { data, error } = await admin.auth.admin.createUser({
  email,
  password,
  email_confirm: true,
  app_metadata: { role: "admin", demo: flag === "--demo" },
});

if (error) {
  if (error.code === "email_exists") {
    console.log(`Admin ${email} sudah ada.`);
    process.exit(0);
  }
  console.error(error.message);
  process.exit(1);
}
console.log(`Admin ${email} dibuat (${data.user.id}).`);
