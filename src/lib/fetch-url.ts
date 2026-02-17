const URL_REGEX = /https?:\/\/[^\s"'<>)}\]]+/gi;

export function extractUrls(text: string): string[] {
  return [...new Set(text.match(URL_REGEX) || [])];
}

export async function fetchUrlContent(url: string): Promise<string | null> {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);

    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; FounderOS/1.0)",
        Accept: "text/html,application/xhtml+xml,text/plain",
      },
    });
    clearTimeout(timeout);

    if (!res.ok) return null;

    const html = await res.text();
    return htmlToText(html);
  } catch {
    return null;
  }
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

  // Limit to ~4000 chars to stay within token limits
  if (text.length > 4000) {
    text = text.slice(0, 4000) + "\n\n[Content truncated...]";
  }

  return text;
}

export async function fetchAllUrls(
  text: string
): Promise<{ url: string; content: string }[]> {
  const urls = extractUrls(text);
  if (urls.length === 0) return [];

  const results = await Promise.all(
    urls.slice(0, 3).map(async (url) => {
      const content = await fetchUrlContent(url);
      return content ? { url, content } : null;
    })
  );

  return results.filter((r): r is { url: string; content: string } => r !== null);
}
