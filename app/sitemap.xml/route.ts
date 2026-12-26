const sections = ["", "about", "experience", "projects", "contact"];

export function GET() {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://portfoliourl";
  const urls = sections
    .map((section) => `${baseUrl}${section ? `/${section}` : ""}`)
    .map((url) => `  <url><loc>${url}</loc></url>`)
    .join("\n");

  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
    { headers: { "Content-Type": "application/xml; charset=utf-8" } },
  );
}
