const URL_REGEX = /https?:\/\/[^\s"'<>)}\]]+/gi;

export function extractUrls(text: string): string[] {
  return [...new Set(text.match(URL_REGEX) || [])];
}

function htmlToText(html: string): string {
  // Remove script and style tags with their content
  let text = html.replace(/<script[\s\S]*?<\/script>/gi, "");
  text = text.replace(/<style[\s\S]*?<\/style>/gi, "");
  text = text.replace(/<nav[\s\S]*?<\/nav>/gi, "");
  text = text.replace(/<footer[\s\S]*?<\/footer>/gi, "");
  text = text.replace(/<header[\s\S]*?<\/header>/gi, "");

  // Replace common block elements with newlines
  text = text.replace(/<\/?(?:div|p|h[1-6]|li|br|tr|section|article)[^>]*>/gi, "\n");

  // Remove all remaining HTML tags
  text = text.replace(/<[^>]+>/g, " ");

  // Decode common HTML entities
  text = text.replace(/&amp;/g, "&");
  text = text.replace(/&lt;/g, "<");
  text = text.replace(/&gt;/g, ">");
  text = text.replace(/&quot;/g, '"');
  text = text.replace(/&#39;/g, "'");
  text = text.replace(/&nbsp;/g, " ");

  // Clean up whitespace
  text = text.replace(/[ \t]+/g, " ");
  text = text.replace(/\n\s*\n/g, "\n\n");
  text = text.trim();

  // Limit to ~8000 chars to stay within token limits
  if (text.length > 8000) {
    text = text.slice(0, 8000) + "\n\n[Content truncated...]";
  }

  return text;
}

/**
 * Server-side URL content fetching.
 * Runs in Node.js (API routes) so no CORS restrictions.
 */
export async function fetchUrlContentServer(url: string): Promise<string | null> {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);

    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        Accept:
          "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
      },
      redirect: "follow",
    });
    clearTimeout(timeout);

    if (!res.ok) return null;

    const html = await res.text();
    const text = htmlToText(html);

    if (text.length < 50) return null;

    return text;
  } catch {
    return null;
  }
}
