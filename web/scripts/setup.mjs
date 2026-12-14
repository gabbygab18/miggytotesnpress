// Setup of a new Supabase project.
//   node --env-file=.env.local scripts/setup.mjs schema   apply supabase/migrations/*.sql   (needs SUPABASE_DB_URL)
//   node --env-file=.env.local scripts/setup.mjs admin    create the admin login (ADMIN_EMAIL, ADMIN_PASSWORD)
// Each step is safe to run again.
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { createClient } from '@supabase/supabase-js';

const env = (k) => process.env[k] || (console.error(`Missing ${k} in .env.local`), process.exit(1));
const supabase = () => createClient(env('NEXT_PUBLIC_SUPABASE_URL'), env('SUPABASE_SERVICE_ROLE_KEY'), { auth: { persistSession: false } });

async function schema() {
    const { default: pg } = await import('pg');
    const client = new pg.Client({ connectionString: env('SUPABASE_DB_URL'), ssl: { rejectUnauthorized: false } });
    await client.connect();
    const { rows } = await client.query("select to_regclass('public.orders') is not null as done");
    if (rows[0].done) console.log('Schema already there; skipped.');
    else
        for (const f of readdirSync('supabase/migrations').sort()) {
            await client.query(readFileSync(path.join('supabase/migrations', f), 'utf8'));
            console.log(`Applied ${f}`);
        }
    await client.end();
}

async function admin() {
    const db = supabase();
    const email = env('ADMIN_EMAIL').trim().toLowerCase();
    const { error } = await db.auth.admin.createUser({ email, password: env('ADMIN_PASSWORD'), email_confirm: true });
    if (error && !/already/i.test(error.message)) throw new Error(error.message);
    await db.from('admins').upsert({ email });
    console.log(`Admin ready: ${email}`);
}

const steps = { schema, admin };
const step = steps[process.argv[2]];
if (!step) {
    console.log('Usage: node --env-file=.env.local scripts/setup.mjs schema|admin');
    process.exit(1);
}
await step();
