// Build-only check. No request-time cost, secrets, customer rows or remote error text.
const { Client } = require("pg");
const tables = ["customer","account","session","verification","TwoFactor","CustomerAddress",
  "product","colour","scent","customerorder","orderitem","orderitemcolour"];
async function verify(client) {
  const { rows } = await client.query(`
    SELECT c.relname AS name,
      current_user='marydi_runtime' AND NOT (r.rolsuper OR r.rolbypassrls OR r.rolcreatedb
        OR r.rolcreaterole OR c.relowner=r.oid) AS restricted,
      EXISTS (SELECT FROM pg_policy WHERE polrelid=c.oid AND polname='marydi_server'
        AND polroles=ARRAY[r.oid] AND polcmd='*') AS policy,
      has_table_privilege(c.oid,'SELECT') AS readable,
      has_table_privilege(c.oid,'INSERT') AS insertable,
      has_table_privilege(c.oid,'UPDATE') AS updatable,
      has_table_privilege(c.oid,'DELETE') AS deletable,
      has_table_privilege('anon',c.oid,'SELECT,INSERT,UPDATE,DELETE') OR
      has_table_privilege('authenticated',c.oid,'SELECT,INSERT,UPDATE,DELETE') AS exposed,
      c.relrowsecurity AS rls
    FROM pg_class c JOIN pg_roles r ON r.rolname=current_user
    WHERE c.relnamespace='public'::regnamespace AND c.relkind='r' AND c.relname=ANY($1::text[])
  `, [tables]);
  const ok = rows.length === tables.length && rows.every(t =>
    t.restricted && t.policy && t.readable && !t.exposed &&
    t.insertable === !["colour","scent"].includes(t.name) &&
    t.updatable === !["colour","scent","orderitem","orderitemcolour"].includes(t.name) &&
    t.deletable === ["account","session","verification","TwoFactor","CustomerAddress"].includes(t.name));
  if (!ok) throw new Error("Unexpected role or grants");
  await client.query('SELECT "twoFactorEnabled" FROM public.customer LIMIT 0');
  await client.query('SELECT "failedVerificationCount", "lockedUntil", verified FROM public."TwoFactor" LIMIT 0');
  return rows.filter(t => t.rls).length;
}
async function main() {
  if (process.env.VERCEL_ENV !== "production" && !process.argv.includes("--verify")) return;
  if (!process.env.DATABASE_URL) throw new Error("Missing configuration");
  const client = new Client({connectionString: process.env.DATABASE_URL, connectionTimeoutMillis: 10000, query_timeout: 10000});
  client.on("error", () => { process.exitCode = 1; });
  try {
    await client.connect();
    await client.query("BEGIN READ ONLY");
    const protectedCount = await verify(client);
    await client.query("ROLLBACK");
    console.log("MaRyDi runtime role verified. RLS enabled on %d of 12 tables.", protectedCount);
  } finally { await client.end(); }
}
if (require.main === module) main().catch(() => {
  console.error("MaRyDi database verification failed. Check production DATABASE_URL, role grants and schema before deploying.");
  process.exitCode = 1;
});
module.exports = { verify };
