const ALLOWED_TAGS = new Set([
  "p",
  "br",
  "strong",
  "b",
  "em",
  "i",
  "u",
  "s",
  "del",
  "strike",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "ul",
  "ol",
  "li",
  "blockquote",
  "pre",
  "code",
  "hr",
  "a",
  "img",
  "figure",
  "figcaption",
  "span",
  "div",
]);

const STRIP_WITH_CONTENT_RE =
  /<\s*(script|style|iframe|object|embed|form|input|button|textarea|select|option|meta|link|base)\b[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi;

const STRIP_SELF_CLOSING_DANGEROUS_RE =
  /<\s*(script|style|iframe|object|embed|form|input|button|textarea|select|option|meta|link|base)\b[^>]*\/?\s*>/gi;

const ALLOWED_TEXT_ALIGN = new Set(["left", "center", "right", "justify"]);
const SAFE_COLOR_RE = /^(#[0-9a-f]{3,8}|rgb\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*\)|rgba\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*(?:0|1|0?\.\d+)\s*\)|[a-z]{3,20})$/i;
const SAFE_DIM_RE = /^\d{1,4}(?:\.\d+)?(?:px|em|rem|%)$/i;

function isSafeUrl(raw: string): boolean {
  const value = raw.replace(/[\u0000-\u0020]+/g, "").toLowerCase();
  if (!value) return false;
  if (
    value.startsWith("http://") ||
    value.startsWith("https://") ||
    value.startsWith("mailto:") ||
    value.startsWith("tel:") ||
    value.startsWith("/") ||
    value.startsWith("#")
  ) {
    return true;
  }
  return false;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function sanitizeStyle(rawStyle: string): string {
  const safeParts: string[] = [];
  for (const decl of rawStyle.split(";")) {
    const idx = decl.indexOf(":");
    if (idx === -1) continue;
    const prop = decl.slice(0, idx).trim().toLowerCase();
    const val = decl.slice(idx + 1).trim();
    if (!val || /expression|url\(|javascript:/i.test(val)) continue;

    if (prop === "color" && SAFE_COLOR_RE.test(val)) {
      safeParts.push(`color:${val}`);
    } else if (prop === "text-align" && ALLOWED_TEXT_ALIGN.has(val.toLowerCase())) {
      safeParts.push(`text-align:${val.toLowerCase()}`);
    } else if ((prop === "padding-left" || prop === "margin-left") && SAFE_DIM_RE.test(val)) {
      safeParts.push(`${prop}:${val}`);
    }
  }
  return safeParts.join("; ");
}

function sanitizeAttributes(tag: string, rawAttrs: string): string {
  if (!rawAttrs) return "";
  const out: string[] = [];
  const attrRe = /([a-zA-Z_:][a-zA-Z0-9_.:-]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
  let match: RegExpExecArray | null;

  while ((match = attrRe.exec(rawAttrs)) !== null) {
    const name = match[1].toLowerCase();
    const value = (match[2] ?? match[3] ?? match[4] ?? "").trim();

    if (name.startsWith("on")) continue;

    if (name === "style") {
      const cleaned = sanitizeStyle(value);
      if (cleaned) out.push(`style="${escapeHtml(cleaned)}"`);
      continue;
    }

    if (name === "class") {
      const allowedClasses = value
        .split(/\s+/)
        .filter((c) => c === "km-inline-media" || c === "km-more-divider");
      if (allowedClasses.length > 0) {
        out.push(`class="${allowedClasses.join(" ")}"`);
      }
      continue;
    }

    if (tag === "a") {
      if (name === "href" && isSafeUrl(value)) {
        out.push(`href="${escapeHtml(value)}"`);
      } else if (name === "title") {
        out.push(`title="${escapeHtml(value)}"`);
      } else if (name === "target" && value === "_blank") {
        out.push(`target="_blank"`);
        out.push(`rel="noopener noreferrer"`);
      }
      continue;
    }

    if (tag === "img") {
      if (name === "src" && isSafeUrl(value)) {
        out.push(`src="${escapeHtml(value)}"`);
      } else if (name === "alt") {
        out.push(`alt="${escapeHtml(value)}"`);
      } else if (name === "title") {
        out.push(`title="${escapeHtml(value)}"`);
      } else if ((name === "width" || name === "height") && /^\d{1,5}$/.test(value)) {
        out.push(`${name}="${value}"`);
      }
      continue;
    }
  }

  return out.length > 0 ? ` ${out.join(" ")}` : "";
}

export function sanitizeArticleHtml(raw: string): string {
  if (!raw || typeof raw !== "string") return "";

  let cleaned = raw
    .replace(/<!--\s*more\s*-->/gi, '<hr class="km-more-divider" />')
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(STRIP_WITH_CONTENT_RE, "")
    .replace(STRIP_SELF_CLOSING_DANGEROUS_RE, "");

  cleaned = cleaned.replace(
    /<(\/?)([a-zA-Z][a-zA-Z0-9]*)\b([^>]*)>/g,
    (_full, slash: string, rawTag: string, rawAttrs: string) => {
      const tag = rawTag.toLowerCase();
      if (!ALLOWED_TAGS.has(tag)) {
        return "";
      }
      if (slash) {
        if (tag === "br" || tag === "hr" || tag === "img") return "";
        return `</${tag}>`;
      }
      const attrs = sanitizeAttributes(tag, rawAttrs);
      if (tag === "br" || tag === "hr" || tag === "img") {
        if (tag === "img" && !/\bsrc="/.test(attrs)) {
          return "";
        }
        return `<${tag}${attrs} />`;
      }
      return `<${tag}${attrs}>`;
    }
  );

  return cleaned.trim();
}

function decodeBasicEntities(text: string): string {
  return text
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'");
}

export function extractParagraphsFromHtml(html: string): string[] {
  if (!html || typeof html !== "string") return [];

  const withBreaks = html
    .replace(/<!--\s*more\s*-->/gi, "\n\n")
    .replace(/<\s*br\s*\/?\s*>/gi, "\n")
    .replace(/<\s*\/\s*(p|div|h[1-6]|li|blockquote|pre|figcaption|figure)\s*>/gi, "\n\n")
    .replace(/<\s*(hr|ul|ol)\b[^>]*\/?\s*>/gi, "\n\n")
    .replace(/<[^>]+>/g, "");

  return decodeBasicEntities(withBreaks)
    .split(/\n{2,}/)
    .map((block) => block.replace(/\s+/g, " ").trim())
    .filter(Boolean);
}

export function paragraphsToHtml(paragraphs: string[]): string {
  if (!Array.isArray(paragraphs) || paragraphs.length === 0) return "";
  return paragraphs
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => `<p>${escapeHtml(p).replace(/\n/g, "<br />")}</p>`)
    .join("\n");
}
