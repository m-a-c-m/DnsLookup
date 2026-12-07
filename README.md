# DNS Lookup — Free Online DNS Record Checker

**Free DNS lookup tool.** Query the A, AAAA, MX, TXT, NS, CNAME and SOA records of any domain in one step. Results come from Cloudflare's DNS-over-HTTPS resolver, so you see what the public internet resolves. No sign-up, no ads, no API key.

🌐 **Live demo:** [miguelacm.es/tools/dns-lookup](https://miguelacm.es/tools/dns-lookup)

[![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss)](https://tailwindcss.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-green)](LICENSE)

---

## ✨ Features

- **Seven record types:** A, AAAA, MX, TXT, NS, CNAME and SOA, queried in parallel
- **Readable output:** Each type lists up to 5 values with its TTL; the rest are counted as “+N more”
- **Clear status:** Reports NXDOMAIN when a domain does not exist, and names any record type that could not be queried
- **Public names only:** Loopback, private and link-local addresses are rejected, so the server cannot be used to probe internal networks
- **Rate limited:** 10 lookups per minute per client IP
- **Embeddable:** Use it as an iframe on any website
- **Open source:** MIT license, use it freely

> The tool does not query PTR, SRV or CAA records and does not validate DNSSEC.

---

## 🚀 Quick start

```bash
git clone https://github.com/m-a-c-m/DnsLookup.git
cd DnsLookup
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000), type a domain such as `example.com` and press **Look up**.

### Environment variables (optional)

```env
NEXT_PUBLIC_SITE_URL=https://miguelacm.es/tools/dns-lookup
NEXT_PUBLIC_EMBED_URL=https://miguelacm.es/embed/dns-lookup
```

### API

```
GET /api/dns?domain=example.com
```

Returns JSON with `records` grouped by type, plus `nxdomain`, `failed` or `error` when relevant. Responses are `400` for an invalid or non-public domain and `429` when the rate limit is reached.

---

## 📦 Embed on your website

### Iframe

```html
<iframe
  src="https://miguelacm.es/embed/dns-lookup"
  width="100%"
  height="700"
  style="border:none;border-radius:12px;"
  title="DNS Lookup — miguelacm.es"
  loading="lazy"
></iframe>
```

### Link with attribution

```html
<a href="https://miguelacm.es/tools/dns-lookup" target="_blank" rel="noopener">
  DNS Lookup — free tool by MACM
</a>
```

---

## 🛠 Tech Stack

| Technology | Version | Purpose |
|---|---|---|
| [Next.js](https://nextjs.org) | 16 | React framework + API route |
| [TypeScript](https://www.typescriptlang.org) | 5 | Type safety |
| [Tailwind CSS](https://tailwindcss.com) | 4 | Styling |
| [Zod](https://zod.dev) | 4 | Input validation |
| [react-icons](https://react-icons.github.io/react-icons/) | 5 | Icons |

---

## 📄 License

MIT © [Miguel Ángel Colorado Marin (MACM)](https://miguelacm.es)

Built by **[MACM](https://miguelacm.es)**, Full Stack Developer & Cybersecurity Specialist from Guadalajara, Spain.

- 🌐 Portfolio: [miguelacm.es](https://miguelacm.es)
- 💼 LinkedIn: [linkedin.com/in/macm](https://www.linkedin.com/in/macm/)
- 🐙 GitHub: [github.com/m-a-c-m](https://github.com/m-a-c-m)
