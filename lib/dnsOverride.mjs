// Local-dev workaround: some ISP resolvers refuse Neon hostnames ("Query refused").
// When DNS_SERVERS is set (e.g. "1.1.1.1,8.8.8.8"), resolve hostnames through those servers
// instead, falling back to the system resolver. Not used unless DNS_SERVERS is set.
import dns from "node:dns";

export function applyDnsOverride(list = process.env.DNS_SERVERS) {
  if (!list || globalThis.__bhDnsOverride) return;
  const resolver = new dns.Resolver();
  resolver.setServers(list.split(",").map((s) => s.trim()).filter(Boolean));
  const system = dns.lookup;
  dns.lookup = (host, opts, cb) => {
    if (typeof opts === "function") { cb = opts; opts = {}; }
    if (typeof opts === "number") opts = { family: opts };
    resolver.resolve4(host, (err, addrs) => {
      if (err || !addrs?.length) return system(host, opts, cb);
      if (opts?.all) cb(null, addrs.map((address) => ({ address, family: 4 })));
      else cb(null, addrs[0], 4);
    });
  };
  globalThis.__bhDnsOverride = true;
}
