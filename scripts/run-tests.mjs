// DebateVerse — API Test Suite
// Run with: node scripts/run-tests.mjs

const BASE = "http://localhost:3000";
const API  = `${BASE}/api/debate`;

let passed = 0;
let failed = 0;

async function check(label, fn, expectedStatus) {
  try {
    const { status, body } = await fn();
    const ok = status === expectedStatus;
    if (ok) passed++; else failed++;
    const mark  = ok ? "PASS" : "FAIL";
    const arrow = ok ? "\x1b[32m" : "\x1b[31m";
    const reset = "\x1b[0m";
    console.log(`  ${arrow}[${mark}]${reset} ${label.padEnd(35)} HTTP ${status} (expected ${expectedStatus})`);
    if (body?.error?.code) {
      console.log(`         \x1b[90merror.code: ${body.error.code}\x1b[0m`);
    }
  } catch (err) {
    failed++;
    console.log(`  \x1b[31m[FAIL]\x1b[0m ${label.padEnd(35)} ERROR: ${err.message}`);
  }
}

async function post(body) {
  const res = await fetch(API, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body,
    signal: AbortSignal.timeout(10_000),
  });
  const json = await res.json().catch(() => null);
  return { status: res.status, body: json };
}

async function get(path) {
  const res = await fetch(`${BASE}${path}`, { signal: AbortSignal.timeout(10_000) });
  return { status: res.status, body: null };
}

async function method(m) {
  const res = await fetch(API, { method: m, signal: AbortSignal.timeout(10_000) });
  return { status: res.status, body: null };
}

console.log("\n  \x1b[1mDebateVerse — Full System Check\x1b[0m");
console.log("  " + "─".repeat(50));

// ── API validation (400 cases) ──────────────────────────────
console.log("\n  \x1b[33mValidation\x1b[0m");
await check("Missing topic field",      () => post("{}"),                          400);
await check("Empty topic string",       () => post('{"topic":"   "}'),             400);
await check("Topic too long (201 chars)",() => post(`{"topic":"${"A".repeat(201)}"}`), 400);
await check("Invalid JSON body",        () => post("not-json"),                    400);
await check("topic is a number",        () => post('{"topic":42}'),                400);
await check("topic is null",            () => post('{"topic":null}'),              400);
await check("topic is boolean",         () => post('{"topic":true}'),              400);

// ── Method constraints ─────────────────────────────────────
console.log("\n  \x1b[33mHTTP Methods\x1b[0m");
await check("GET not allowed",  () => method("GET"),  405);
await check("PUT not allowed",  () => method("PUT"),  405);
await check("DELETE not allowed", () => method("DELETE"), 405);

// ── Page routes ────────────────────────────────────────────
console.log("\n  \x1b[33mPage Routes\x1b[0m");
await check("Home page (/)",        () => get("/"),           200);
await check("About page (/about)",  () => get("/about"),      200);
await check("Arena page (/arena)",  () => get("/arena"),      200);
await check("Privacy (/privacy)",   () => get("/privacy"),    200);
await check("Terms (/terms)",       () => get("/terms"),      200);
await check("404 route",            () => get("/doesnotexist"), 404);

// ── Result ─────────────────────────────────────────────────
console.log("\n  " + "─".repeat(50));
const color = failed === 0 ? "\x1b[32m" : "\x1b[31m";
console.log(`  ${color}${passed} passed  |  ${failed} failed  |  ${passed + failed} total\x1b[0m\n`);

process.exit(failed > 0 ? 1 : 0);
