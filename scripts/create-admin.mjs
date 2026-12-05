#!/usr/bin/env node
/**
 * Creates (or promotes) the portfolio administrator.
 *
 *   npm run admin:create
 *   npm run admin:create -- you@example.com
 *
 * Reads NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SECRET_KEY (or the legacy
 * SUPABASE_SERVICE_ROLE_KEY) from .env.local. The secret key is used only
 * here, on your machine; the web app never needs it.
 */
import { createClient } from "@supabase/supabase-js";
import { stdin as input, stdout as output } from "node:process";
import { createInterface } from "node:readline/promises";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const secret = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !secret) {
  console.error("Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SECRET_KEY in .env.local first.");
  process.exit(1);
}

const rl = createInterface({ input, output });
const email = (process.argv[2] || (await rl.question("Admin email: "))).trim().toLowerCase();
if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
  console.error("That does not look like an email address.");
  process.exit(1);
}

const supabase = createClient(url, secret, { auth: { persistSession: false, autoRefreshToken: false } });

async function findUser(address) {
  for (let page = 1; page <= 20; page += 1) {
    const { data, error } = await supabase.auth.admin.listUsers({ page, perPage: 200 });
    if (error) throw error;
    const match = data.users.find((u) => u.email?.toLowerCase() === address);
    if (match) return match;
    if (data.users.length < 200) return null;
  }
  return null;
}

let user = await findUser(email);

if (user) {
  console.log(`Found existing user ${email}.`);
} else {
  const password = await rl.question("Choose a password (at least 12 characters): ");
  if (password.length < 12) {
    console.error("Use at least 12 characters.");
    process.exit(1);
  }
  const { data, error } = await supabase.auth.admin.createUser({ email, password, email_confirm: true });
  if (error) {
    console.error(`Could not create the user: ${error.message}`);
    process.exit(1);
  }
  user = data.user;
  console.log(`Created user ${email}.`);
}
rl.close();

const { error: adminError } = await supabase.from("admins").upsert({ user_id: user.id }, { onConflict: "user_id" });
if (adminError) {
  console.error(`Could not grant admin rights: ${adminError.message}`);
  console.error("Have the migrations in supabase/migrations been applied?");
  process.exit(1);
}

console.log(`${email} is now an administrator. Sign in at /admin/login.`);
