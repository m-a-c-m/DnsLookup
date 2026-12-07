import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { clientIp, createRateLimiter } from "@/lib/rateLimit";
import { isBlockedHostname } from "@/lib/ssrfGuard";
import { normalizeDnsName, parseTxtValue } from "@/lib/dnsRecords";

const MAX_REQUESTS = 10;
const WINDOW_MS = 60_000;
const DOH = "https://cloudflare-dns.com/dns-query";
const RECORD_TYPES = ["A", "AAAA", "MX", "TXT", "NS", "CNAME", "SOA"] as const;
const TYPE_CODES: Record<string, number> = { A: 1, AAAA: 28, NS: 2, CNAME: 5, SOA: 6, MX: 15, TXT: 16 };

const checkRateLimit = createRateLimiter(MAX_REQUESTS, WINDOW_MS);

const schema = z.object({ domain: z.string().max(2048) });

interface DohAnswer {
  name: string;
  type: number;
  TTL: number;
  data: string;
}

interface DohResponse {
  Status?: number;
  Answer?: DohAnswer[];
}

interface DohLookup {
  records: { name: string; type: string; value: string; ttl: number }[];
  nxdomain: boolean;
}

async function queryType(domain: string, type: (typeof RECORD_TYPES)[number]): Promise<DohLookup> {
  const res = await fetch(`${DOH}?name=${encodeURIComponent(domain)}&type=${type}`, {
    headers: { Accept: "application/dns-json" },
    signal: AbortSignal.timeout(8_000),
  });
  const data = (await res.json()) as DohResponse;
  if (data.Status !== 0 && data.Status !== 3) throw new Error(`DoH status ${data.Status}`);
  return {
    nxdomain: data.Status === 3,
    records: (data.Answer ?? [])
      .filter((r) => r.type === TYPE_CODES[type])
      .map((r) => ({
        name: r.name,
        type,
        value: type === "TXT" ? parseTxtValue(r.data) : r.data,
        ttl: r.TTL,
      })),
  };
}

export async function GET(req: NextRequest) {
  if (!checkRateLimit(clientIp(req.headers))) {
    return NextResponse.json({ error: "Too many requests, try again in a minute." }, { status: 429 });
  }

  const parsed = schema.safeParse({ domain: req.nextUrl.searchParams.get("domain") ?? "" });
  const domain = parsed.success ? normalizeDnsName(parsed.data.domain) : null;
  if (!domain || isBlockedHostname(domain)) {
    return NextResponse.json({ error: "Enter a valid public domain name." }, { status: 400 });
  }

  const settled = await Promise.allSettled(RECORD_TYPES.map((t) => queryType(domain, t)));
  const lookups = settled.map((r) => (r.status === "fulfilled" ? r.value : null));

  const records: Record<string, DohLookup["records"]> = {};
  lookups.forEach((l, i) => {
    if (l && l.records.length > 0) records[RECORD_TYPES[i]] = l.records;
  });

  if (lookups.some((l) => l?.nxdomain)) return NextResponse.json({ domain, records, nxdomain: true });
  if (lookups.every((l) => l === null)) {
    return NextResponse.json({ domain, records, error: "DNS lookup failed. Try again later." });
  }
  const failed = RECORD_TYPES.filter((_, i) => lookups[i] === null);
  return NextResponse.json({ domain, records, failed });
}
