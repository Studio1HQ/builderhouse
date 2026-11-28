// Runs once when the Next.js server starts.
export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs" && process.env.DNS_SERVERS) {
    const { applyDnsOverride } = await import("./lib/dnsOverride.mjs");
    applyDnsOverride();
  }
}
