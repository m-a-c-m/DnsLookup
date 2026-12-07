"use client";

import { useState, type FormEvent } from "react";
import { FiSearch, FiAlertCircle } from "react-icons/fi";
import { normalizeDnsName } from "@/lib/dnsRecords";

const TYPES = ["A", "AAAA", "MX", "TXT", "NS", "CNAME", "SOA"] as const;
const MAX_SHOWN = 5;

interface DnsRecord {
  name: string;
  type: string;
  value: string;
  ttl: number;
}

interface DnsResponse {
  domain: string;
  records: Partial<Record<(typeof TYPES)[number], DnsRecord[]>>;
  nxdomain?: boolean;
  failed?: string[];
  error?: string;
}

export default function DnsLookup() {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<DnsResponse | null>(null);
  const [error, setError] = useState("");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const domain = normalizeDnsName(input);
    if (!domain || !domain.includes(".")) {
      setData(null);
      setError("Enter a valid domain, for example example.com.");
      return;
    }

    setLoading(true);
    setError("");
    setData(null);
    try {
      const res = await fetch(`/api/dns?domain=${encodeURIComponent(domain)}`, {
        signal: AbortSignal.timeout(20_000),
      });
      const body = (await res.json()) as DnsResponse & { error?: string };
      if (!res.ok) {
        setError(body.error ?? "The lookup could not be completed.");
      } else {
        setData(body);
      }
    } catch {
      setError("The lookup could not be completed. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  const found = data ? TYPES.filter((t) => (data.records[t]?.length ?? 0) > 0) : [];

  return (
    <div className="space-y-6">
      <form onSubmit={onSubmit} className="flex flex-col gap-3 sm:flex-row">
        <label htmlFor="domain" className="sr-only">Domain</label>
        <input
          id="domain"
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="example.com"
          autoComplete="off"
          spellCheck={false}
          maxLength={253}
          className="flex-1 rounded-xl border border-border/40 bg-surface px-4 py-3 text-text placeholder:text-text-muted/50 focus:border-primary focus:outline-none"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3 font-semibold text-background transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <FiSearch aria-hidden="true" />
          {loading ? "Looking up…" : "Look up"}
        </button>
      </form>

      {error && (
        <div role="alert" className="flex items-start gap-3 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
          <FiAlertCircle className="mt-0.5 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {data?.nxdomain && (
        <div role="status" className="rounded-xl border border-yellow-500/30 bg-yellow-500/10 p-4 text-sm text-yellow-200">
          <strong>{data.domain}</strong> does not exist (NXDOMAIN).
        </div>
      )}

      {data && !data.nxdomain && data.error && (
        <div role="alert" className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
          {data.error}
        </div>
      )}

      {data && !data.nxdomain && !data.error && (
        <section aria-label="DNS records" className="space-y-4">
          <p className="text-sm text-text-muted">
            {found.length === 0
              ? `No records found for ${data.domain}.`
              : `${found.length} of ${TYPES.length} record types found for ${data.domain}.`}
          </p>

          {TYPES.map((type) => {
            const list = data.records[type] ?? [];
            if (list.length === 0) return null;
            const shown = list.slice(0, MAX_SHOWN);
            const rest = list.length - shown.length;
            return (
              <article key={type} className="rounded-xl border border-border/20 bg-white/[0.02] p-4">
                <header className="mb-3 flex items-center justify-between">
                  <h3 className="font-semibold text-primary">{type}</h3>
                  <span className="text-xs text-text-muted">{list.length} {list.length === 1 ? "record" : "records"}</span>
                </header>
                <ul className="space-y-2">
                  {shown.map((r, i) => (
                    <li key={`${r.value}-${i}`} className="break-all font-mono text-sm text-text">
                      {r.value}
                      <span className="ml-2 text-xs text-text-muted">TTL {r.ttl}s</span>
                    </li>
                  ))}
                </ul>
                {rest > 0 && <p className="mt-2 text-xs text-text-muted">+{rest} more</p>}
              </article>
            );
          })}

          {data.failed && data.failed.length > 0 && (
            <p className="text-xs text-text-muted">
              Could not query: {data.failed.join(", ")}. Results for the other types are still shown.
            </p>
          )}
        </section>
      )}
    </div>
  );
}
