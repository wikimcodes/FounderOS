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

  // Limit to ~6000 chars to stay within token limits
  if (text.length > 6000) {
    text = text.slice(0, 6000) + "\n\n[Content truncated...]";
  }

  return text;
}

/**
 * Client-side URL content fetching.
 * Uses allorigins.win as a CORS proxy so the browser can fetch any URL.
 */
export async function fetchUrlContentClient(url: string): Promise<string | null> {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);

    // Use allorigins as CORS proxy — fetches from the user's browser
    const proxyUrl = `https://api.allorigins.win/raw?url=${encodeURIComponent(url)}`;
    const res = await fetch(proxyUrl, { signal: controller.signal });
    clearTimeout(timeout);

    if (!res.ok) return null;

    const html = await res.text();
    const text = htmlToText(html);

    // If we got very little meaningful text, return null
    if (text.length < 50) return null;

    return text;
  } catch {
    return null;
  }
}

export async function fetchAllUrlsClient(
  text: string
): Promise<{ url: string; content: string }[]> {
  const urls = extractUrls(text);
  if (urls.length === 0) return [];

  const results = await Promise.all(
    urls.slice(0, 3).map(async (url) => {
      const content = await fetchUrlContentClient(url);
      return content ? { url, content } : null;
    })
  );

  return results.filter((r): r is { url: string; content: string } => r !== null);
}
