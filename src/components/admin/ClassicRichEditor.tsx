"use client";

import Image from "next/image";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ClipboardEvent,
} from "react";
import { useAdminLang } from "@/components/admin/AdminLangContext";
import { sanitizeArticleHtml } from "@/lib/sanitizeHtml";

type EditorMode = "visual" | "text" | "preview";

export interface InlineMediaAsset {
  url: string;
  alt?: string;
  caption?: string;
}

interface ClassicRichEditorProps {
  value: string;
  editorKey: number;
  onChange: (html: string) => void;
  onRequestAddMedia: (insertMedia: (asset: InlineMediaAsset) => void) => void;
  secondaryTitle?: string;
  title: string;
  category: string;
  district?: string;
  reporter: string;
  image?: string;
  caption?: string;
  quote?: string;
}

const TEXT_COLORS = [
  // Row 1: Neutrals & Brand
  { label: "ডিফল্ট কালো", color: "#1d2327" },
  { label: "খাঁটি কালো", color: "#000000" },
  { label: "গাঢ় ধূসর", color: "#374151" },
  { label: "ধূসর", color: "#6b7280" },
  { label: "হালকা ধূসর", color: "#9ca3af" },
  { label: "খুলনা মেইল সবুজ", color: "#026b06" },
  { label: "খুলনা মেইল লাল", color: "#e60000" },
  { label: "সাদা", color: "#ffffff" },

  // Row 2: Reds, Pinks & Oranges
  { label: "গাঢ় লাল", color: "#991b1b" },
  { label: "উজ্জ্বল লাল", color: "#dc2626" },
  { label: "হালকা লাল", color: "#ef4444" },
  { label: "রোজ", color: "#be123c" },
  { label: "গোলাপি", color: "#db2777" },
  { label: "কমলা", color: "#c2410c" },
  { label: "উজ্জ্বল কমলা", color: "#ea580c" },
  { label: "অ্যাম্বার", color: "#d97706" },

  // Row 3: Yellows, Greens & Teals
  { label: "সোনালি", color: "#b45309" },
  { label: "হলুদ", color: "#ca8a04" },
  { label: "জলপাই সবুজ", color: "#4d7c0f" },
  { label: "সবুজ", color: "#15803d" },
  { label: "উজ্জ্বল সবুজ", color: "#16a34a" },
  { label: "এমেরাল্ড", color: "#047857" },
  { label: "টিল", color: "#0f766e" },
  { label: "সায়ান", color: "#0e7490" },

  // Row 4: Blues, Purples & Browns
  { label: "আকাশি নীল", color: "#0284c7" },
  { label: "নীল", color: "#1d4ed8" },
  { label: "গাঢ় নীল", color: "#1e3a8a" },
  { label: "ইন্ডিগো", color: "#4338ca" },
  { label: "বেগুনি", color: "#6d28d9" },
  { label: "গাঢ় বেগুনি", color: "#7e22ce" },
  { label: "ফুশিয়া", color: "#a21caf" },
  { label: "বাদামি", color: "#78350f" },
] as const;

const HEX_COLOR_RE = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;

const SPECIAL_CHARS = [
  "৳",
  "—",
  "–",
  "‘",
  "’",
  "“",
  "”",
  "…",
  "•",
  "©",
  "®",
  "™",
  "°",
  "×",
  "÷",
  "±",
  "½",
  "¼",
  "¾",
  "→",
  "←",
  "↔",
  "★",
  "✓",
  "§",
  "¶",
  "«",
  "»",
  "≠",
  "≤",
  "≥",
  "∞",
] as const;

const KEYBOARD_SHORTCUTS = [
  { keys: "Ctrl + B", actionEn: "Bold", actionBn: "Bold (মোটা লেখা)" },
  { keys: "Ctrl + I", actionEn: "Italic", actionBn: "Italic (বাঁকা লেখা)" },
  { keys: "Ctrl + K", actionEn: "Insert / Edit Link", actionBn: "লিঙ্ক যুক্ত করুন" },
  { keys: "Ctrl + Z", actionEn: "Undo", actionBn: "Undo (পূর্বাবস্থায় ফিরুন)" },
  { keys: "Ctrl + Y / Shift+Z", actionEn: "Redo", actionBn: "Redo (পুনরায় করুন)" },
  { keys: "Enter", actionEn: "New Paragraph", actionBn: "নতুন অনুচ্ছেদ (Paragraph)" },
  { keys: "Shift + Enter", actionEn: "Line Break", actionBn: "একই অনুচ্ছেদে নতুন লাইন" },
] as const;

function escapeHtmlAttr(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function countWordsAndChars(html: string): { words: number; chars: number } {
  const plain = html
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (!plain) return { words: 0, chars: 0 };
  return {
    words: plain.split(" ").filter(Boolean).length,
    chars: plain.length,
  };
}

export default function ClassicRichEditor({
  value,
  editorKey,
  onChange,
  onRequestAddMedia,
  secondaryTitle,
  title,
  category,
  district,
  reporter,
  image,
  caption,
  quote,
}: ClassicRichEditorProps) {
  const { lang, t, fmtNum } = useAdminLang();
  const [mode, setMode] = useState<EditorMode>("visual");
  const [showKitchenSink, setShowKitchenSink] = useState(true);
  const [formatBlock, setFormatBlock] = useState("p");
  const [activeColor, setActiveColor] = useState("#026b06");
  const [pasteAsPlainText, setPasteAsPlainText] = useState(false);

  const [colorMenuOpen, setColorMenuOpen] = useState(false);
  const [symbolMenuOpen, setSymbolMenuOpen] = useState(false);
  const [linkPopoverOpen, setLinkPopoverOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState("https://");
  const [linkNewTab, setLinkNewTab] = useState(true);
  const [helpModalOpen, setHelpModalOpen] = useState(false);

  const editorRef = useRef<HTMLDivElement | null>(null);
  const textAreaRef = useRef<HTMLTextAreaElement | null>(null);
  const savedRangeRef = useRef<Range | null>(null);
  const latestValueRef = useRef(value);

  useEffect(() => {
    latestValueRef.current = value;
  }, [value]);

  // Synchronize contentEditable only when switching articles or returning to Visual mode
  useEffect(() => {
    if (mode !== "visual") return;
    const el = editorRef.current;
    if (!el) return;
    const nextHtml = latestValueRef.current || "";
    if (el.innerHTML !== nextHtml) {
      el.innerHTML = nextHtml;
    }
  }, [editorKey, mode]);

  const stats = useMemo(() => countWordsAndChars(value), [value]);
  const sanitizedPreview = useMemo(
    () => (mode === "preview" ? sanitizeArticleHtml(value) : ""),
    [mode, value]
  );

  function saveSelection() {
    if (typeof window === "undefined") return;
    const el = editorRef.current;
    const sel = window.getSelection();
    if (!el || !sel || sel.rangeCount === 0) return;
    const range = sel.getRangeAt(0);
    if (el.contains(range.commonAncestorContainer)) {
      savedRangeRef.current = range.cloneRange();
    }
  }

  function restoreSelection(): boolean {
    if (typeof window === "undefined") return false;
    const el = editorRef.current;
    const range = savedRangeRef.current;
    if (!el || !range) return false;
    el.focus();
    const sel = window.getSelection();
    if (!sel) return false;
    sel.removeAllRanges();
    sel.addRange(range);
    return true;
  }

  function emitEditorHtml() {
    const el = editorRef.current;
    if (!el) return;
    onChange(el.innerHTML);
  }

  function closePopovers() {
    setColorMenuOpen(false);
    setSymbolMenuOpen(false);
    setLinkPopoverOpen(false);
  }

  function ensureVisualModeAndExec(command: string, arg?: string) {
    if (mode !== "visual") return;
    const el = editorRef.current;
    if (!el) return;
    if (!restoreSelection()) {
      el.focus();
    }
    try {
      document.execCommand(command, false, arg);
    } catch {
      // Ignore unsupported execCommand calls on older browsers
    }
    saveSelection();
    emitEditorHtml();
  }

  function handleFormatChange(tag: string) {
    setFormatBlock(tag);
    if (mode !== "visual") return;
    const valueArg = tag === "p" ? "P" : tag.toUpperCase();
    ensureVisualModeAndExec("formatBlock", `<${valueArg}>`);
  }

  function insertHtmlAtCursor(html: string) {
    if (mode === "text") {
      const ta = textAreaRef.current;
      if (!ta) {
        onChange(`${value}\n${html}`);
        return;
      }
      const start = ta.selectionStart ?? value.length;
      const end = ta.selectionEnd ?? value.length;
      const next = `${value.slice(0, start)}${html}${value.slice(end)}`;
      onChange(next);
      requestAnimationFrame(() => {
        ta.focus();
        const cursor = start + html.length;
        ta.setSelectionRange(cursor, cursor);
      });
      return;
    }

    const el = editorRef.current;
    if (!el) {
      onChange(`${value}\n${html}`);
      return;
    }

    if (!restoreSelection()) {
      el.focus();
      el.insertAdjacentHTML("beforeend", html);
      emitEditorHtml();
      return;
    }

    try {
      const ok = document.execCommand("insertHTML", false, html);
      if (!ok) {
        el.insertAdjacentHTML("beforeend", html);
      }
    } catch {
      el.insertAdjacentHTML("beforeend", html);
    }
    saveSelection();
    emitEditorHtml();
  }

  function handleOpenLinkPopover() {
    saveSelection();
    setColorMenuOpen(false);
    setSymbolMenuOpen(false);
    setLinkUrl("https://");
    setLinkPopoverOpen((prev) => !prev);
  }

  function handleApplyLink() {
    const cleanUrl = linkUrl.trim();
    if (!cleanUrl || cleanUrl === "https://") {
      setLinkPopoverOpen(false);
      return;
    }
    const safeHref = /^(https?:\/\/|mailto:|tel:|\/|#)/i.test(cleanUrl)
      ? cleanUrl
      : `https://${cleanUrl}`;

    if (mode === "visual") {
      const restored = restoreSelection();
      const sel = window.getSelection();
      const selectedText = restored && sel ? sel.toString() : "";

      if (selectedText) {
        const targetAttr = linkNewTab
          ? ' target="_blank" rel="noopener noreferrer"'
          : "";
        insertHtmlAtCursor(
          `<a href="${escapeHtmlAttr(safeHref)}"${targetAttr}>${escapeHtmlAttr(selectedText)}</a>`
        );
      } else {
        const targetAttr = linkNewTab
          ? ' target="_blank" rel="noopener noreferrer"'
          : "";
        insertHtmlAtCursor(
          `<a href="${escapeHtmlAttr(safeHref)}"${targetAttr}>${escapeHtmlAttr(safeHref)}</a>`
        );
      }
    } else {
      const targetAttr = linkNewTab
        ? ' target="_blank" rel="noopener noreferrer"'
        : "";
      insertHtmlAtCursor(
        `<a href="${escapeHtmlAttr(safeHref)}"${targetAttr}>লিঙ্ক</a>`
      );
    }

    setLinkPopoverOpen(false);
  }

  function handleAddMediaClick() {
    saveSelection();
    closePopovers();
    onRequestAddMedia((asset) => {
      const safeAlt = escapeHtmlAttr(asset.alt || title || "খুলনা মেইল");
      const safeUrl = escapeHtmlAttr(asset.url);
      const figCaption = asset.caption
        ? `<figcaption>${escapeHtmlAttr(asset.caption)}</figcaption>`
        : "";
      const snippet = `<figure class="km-inline-media"><img src="${safeUrl}" alt="${safeAlt}" />${figCaption}</figure><p><br /></p>`;

      if (mode === "preview") {
        setMode("visual");
        requestAnimationFrame(() => {
          const next = `${latestValueRef.current || ""}${snippet}`;
          onChange(next);
          if (editorRef.current) {
            editorRef.current.innerHTML = next;
          }
        });
        return;
      }

      insertHtmlAtCursor(snippet);
    });
  }

  function handlePaste(event: ClipboardEvent<HTMLDivElement>) {
    const items = Array.from(event.clipboardData.items ?? []);
    const hasImageFile = items.some((item) => item.type.startsWith("image/"));
    const htmlData = event.clipboardData.getData("text/html") || "";
    const hasBase64Img = /<img[^>]+src=["']data:image\//i.test(htmlData);

    if (hasImageFile || hasBase64Img) {
      event.preventDefault();
      if (htmlData && hasBase64Img) {
        const stripped = htmlData.replace(
          /<img[^>]+src=["']data:image\/[^"']*["'][^>]*>/gi,
          ""
        );
        const safe = sanitizeArticleHtml(stripped);
        if (safe) {
          insertHtmlAtCursor(safe);
          return;
        }
      }
      const plain = event.clipboardData.getData("text/plain");
      if (plain) {
        document.execCommand("insertText", false, plain);
        emitEditorHtml();
      }
      return;
    }

    if (!pasteAsPlainText) return;
    event.preventDefault();
    const plain = event.clipboardData.getData("text/plain");
    if (!plain) return;
    document.execCommand("insertText", false, plain);
    emitEditorHtml();
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      handleOpenLinkPopover();
    }
  }

  function switchMode(nextMode: EditorMode) {
    closePopovers();
    if (mode === "visual" && editorRef.current) {
      const current = editorRef.current.innerHTML;
      if (current !== value) onChange(current);
    }
    setMode(nextMode);
  }

  const toolBtnClass =
    "flex h-[30px] min-w-[30px] cursor-pointer items-center justify-center rounded-[2px] border border-transparent px-1.5 text-[13.5px] text-[#3c434a] transition hover:border-[#8c8f94] hover:bg-white hover:text-[#1d2327]";

  return (
    <div className="border border-[#c3c4c7] bg-white">
      {/* Top WordPress Bar: Add Media + Visual / Text / Preview Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#c3c4c7] bg-[#f6f7f7] px-3 py-2">
        <button
          type="button"
          onClick={handleAddMediaClick}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-[3px] border border-[#2271b1] bg-[#f6f7f7] px-3 py-1.5 text-[13px] font-semibold text-[#2271b1] transition hover:bg-[#2271b1] hover:text-white"
        >
          <svg
            viewBox="0 0 24 24"
            className="h-4 w-4 shrink-0"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M4 5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h7v-2H4V7h12v4h2V7a2 2 0 0 0-2-2h-2.17l-.88-1.32A1.5 1.5 0 0 0 11.7 3H8.3a1.5 1.5 0 0 0-1.25.68L6.17 5H4Zm6 3.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Zm0 2a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3Z" />
            <path d="M18 11v6.2a2.2 2.2 0 1 1-1.5-2.08V12.5h4V11h-2.5Z" />
          </svg>
          <span>Add Media</span>
        </button>

        <div className="flex items-center border border-[#c3c4c7]">
          {(
            [
              { id: "visual", label: t("Visual", "ভিজ্যুয়াল") },
              { id: "text", label: t("Text (HTML)", "টেক্সট (HTML)") },
              { id: "preview", label: t("Preview", "প্রিভিউ") },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => switchMode(tab.id)}
              className={`cursor-pointer px-3 py-1 text-[12.5px] font-bold transition ${
                mode === tab.id
                  ? "bg-brand-green text-white"
                  : "bg-white text-[#3c434a] hover:bg-slate-100"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* 2-Row WordPress TinyMCE Toolbar */}
      {mode === "visual" && (
        <div className="relative border-b border-[#c3c4c7] bg-[#f0f0f1]">
          {/* Row 1 */}
          <div className="flex flex-wrap items-center gap-0.5 px-2 py-1.5">
            <select
              aria-label={t("Text format", "টেক্সট ফরম্যাট")}
              value={formatBlock}
              onMouseDown={saveSelection}
              onChange={(e) => handleFormatChange(e.target.value)}
              className="mr-1 h-[30px] min-w-[128px] cursor-pointer rounded-[2px] border border-[#c3c4c7] bg-white px-2 text-[13px] font-medium text-[#1d2327] outline-none focus:border-brand-green"
            >
              <option value="p">Paragraph</option>
              <option value="h1">Heading 1</option>
              <option value="h2">Heading 2</option>
              <option value="h3">Heading 3</option>
              <option value="h4">Heading 4</option>
              <option value="h5">Heading 5</option>
              <option value="h6">Heading 6</option>
              <option value="pre">Preformatted</option>
            </select>

            <button
              type="button"
              title="Bold (Ctrl+B)"
              aria-label="Bold"
              onMouseDown={(e) => {
                e.preventDefault();
                ensureVisualModeAndExec("bold");
              }}
              className={`${toolBtnClass} font-bold`}
            >
              B
            </button>

            <button
              type="button"
              title="Italic (Ctrl+I)"
              aria-label="Italic"
              onMouseDown={(e) => {
                e.preventDefault();
                ensureVisualModeAndExec("italic");
              }}
              className={`${toolBtnClass} font-serif italic`}
            >
              I
            </button>

            <button
              type="button"
              title="বুলেট তালিকা (Bulleted list)"
              aria-label="Bulleted list"
              onMouseDown={(e) => {
                e.preventDefault();
                ensureVisualModeAndExec("insertUnorderedList");
              }}
              className={toolBtnClass}
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
                <circle cx="5" cy="7" r="1.6" />
                <circle cx="5" cy="12" r="1.6" />
                <circle cx="5" cy="17" r="1.6" />
                <path d="M9 6h11v2H9V6Zm0 5h11v2H9v-2Zm0 5h11v2H9v-2Z" />
              </svg>
            </button>

            <button
              type="button"
              title="নাম্বার তালিকা (Numbered list)"
              aria-label="Numbered list"
              onMouseDown={(e) => {
                e.preventDefault();
                ensureVisualModeAndExec("insertOrderedList");
              }}
              className={toolBtnClass}
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
                <path d="M3 5h2v4H4V6H3V5Zm1 7H3v-1h2.5v2H4v1h1.5v1H3v-1h1v-2Zm0 4.5H3V16h2.5v4H3v-1h1.5v-.5H3.5v-1h1V17ZM9 6h11v2H9V6Zm0 5h11v2H9v-2Zm0 5h11v2H9v-2Z" />
              </svg>
            </button>

            <button
              type="button"
              title="উদ্ধৃতি (Blockquote)"
              aria-label="Blockquote"
              onMouseDown={(e) => {
                e.preventDefault();
                ensureVisualModeAndExec("formatBlock", "<BLOCKQUOTE>");
              }}
              className={`${toolBtnClass} font-serif text-[20px] leading-none`}
            >
              “
            </button>

            <button
              type="button"
              title="বামে অ্যালাইন (Align left)"
              aria-label="Align left"
              onMouseDown={(e) => {
                e.preventDefault();
                ensureVisualModeAndExec("justifyLeft");
              }}
              className={toolBtnClass}
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
                <path d="M4 5h16v2H4V5Zm0 4h10v2H4V9Zm0 4h16v2H4v-2Zm0 4h10v2H4v-2Z" />
              </svg>
            </button>

            <button
              type="button"
              title="মাঝে অ্যালাইন (Align center)"
              aria-label="Align center"
              onMouseDown={(e) => {
                e.preventDefault();
                ensureVisualModeAndExec("justifyCenter");
              }}
              className={toolBtnClass}
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
                <path d="M4 5h16v2H4V5Zm3 4h10v2H7V9Zm-3 4h16v2H4v-2Zm3 4h10v2H7v-2Z" />
              </svg>
            </button>

            <button
              type="button"
              title="ডানে অ্যালাইন (Align right)"
              aria-label="Align right"
              onMouseDown={(e) => {
                e.preventDefault();
                ensureVisualModeAndExec("justifyRight");
              }}
              className={toolBtnClass}
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
                <path d="M4 5h16v2H4V5Zm6 4h10v2H10V9Zm-6 4h16v2H4v-2Zm6 4h10v2H10v-2Z" />
              </svg>
            </button>

            <div className="relative">
              <button
                type="button"
                title="লিঙ্ক যোগ বা এডিট করুন (Ctrl+K)"
                aria-label="Insert/edit link"
                onMouseDown={(e) => {
                  e.preventDefault();
                  handleOpenLinkPopover();
                }}
                className={`${toolBtnClass} ${linkPopoverOpen ? "border-[#8c8f94] bg-white" : ""}`}
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M10 13a5 5 0 0 0 7.5.5l2.5-2.5a5 5 0 0 0-7.1-7.1L11.5 5.3" />
                  <path d="M14 11a5 5 0 0 0-7.5-.5L4 13a5 5 0 0 0 7.1 7.1l1.4-1.4" />
                </svg>
              </button>

              {linkPopoverOpen && (
                <div className="absolute left-0 top-9 z-30 w-[270px] border border-[#8c8f94] bg-white p-3 shadow-lg">
                  <label className="mb-1 block text-[12px] font-bold text-[#1d2327]">
                    {t("Enter link URL", "লিঙ্ক URL লিখুন")}
                  </label>
                  <input
                    type="url"
                    value={linkUrl}
                    onChange={(e) => setLinkUrl(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleApplyLink();
                      }
                    }}
                    placeholder="https://example.com"
                    className="w-full border border-[#8c8f94] px-2.5 py-1.5 text-[13px] outline-none focus:border-brand-green"
                  />
                  <label className="mt-2 flex cursor-pointer items-center gap-1.5 text-[12px] text-[#3c434a]">
                    <input
                      type="checkbox"
                      checked={linkNewTab}
                      onChange={(e) => setLinkNewTab(e.target.checked)}
                      className="accent-brand-green"
                    />
                    {t("Open in new tab", "নতুন ট্যাবে খুলুন")}
                  </label>
                  <div className="mt-2.5 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        ensureVisualModeAndExec("unlink");
                        setLinkPopoverOpen(false);
                      }}
                      className="cursor-pointer text-[12px] font-semibold text-brand-red hover:underline"
                    >
                      {t("Remove link", "লিঙ্ক সরান")}
                    </button>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => setLinkPopoverOpen(false)}
                        className="cursor-pointer border border-[#c3c4c7] px-2 py-1 text-[12px]"
                      >
                        {t("Cancel", "বাতিল")}
                      </button>
                      <button
                        type="button"
                        onClick={handleApplyLink}
                        className="cursor-pointer bg-brand-green px-2.5 py-1 text-[12px] font-bold text-white"
                      >
                        {t("Apply", "বসান")}
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              title="Read More / বিভাজক যোগ করুন"
              aria-label="Insert Read More tag"
              onMouseDown={(e) => {
                e.preventDefault();
                insertHtmlAtCursor('<hr class="km-more-divider" /><p><br /></p>');
              }}
              className={toolBtnClass}
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
                <path d="M3 6h18v3H3V6Zm0 5h4v2H3v-2Zm7 0h4v2h-4v-2Zm7 0h4v2h-4v-2ZM3 15h18v3H3v-3Z" />
              </svg>
            </button>

            <button
              type="button"
              title="অতিরিক্ত টুলবার দেখান/লুকান (Toolbar Toggle)"
              aria-label="Toolbar Toggle"
              aria-pressed={showKitchenSink}
              onMouseDown={(e) => {
                e.preventDefault();
                closePopovers();
                setShowKitchenSink((prev) => !prev);
              }}
              className={`${toolBtnClass} ${
                showKitchenSink
                  ? "border-[#8c8f94] bg-white shadow-inner"
                  : ""
              }`}
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <rect x="3" y="4" width="18" height="16" rx="1" />
                <path d="M3 10h18M7 7h2m2 0h2m2 0h2M7 14h2m2 0h2m2 0h2M7 17h10" />
              </svg>
            </button>
          </div>

          {/* Row 2 (Kitchen Sink) */}
          {showKitchenSink && (
            <div className="flex flex-wrap items-center gap-0.5 border-t border-[#dcdcdc] px-2 py-1">
              <button
                type="button"
                title="Strikethrough (কাটা লেখা)"
                aria-label="Strikethrough"
                onMouseDown={(e) => {
                  e.preventDefault();
                  ensureVisualModeAndExec("strikeThrough");
                }}
                className={`${toolBtnClass} text-[11.5px] font-bold line-through`}
              >
                ABC
              </button>

              <button
                type="button"
                title="আনুভূমিক রেখা (Horizontal line)"
                aria-label="Horizontal line"
                onMouseDown={(e) => {
                  e.preventDefault();
                  ensureVisualModeAndExec("insertHorizontalRule");
                }}
                className={`${toolBtnClass} font-bold`}
              >
                —
              </button>

              {/* Text Color Picker */}
              <div className="relative">
                <button
                  type="button"
                  title="লেখার রঙ (Text color)"
                  aria-label="Text color"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    saveSelection();
                    setSymbolMenuOpen(false);
                    setLinkPopoverOpen(false);
                    setColorMenuOpen((prev) => !prev);
                  }}
                  className={`${toolBtnClass} gap-0.5 ${colorMenuOpen ? "border-[#8c8f94] bg-white" : ""}`}
                >
                  <span
                    className="text-[14px] font-bold leading-none"
                    style={{
                      borderBottom: `3px solid ${activeColor}`,
                      paddingBottom: "1px",
                    }}
                  >
                    A
                  </span>
                  <span className="text-[9px]">▾</span>
                </button>

                {colorMenuOpen && (
                  <div className="absolute left-0 top-9 z-30 w-[268px] border border-[#8c8f94] bg-white p-2.5 shadow-xl">
                    <div className="mb-1.5 flex items-center justify-between">
                      <p className="text-[12px] font-bold text-[#1d2327]">
                        {t("Choose text color", "লেখার রঙ বাছুন")}
                      </p>
                      <button
                        type="button"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          setActiveColor("#1d2327");
                          ensureVisualModeAndExec("foreColor", "#1d2327");
                          setColorMenuOpen(false);
                        }}
                        className="cursor-pointer text-[11px] font-semibold text-brand-red hover:underline"
                      >
                        {t("Default", "ডিফল্ট")}
                      </button>
                    </div>

                    <div className="grid grid-cols-8 gap-1">
                      {TEXT_COLORS.map((item) => {
                        const isActive =
                          activeColor.toLowerCase() ===
                          item.color.toLowerCase();
                        return (
                          <button
                            key={item.color}
                            type="button"
                            title={`${item.label} (${item.color})`}
                            aria-label={item.label}
                            onMouseDown={(e) => {
                              e.preventDefault();
                              setActiveColor(item.color);
                              ensureVisualModeAndExec("foreColor", item.color);
                              setColorMenuOpen(false);
                            }}
                            className={`h-6 w-full cursor-pointer border transition hover:scale-110 ${
                              isActive
                                ? "border-brand-green ring-1 ring-brand-green"
                                : "border-slate-300"
                            }`}
                            style={{ backgroundColor: item.color }}
                          />
                        );
                      })}
                    </div>

                    {/* Custom Color Picker + Hex Input */}
                    <div className="mt-2.5 border-t border-slate-200 pt-2">
                      <p className="mb-1 text-[11px] font-semibold text-[#50575e]">
                        {t("Custom color", "নিজের মতো যেকোনো রঙ বাছুন")}
                      </p>
                      <div className="flex items-center gap-1.5">
                        <input
                          type="color"
                          aria-label={t("Custom color picker", "কাস্টম কালার পিকার")}
                          value={
                            HEX_COLOR_RE.test(activeColor)
                              ? activeColor.length === 4
                                ? `#${activeColor[1]}${activeColor[1]}${activeColor[2]}${activeColor[2]}${activeColor[3]}${activeColor[3]}`
                                : activeColor
                              : "#1d2327"
                          }
                          onChange={(e) => {
                            setActiveColor(e.target.value);
                          }}
                          className="h-7 w-9 shrink-0 cursor-pointer border border-[#c3c4c7] bg-white p-0.5"
                        />
                        <input
                          type="text"
                          value={activeColor}
                          onChange={(e) => setActiveColor(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              const val = activeColor.trim();
                              if (HEX_COLOR_RE.test(val)) {
                                ensureVisualModeAndExec("foreColor", val);
                                setColorMenuOpen(false);
                              }
                            }
                          }}
                          placeholder="#026b06"
                          className="min-w-0 flex-1 border border-[#c3c4c7] px-2 py-1 font-mono text-[12px] text-[#1d2327] outline-none focus:border-brand-green"
                        />
                        <button
                          type="button"
                          onMouseDown={(e) => {
                            e.preventDefault();
                            const val = activeColor.trim();
                            if (HEX_COLOR_RE.test(val)) {
                              ensureVisualModeAndExec("foreColor", val);
                              setColorMenuOpen(false);
                            }
                          }}
                          className="cursor-pointer bg-brand-green px-2.5 py-1 text-[12px] font-bold text-white transition hover:bg-brand-green-deep"
                        >
                          {t("Apply", "বসান")}
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Paste as Plain Text Toggle */}
              <button
                type="button"
                title="প্লেইন টেক্সট পেস্ট টগল (Paste as text)"
                aria-label="Paste as text"
                aria-pressed={pasteAsPlainText}
                onMouseDown={(e) => {
                  e.preventDefault();
                  setPasteAsPlainText((prev) => !prev);
                }}
                className={`${toolBtnClass} ${
                  pasteAsPlainText
                    ? "border-brand-green bg-emerald-50 text-brand-green"
                    : ""
                }`}
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
                  <path d="M16 4h-1.18A3 3 0 0 0 12 2a3 3 0 0 0-2.82 2H8a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2Zm-4-.5a1 1 0 1 1 0 2 1 1 0 0 1 0-2ZM15 11h-2v6h-2v-6H9V9h6v2Z" />
                </svg>
              </button>

              {/* Clear Formatting */}
              <button
                type="button"
                title="ফরম্যাটিং মুছুন (Clear formatting)"
                aria-label="Clear formatting"
                onMouseDown={(e) => {
                  e.preventDefault();
                  ensureVisualModeAndExec("removeFormat");
                }}
                className={toolBtnClass}
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="m7 21-4.3-4.3a2 2 0 0 1 0-2.8l9.9-9.9a2 2 0 0 1 2.8 0l4.3 4.3a2 2 0 0 1 0 2.8L11.5 19.3" />
                  <path d="M22 21H7M5 11l9 9" />
                </svg>
              </button>

              {/* Special Character Picker (Ω) */}
              <div className="relative">
                <button
                  type="button"
                  title="বিশেষ চিহ্ন (Special character)"
                  aria-label="Special character"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    saveSelection();
                    setColorMenuOpen(false);
                    setLinkPopoverOpen(false);
                    setSymbolMenuOpen((prev) => !prev);
                  }}
                  className={`${toolBtnClass} font-serif text-[16px] font-semibold ${
                    symbolMenuOpen ? "border-[#8c8f94] bg-white" : ""
                  }`}
                >
                  Ω
                </button>

                {symbolMenuOpen && (
                  <div className="absolute left-0 top-9 z-30 w-[250px] border border-[#8c8f94] bg-white p-2 shadow-lg">
                    <p className="mb-1.5 text-[11.5px] font-bold text-[#50575e]">
                      বিশেষ চিহ্ন বসান
                    </p>
                    <div className="grid grid-cols-8 gap-1">
                      {SPECIAL_CHARS.map((ch) => (
                        <button
                          key={ch}
                          type="button"
                          onMouseDown={(e) => {
                            e.preventDefault();
                            insertHtmlAtCursor(ch);
                            setSymbolMenuOpen(false);
                          }}
                          className="flex h-7 w-7 cursor-pointer items-center justify-center border border-slate-200 text-[14px] hover:border-brand-green hover:bg-emerald-50"
                        >
                          {ch}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Decrease Indent */}
              <button
                type="button"
                title="ইনডেন্ট কমান (Decrease indent)"
                aria-label="Decrease indent"
                onMouseDown={(e) => {
                  e.preventDefault();
                  ensureVisualModeAndExec("outdent");
                }}
                className={toolBtnClass}
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
                  <path d="M11 5h9v2h-9V5Zm0 4h9v2h-9V9Zm0 4h9v2h-9v-2Zm-7 4h16v2H4v-2ZM8 8v8l-4-4 4-4Z" />
                </svg>
              </button>

              {/* Increase Indent */}
              <button
                type="button"
                title="ইনডেন্ট বাড়ান (Increase indent)"
                aria-label="Increase indent"
                onMouseDown={(e) => {
                  e.preventDefault();
                  ensureVisualModeAndExec("indent");
                }}
                className={toolBtnClass}
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
                  <path d="M11 5h9v2h-9V5Zm0 4h9v2h-9V9Zm0 4h9v2h-9v-2Zm-7 4h16v2H4v-2ZM4 8l4 4-4 4V8Z" />
                </svg>
              </button>

              {/* Undo */}
              <button
                type="button"
                title="Undo (Ctrl+Z)"
                aria-label="Undo"
                onMouseDown={(e) => {
                  e.preventDefault();
                  ensureVisualModeAndExec("undo");
                }}
                className={toolBtnClass}
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M9 14 4 9l5-5" />
                  <path d="M20 20v-7a4 4 0 0 0-4-4H4" />
                </svg>
              </button>

              {/* Redo */}
              <button
                type="button"
                title="Redo (Ctrl+Y)"
                aria-label="Redo"
                onMouseDown={(e) => {
                  e.preventDefault();
                  ensureVisualModeAndExec("redo");
                }}
                className={toolBtnClass}
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="m15 14 5-5-5-5" />
                  <path d="M4 20v-7a4 4 0 0 1 4-4h12" />
                </svg>
              </button>

              {/* Keyboard Shortcuts Help */}
              <button
                type="button"
                title="কীবোর্ড শর্টকাট সাহায্য"
                aria-label="Keyboard Shortcuts Help"
                onMouseDown={(e) => {
                  e.preventDefault();
                  closePopovers();
                  setHelpModalOpen(true);
                }}
                className={`${toolBtnClass} font-bold`}
              >
                <span className="flex h-[18px] w-[18px] items-center justify-center rounded-full bg-[#3c434a] text-[12px] text-white">
                  ?
                </span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* Editor Surface */}
      {mode === "visual" && (
        <div className="relative bg-white">
          {!stats.chars && !value.includes("<img") && (
            <p className="pointer-events-none absolute left-4 top-4 text-[16px] text-slate-400">
              {t(
                "Write your news story here... (Use toolbar above for Bold, Heading, List, Link, or Add Media)",
                "এখানে সংবাদের বিস্তারিত বিবরণ লিখুন... (উপরের টুলবার থেকে Bold, Heading, List, Link বা Add Media ব্যবহার করুন)"
              )}
            </p>
          )}
          <div
            key={editorKey}
            ref={editorRef}
            contentEditable
            suppressContentEditableWarning
            onInput={emitEditorHtml}
            onBlur={saveSelection}
            onKeyUp={saveSelection}
            onMouseUp={saveSelection}
            onPaste={handlePaste}
            onKeyDown={handleKeyDown}
            onClick={() => {
              if (colorMenuOpen || symbolMenuOpen || linkPopoverOpen) {
                closePopovers();
              }
            }}
            className="article-rich-content min-h-[360px] w-full px-4 py-4 text-[16.5px] leading-[1.8] text-[#1d2327] outline-none"
          />
        </div>
      )}

      {mode === "text" && (
        <div className="bg-white p-3">
          <textarea
            ref={textAreaRef}
            rows={16}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={t(
              "<p>Write HTML or plain text here...</p>",
              "<p>এখানে HTML বা সাধারণ লেখা লিখুন...</p>"
            )}
            className="w-full resize-y border border-[#dcdcdc] bg-[#fafafa] p-3 font-mono text-[13.5px] leading-[1.65] text-[#1d2327] outline-none focus:border-brand-green"
          />
        </div>
      )}

      {mode === "preview" && (
        <div className="min-h-[360px] space-y-4 bg-white p-5">
          <div className="flex items-center gap-2">
            <span className="bg-brand-green px-2.5 py-0.5 text-[12.5px] font-bold text-white">
              {category}
            </span>
            {category === "খুলনাঞ্চল" && district && (
              <span className="bg-brand-red px-2.5 py-0.5 text-[12.5px] font-bold text-white">
                {district}
              </span>
            )}
          </div>
          {secondaryTitle?.trim() && (
            <p className="text-[15px] font-bold leading-[1.4] text-brand-red">
              {secondaryTitle}
            </p>
          )}
          <h2 className="text-[24px] font-bold leading-[1.35] text-[#141715]">
            {title || t("Headline preview...", "শিরোনাম প্রিভিউ...")}
          </h2>
          <p className="border-y border-slate-200 py-2 text-[13.5px] text-slate-600">
            {reporter || t("Staff Correspondent, Khulna", "নিজস্ব প্রতিবেদক, খুলনা")}
          </p>
          {image && (
            <figure>
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-200">
                <Image
                  src={image}
                  alt={title || t("Preview image", "প্রিভিউ ছবি")}
                  fill
                  sizes="(max-width: 1024px) 100vw, 720px"
                  className="object-cover object-center"
                />
              </div>
              {caption && (
                <figcaption className="mt-1.5 text-[13px] text-slate-500">
                  {caption}
                </figcaption>
              )}
            </figure>
          )}
          {sanitizedPreview ? (
            <div
              className="article-rich-content text-[17px] leading-[1.85] text-[#1e2220]"
              dangerouslySetInnerHTML={{ __html: sanitizedPreview }}
            />
          ) : (
            <p className="text-slate-400">
              {t("Article preview will appear here...", "এখানে সংবাদের প্রিভিউ দেখা যাবে...")}
            </p>
          )}
          {quote?.trim() && (
            <blockquote className="border-l-4 border-brand-red bg-[#F3FAF3] px-4 py-3 text-[16.5px] font-semibold italic text-[#141715]">
              “{quote.trim()}”
            </blockquote>
          )}
        </div>
      )}

      {/* Bottom Status Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#c3c4c7] bg-[#f6f7f7] px-3 py-1.5 text-[12px] text-[#50575e]">
        <div className="flex items-center gap-3">
          <span>
            {t("Words:", "শব্দ সংখ্যা:")} <strong>{fmtNum(stats.words)}</strong>
          </span>
          <span>
            {t("Characters:", "অক্ষর:")} <strong>{fmtNum(stats.chars)}</strong>
          </span>
        </div>
        {pasteAsPlainText ? (
          <span className="bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-brand-green-deep">
            {t("Paste as Plain Text ON", "প্লেইন টেক্সট পেস্ট চালু আছে")}
          </span>
        ) : (
          <span>{t("Classic Rich Editor", "WordPress ক্লাসিক এডিটর")}</span>
        )}
      </div>

      {/* Keyboard Shortcuts Help Modal */}
      {helpModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setHelpModalOpen(false)}
        >
          <div
            className="w-full max-w-[440px] border border-[#c3c4c7] bg-white shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#c3c4c7] px-4 py-3">
              <h3 className="text-[16px] font-bold text-[#1d2327]">
                {t("Keyboard Shortcuts", "কীবোর্ড শর্টকাট")}
              </h3>
              <button
                type="button"
                onClick={() => setHelpModalOpen(false)}
                className="cursor-pointer px-1.5 text-[18px] text-[#50575e] hover:text-brand-red"
              >
                ✕
              </button>
            </div>
            <div className="divide-y divide-slate-100 p-4 text-[13.5px]">
              {KEYBOARD_SHORTCUTS.map((item) => (
                <div
                  key={item.keys}
                  className="flex items-center justify-between py-2"
                >
                  <span className="text-[#3c434a]">
                    {lang === "en" ? item.actionEn : item.actionBn}
                  </span>
                  <kbd className="border border-slate-300 bg-slate-100 px-2 py-0.5 font-mono text-[12px] font-semibold text-[#1d2327]">
                    {item.keys}
                  </kbd>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
