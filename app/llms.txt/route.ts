import { promises as fs } from "fs";
import path from "path";
import matter from "gray-matter";

// /llms.txt: Markdown summary of the site for AI assistants (llmstxt.org).
// Blog posts are read from content/blog, the same source as the sitemap, so new posts appear automatically.
export const dynamic = "force-dynamic";

const BASE_URL = "https://iptvgreeks.gr";
const oneLine = (s: unknown) => String(s ?? "").replace(/\s+/g, " ").trim();

const MAIN = [
  ["Τιμολόγια IPTV – Πλάνα & Τιμές 2026", "/timologia", "Όλα τα πλάνα IPTV Greek: Βασικό, Standard, Premium & Reseller, με δωρεάν δοκιμή 24 ωρών"],
  ["Κανάλια IPTV – 10.000+ Ελληνικά & Διεθνή Κανάλια", "/kanalia", "Λίστα καναλιών: ελληνικά, αθλητικά, νέα, παιδικά, κινηματογράφος, διεθνή, σε HD & 4K"],
  ["Ρύθμιση IPTV – Οδηγός για κάθε συσκευή", "/rythmisi-iptv", "Βήμα-βήμα ρύθμιση σε Smart TV, Android, iPhone, MAG, Firestick και υπολογιστή"],
  ["Συμβατές Συσκευές IPTV", "/syskeyes", "Smart TV, Android Box, Firestick, iPhone, iPad, Windows, Mac"],
  ["Reseller IPTV", "/reseller", "Πρόγραμμα μεταπωλητών με panel διαχείρισης"],
  ["Επικοινωνία", "/epikoinonia", "Επικοινωνία μέσω WhatsApp για βοήθεια, δωρεάν δοκιμή ή ερωτήσεις"],
  ["Ιστολόγιο IPTV Greek", "/blog", "Οδηγοί ρύθμισης, συμβουλές και νέα για IPTV"],
] as const;

async function getPosts() {
  const dir = path.join(process.cwd(), "content", "blog");
  try {
    const files = (await fs.readdir(dir)).filter((f) => f.endsWith(".md") || f.endsWith(".mdx"));
    const posts = await Promise.all(
      files.map(async (file) => {
        const { data } = matter(await fs.readFile(path.join(dir, file), "utf-8"));
        return { slug: file.replace(/\.mdx?$/, ""), title: oneLine(data.title), excerpt: oneLine(data.excerpt), date: String(data.date ?? "") };
      }),
    );
    return posts.sort((a, b) => b.date.localeCompare(a.date));
  } catch {
    return [];
  }
}

export async function GET() {
  const posts = await getPosts();
  const body = `# IPTV Greek

> Ελληνική IPTV υπηρεσία: 10.000+ κανάλια σε HD & 4K, αθλητικά και VOD. Δωρεάν δοκιμή 24 ωρών και ενεργοποίηση μέσω WhatsApp.

IPTV Greek (${BASE_URL.replace(/^https?:\/\//, "")}) για θεατές στην Ελλάδα και την ελληνική διασπορά. Επικοινωνία και παραγγελίες μέσω WhatsApp +212 707 711 512.

## Κύριες σελίδες

- [Αρχική](${BASE_URL}): IPTV Greek, ελληνικά κανάλια HD & 4K
${MAIN.map(([t, p, d]) => `- [${t}](${BASE_URL}${p}): ${d}`).join("\n")}

## Άρθρα

${posts.map((p) => `- [${p.title || p.slug}](${BASE_URL}/${encodeURIComponent(p.slug)})${p.excerpt ? `: ${p.excerpt}` : ""}`).join("\n")}

## Optional

- [Όροι Χρήσης](${BASE_URL}/oroi-xrisis)
- [Πολιτική Απορρήτου](${BASE_URL}/privacy)
- [Sitemap](${BASE_URL}/sitemap.xml)
`;
  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=0, s-maxage=3600" },
  });
}

export async function HEAD() {
  const res = await GET();
  return new Response(null, { status: res.status, headers: res.headers });
}
