async function check() {
  const url = process.env.DATABASE_URL;
  if (!url || !/^postgres(ql)?:\/\//.test(url)) {
    console.log("Production DATABASE_URL unavailable. No connection attempted.");
    return;
  }
  const { Client } = require(require.resolve("pg", { paths: [process.cwd()] }));
  const db = new Client({ connectionString: url, connectionTimeoutMillis: 8000, query_timeout: 10000 });
  db.on("error", () => {});
  try {
    await db.connect();
    await db.query("BEGIN READ ONLY");
    const { rows } = await db.query(`
      SELECT current_user = 'postgres' AS is_postgres,
        r.rolsuper OR r.rolbypassrls AS bypasses_rls,
        count(*)::int AS shop_tables,
        count(*) FILTER (WHERE c.relowner=r.oid AND NOT c.relforcerowsecurity)::int AS owned_unforced_tables
      FROM pg_roles r CROSS JOIN pg_class c
      WHERE r.rolname = current_user AND c.relnamespace='public'::regnamespace
        AND c.relkind IN ('r','p') AND lower(c.relname) IN
        ('customer','customeraddress','account','session','verification','customerorder','orderitem','orderitemcolour','product','colour','scent')
      GROUP BY r.rolsuper, r.rolbypassrls, r.oid`);
    await db.query("ROLLBACK");
    console.log(JSON.stringify(rows[0] || "No matching shop tables"));
  } finally { await db.end(); }
}
check().catch(() => { console.log("Role check unavailable. No settings changed."); process.exitCode = 1; });
