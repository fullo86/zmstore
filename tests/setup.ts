// Environment used by unit tests. Runs before any test module (and therefore
// before `@/lib/env` is imported). Vitest already sets NODE_ENV=test.
process.env.AUTH_SECRET =
  process.env.AUTH_SECRET ?? "test-auth-secret-at-least-32-characters-long";
process.env.AUTH_URL = "http://localhost:3000";
process.env.NEXT_PUBLIC_APP_URL = "http://localhost:3000";

// A sandbox-shaped key so Midtrans helpers treat the integration as configured.
process.env.MIDTRANS_SERVER_KEY = "SB-Mid-server-UNIT-TEST-KEY";
process.env.MIDTRANS_CLIENT_KEY = "SB-Mid-client-UNIT-TEST-KEY";
process.env.MIDTRANS_IS_PRODUCTION = "false";
