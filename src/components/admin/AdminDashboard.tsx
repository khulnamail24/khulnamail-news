"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type DragEvent,
  type KeyboardEvent,
} from "react";
import {
  AdminLangToggle,
  useAdminLang,
} from "@/components/admin/AdminLangContext";
import AdsManagerPanel from "@/components/admin/AdsManagerPanel";
import CategoriesNavPanel from "@/components/admin/CategoriesNavPanel";
import CelebrationSettingCard from "@/components/admin/CelebrationSettingCard";
import ClassicRichEditor, {
  type InlineMediaAsset,
} from "@/components/admin/ClassicRichEditor";
import DraggableMetabox, {
  ALL_EDITOR_BOX_IDS,
  METABOX_DRAG_MIME,
  readDraggedBoxId,
  type EditorBoxId,
  type EditorColumnId,
} from "@/components/admin/DraggableMetabox";
import HeadlinesManagerPanel from "@/components/admin/HeadlinesManagerPanel";
import MultimediaPanel from "@/components/admin/MultimediaPanel";
import ReorderPanel from "@/components/admin/ReorderPanel";
import UsersManagerPanel from "@/components/admin/UsersManagerPanel";
import {
  ADMIN_CATEGORIES,
  type AdminCategoryOption,
  ADMIN_KHULNA_DISTRICTS,
  ADMIN_SECTIONS,
  isTopNewsCategory,
  normalizeCategories,
  QUICK_TAGS,
  TOP_NEWS_CATEGORY,
  formatBytes,
  slugifyHeadline,
} from "@/lib/adminConstants";
import { parseJsonSafe, uploadImageSmart } from "@/lib/clientUpload";
import {
  extractParagraphsFromHtml,
  paragraphsToHtml,
  sanitizeArticleHtml,
} from "@/lib/sanitizeHtml";

type AdminView =
  | "dashboard"
  | "posts"
  | "editor"
  | "categories"
  | "reorder"
  | "headlines"
  | "shorts"
  | "photos"
  | "videos"
  | "ads"
  | "media"
  | "users";
type PostStatusFilter = "all" | "published" | "draft";

interface AdminArticle {
  _id?: string;
  slug: string;
  secondaryTitle?: string;
  title: string;
  category: string;
  categories?: string[];
  categoryHref: string;
  district?: string;
  section: string;
  image: string;
  imageFileId?: string;
  imageAlt?: string;
  caption?: string;
  reporter?: string;
  publishedAt?: string;
  paragraphs?: string[];
  contentHtml?: string;
  quote?: string;
  tags: string[];
  isPublished: boolean;
  homeOrder?: number;
  categoryOrder?: number;
  createdAt?: string;
  updatedAt?: string;
}

interface ArticleCounts {
  total: number;
  published: number;
  draft: number;
}

interface MediaItem {
  fileId: string;
  name: string;
  url: string;
  thumbnailUrl: string;
  width: number;
  height: number;
  size: number;
  createdAt: string;
}

interface HealthStatus {
  ok: boolean;
  mongodb: { connected: boolean; dbName?: string; error?: string };
  imagekit: { configured: boolean; reachable: boolean; error?: string };
}

interface Notice {
  type: "success" | "error";
  text: string;
}

interface EditorFormState {
  originalSlug: string | null;
  secondaryTitle: string;
  title: string;
  slug: string;
  slugEditedManually: boolean;
  body: string;
  contentHtml: string;
  quote: string;
  reporter: string;
  category: string;
  categories: string[];
  categoryHref: string;
  district: string;
  section: string;
  image: string;
  imageFileId: string;
  caption: string;
  tags: string[];
  isPublished: boolean;
}

const LAST_REPORTER_KEY = "khulnamail-last-reporter";
const SAVED_REPORTERS_KEY = "khulnamail-saved-reporters";
const SAVED_CAPTIONS_KEY = "khulnamail-saved-captions";
const UNSAVED_DRAFT_KEY = "khulnamail-unsaved-draft";
const EDITOR_LAYOUT_KEY = "khulnamail-editor-metabox-layout";

interface EditorLayoutState {
  left: EditorBoxId[];
  right: EditorBoxId[];
  collapsed: Partial<Record<EditorBoxId, boolean>>;
}

const DEFAULT_EDITOR_LAYOUT: EditorLayoutState = {
  left: ["quote"],
  right: ["publish", "author", "categories", "featuredImage", "tags"],
  collapsed: {},
};

function sanitizeEditorLayout(raw: unknown): EditorLayoutState {
  if (!raw || typeof raw !== "object") return DEFAULT_EDITOR_LAYOUT;
  const obj = raw as {
    left?: unknown;
    right?: unknown;
    collapsed?: unknown;
  };
  const validSet = new Set<EditorBoxId>(ALL_EDITOR_BOX_IDS);
  const placed = new Set<EditorBoxId>();
  const left: EditorBoxId[] = [];
  const right: EditorBoxId[] = [];

  if (Array.isArray(obj.left)) {
    for (const item of obj.left) {
      if (
        typeof item === "string" &&
        validSet.has(item as EditorBoxId) &&
        !placed.has(item as EditorBoxId)
      ) {
        const id = item as EditorBoxId;
        placed.add(id);
        left.push(id);
      }
    }
  }

  if (Array.isArray(obj.right)) {
    for (const item of obj.right) {
      if (
        typeof item === "string" &&
        validSet.has(item as EditorBoxId) &&
        !placed.has(item as EditorBoxId)
      ) {
        const id = item as EditorBoxId;
        placed.add(id);
        right.push(id);
      }
    }
  }

  // Ensure every metabox appears exactly once even if new boxes were added later
  for (const id of ALL_EDITOR_BOX_IDS) {
    if (placed.has(id)) continue;
    if (DEFAULT_EDITOR_LAYOUT.left.includes(id)) {
      left.push(id);
    } else {
      right.push(id);
    }
  }

  const collapsed: Partial<Record<EditorBoxId, boolean>> = {};
  if (obj.collapsed && typeof obj.collapsed === "object") {
    const colMap = obj.collapsed as Record<string, unknown>;
    for (const id of ALL_EDITOR_BOX_IDS) {
      if (colMap[id] === true) collapsed[id] = true;
    }
  }

  return { left, right, collapsed };
}

function readEditorLayout(): EditorLayoutState {
  if (typeof window === "undefined") return DEFAULT_EDITOR_LAYOUT;
  try {
    const raw = window.localStorage.getItem(EDITOR_LAYOUT_KEY);
    if (!raw) return DEFAULT_EDITOR_LAYOUT;
    return sanitizeEditorLayout(JSON.parse(raw));
  } catch {
    return DEFAULT_EDITOR_LAYOUT;
  }
}

function writeEditorLayout(layout: EditorLayoutState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(EDITOR_LAYOUT_KEY, JSON.stringify(layout));
  } catch {
    // Ignore storage errors
  }
}

function writeLastReporter(value: string): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(LAST_REPORTER_KEY, value);
  } catch {
    // Ignore storage quota or privacy restrictions
  }
}

function readSavedReporterHistory(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(SAVED_REPORTERS_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item): item is string => typeof item === "string")
      .map((item) => item.trim())
      .filter(Boolean);
  } catch {
    return [];
  }
}

function addSavedReporterHistory(value: string): string[] {
  const trimmed = value.trim();
  const current = readSavedReporterHistory();
  if (!trimmed) return current;
  const next = [trimmed, ...current.filter((item) => item !== trimmed)].slice(0, 25);
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(SAVED_REPORTERS_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
  }
  return next;
}

function readSavedCaptionHistory(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(SAVED_CAPTIONS_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item): item is string => typeof item === "string")
      .map((item) => item.trim())
      .filter(Boolean);
  } catch {
    return [];
  }
}

function addSavedCaptionHistory(value: string): string[] {
  const trimmed = value.trim();
  const current = readSavedCaptionHistory();
  if (!trimmed) return current;
  const next = [trimmed, ...current.filter((item) => item !== trimmed)].slice(0, 25);
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(SAVED_CAPTIONS_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
  }
  return next;
}

const EMPTY_FORM: EditorFormState = {
  originalSlug: null,
  secondaryTitle: "",
  title: "",
  slug: "",
  slugEditedManually: false,
  body: "",
  contentHtml: "",
  quote: "",
  reporter: "",
  category: "",
  categories: [],
  categoryHref: "",
  district: ADMIN_KHULNA_DISTRICTS[0],
  section: "general",
  image: "",
  imageFileId: "",
  caption: "",
  tags: [],
  isPublished: true,
};

function mapUniqueEditorCategories(
  items?: Array<{
    name?: string;
    href?: string;
    showInEditor?: boolean;
    isActive?: boolean;
  }>
): AdminCategoryOption[] {
  const seen = new Set<string>();
  const result: AdminCategoryOption[] = [];
  for (const item of items ?? []) {
    if (!item.isActive || item.showInEditor === false) continue;
    const label = (item.name ?? "").trim();
    if (!label || seen.has(label)) continue;
    seen.add(label);
    result.push({ label, href: item.href ?? "" });
  }
  return result;
}

export default function AdminDashboard() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const { lang, t, fmtNum, fmtDate } = useAdminLang();
  const hasLoadedRef = useRef(false);

  const authChecking = status === "loading" || status === "unauthenticated";
  const adminUser = session?.user?.email || "admin@gmail.com";
  const currentUserId = session?.user?.id || "";
  const userRole = session?.user?.role || "admin";
  const roleLabel =
    userRole === "admin"
      ? t("Admin", "অ্যাডমিন")
      : userRole === "editor"
        ? t("Editor", "সম্পাদক")
        : t("Reporter", "প্রতিবেদক");

  const [view, setView] = useState<AdminView>("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [notice, setNotice] = useState<Notice | null>(null);

  // Articles state
  const [articles, setArticles] = useState<AdminArticle[]>([]);
  const [counts, setCounts] = useState<ArticleCounts>({
    total: 0,
    published: 0,
    draft: 0,
  });
  const [articlesLoading, setArticlesLoading] = useState(false);
  const [statusFilter, setStatusFilter] = useState<PostStatusFilter>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [deletingSlug, setDeletingSlug] = useState<string | null>(null);
  const [togglingSlug, setTogglingSlug] = useState<string | null>(null);

  // Media state
  const [mediaFiles, setMediaFiles] = useState<MediaItem[]>([]);
  const [mediaLoading, setMediaLoading] = useState(false);
  const [mediaUploading, setMediaUploading] = useState(false);
  const [deletingFileId, setDeletingFileId] = useState<string | null>(null);
  const [mediaPickerOpen, setMediaPickerOpen] = useState(false);
  const [mediaPickerMode, setMediaPickerMode] = useState<"featured" | "inline">(
    "featured"
  );
  const [modalMediaSearch, setModalMediaSearch] = useState("");
  const [modalMediaResults, setModalMediaResults] = useState<
    MediaItem[] | null
  >(null);
  const [modalMediaSearching, setModalMediaSearching] = useState(false);
  const [mediaPageSearch, setMediaPageSearch] = useState("");
  const [modalUploading, setModalUploading] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null);

  // Health state
  const [health, setHealth] = useState<HealthStatus | null>(null);

  // Live categories (synced with /admin Categories & Navbar manager)
  const [editorCategories, setEditorCategories] =
    useState<AdminCategoryOption[]>(ADMIN_CATEGORIES);

  // Editor state
  const [form, setForm] = useState<EditorFormState>(EMPTY_FORM);
  const [savedReporters, setSavedReporters] = useState<string[]>([]);
  const [savedCaptions, setSavedCaptions] = useState<string[]>([]);
  const [editorKey, setEditorKey] = useState(1);
  const [tagInput, setTagInput] = useState("");
  const [saving, setSaving] = useState(false);
  const [loadingArticleBody, setLoadingArticleBody] = useState(false);
  const [imageUploading, setImageUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [editorLayout, setEditorLayout] = useState<EditorLayoutState>(
    DEFAULT_EDITOR_LAYOUT
  );
  const [draggingBoxId, setDraggingBoxId] = useState<EditorBoxId | null>(null);
  const [dropTarget, setDropTarget] = useState<{
    column: EditorColumnId;
    index: number;
  } | null>(null);

  const inlineMediaCallbackRef = useRef<((asset: InlineMediaAsset) => void) | null>(
    null
  );
  const featuredInputRef = useRef<HTMLInputElement | null>(null);
  const mediaPageInputRef = useRef<HTMLInputElement | null>(null);
  const modalUploadInputRef = useRef<HTMLInputElement | null>(null);

  const showNotice = useCallback((type: "success" | "error", text: string) => {
    setNotice({ type, text });
  }, []);

  // Auto-hide notice after 5s
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), 5000);
    return () => clearTimeout(timer);
  }, [notice]);

  // Restore saved author title & caption history (for datalist suggestions only) & metabox layout
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSavedReporters(readSavedReporterHistory());
      setSavedCaptions(readSavedCaptionHistory());
      setEditorLayout(readEditorLayout());
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const captionSuggestions = useMemo(() => {
    const seen = new Set<string>();
    const list: string[] = [];
    for (const candidate of [
      ...savedCaptions,
      ...articles.map((item) => item.caption ?? ""),
    ]) {
      const trimmed = candidate.trim();
      if (!trimmed || seen.has(trimmed)) continue;
      seen.add(trimmed);
      list.push(trimmed);
    }
    return list;
  }, [articles, savedCaptions]);

  const authorSuggestions = useMemo(() => {
    const seen = new Set<string>();
    const list: string[] = [];
    for (const candidate of [
      ...savedReporters,
      ...articles.map((item) => item.reporter ?? ""),
    ]) {
      const trimmed = candidate.trim();
      if (!trimmed || seen.has(trimmed)) continue;
      seen.add(trimmed);
      list.push(trimmed);
    }
    return list;
  }, [articles, savedReporters]);

  const loadArticles = useCallback(
    async (opts?: {
      status?: PostStatusFilter;
      category?: string;
      q?: string;
    }) => {
      const targetStatus = opts?.status ?? statusFilter;
      const targetCategory = opts?.category ?? categoryFilter;
      const targetQ = opts?.q ?? searchQuery;

      setArticlesLoading(true);
      try {
        const params = new URLSearchParams();
        params.set("status", targetStatus);
        params.set("limit", "250");
        params.set("fields", "summary");
        if (targetCategory) params.set("category", targetCategory);
        if (targetQ.trim()) params.set("q", targetQ.trim());

        const res = await fetch(`/api/articles?${params.toString()}`, {
          cache: "no-store",
        });
        if (res.status === 401) {
          router.replace("/admin/login");
          return;
        }
        const data = await parseJsonSafe<{
          articles?: AdminArticle[];
          counts?: ArticleCounts;
          error?: string;
        }>(res);
        if (!res.ok) {
          showNotice("error", data?.error || "সংবাদ তালিকা লোড করা যায়নি।");
          return;
        }
        setArticles(data?.articles ?? []);
        if (data?.counts) {
          setCounts(data.counts);
        }
      } catch {
        showNotice("error", "সার্ভারের সাথে সংযোগ বিচ্ছিন্ন হয়েছে।");
      } finally {
        setArticlesLoading(false);
      }
    },
    [categoryFilter, router, searchQuery, showNotice, statusFilter]
  );

  const loadLiveCategories = useCallback(async () => {
    try {
      const res = await fetch("/api/categories?status=all", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as {
        items?: Array<{
          name: string;
          href: string;
          showInEditor: boolean;
          isActive: boolean;
        }>;
      };
      const mapped = mapUniqueEditorCategories(data.items);
      if (mapped.length > 0) {
        setEditorCategories(mapped);
      }
    } catch {
      // Keep default fallback
    }
  }, []);

  const loadMedia = useCallback(
    async (query?: string) => {
      setMediaLoading(true);
      try {
        const params = new URLSearchParams({ limit: "60" });
        const trimmed = (query ?? "").trim();
        if (trimmed) {
          params.set("q", trimmed);
        }
        const res = await fetch(`/api/media?${params.toString()}`, {
          cache: "no-store",
        });
        if (res.status === 401) {
          router.replace("/admin/login");
          return;
        }
        const data = (await res.json()) as {
          files?: MediaItem[];
          error?: string;
        };
        if (!res.ok) {
          showNotice("error", data.error || "মিডিয়া লাইব্রেরি লোড করা যায়নি।");
          return;
        }
        setMediaFiles(data.files ?? []);
      } catch {
        showNotice("error", "মিডিয়া লাইব্রেরি আনতে সমস্যা হয়েছে।");
      } finally {
        setMediaLoading(false);
      }
    },
    [router, showNotice]
  );

  const searchModalMedia = useCallback(
    async (query: string) => {
      const trimmed = query.trim();
      if (!trimmed) {
        setModalMediaResults(null);
        setModalMediaSearching(false);
        return;
      }
      setModalMediaSearching(true);
      try {
        const params = new URLSearchParams({ limit: "60", q: trimmed });
        const res = await fetch(`/api/media?${params.toString()}`, {
          cache: "no-store",
        });
        if (res.status === 401) {
          router.replace("/admin/login");
          return;
        }
        const data = (await res.json()) as {
          files?: MediaItem[];
          error?: string;
        };
        if (!res.ok) {
          showNotice("error", data.error || "ছবি খোঁজার সময় সমস্যা হয়েছে।");
          return;
        }
        setModalMediaResults(data.files ?? []);
      } catch {
        showNotice("error", "ছবি খোঁজার সময় সংযোগ বিচ্ছিন্ন হয়েছে।");
      } finally {
        setModalMediaSearching(false);
      }
    },
    [router, showNotice]
  );

  useEffect(() => {
    if (!mediaPickerOpen) return;
    const trimmed = modalMediaSearch.trim();
    if (!trimmed) {
      const clearTimer = window.setTimeout(() => {
        setModalMediaResults(null);
        setModalMediaSearching(false);
      }, 0);
      return () => window.clearTimeout(clearTimer);
    }
    const timer = window.setTimeout(() => {
      void searchModalMedia(trimmed);
    }, 350);
    return () => window.clearTimeout(timer);
  }, [mediaPickerOpen, modalMediaSearch, searchModalMedia]);

  const displayedModalMedia = useMemo(() => {
    const trimmed = modalMediaSearch.trim();
    if (!trimmed) return mediaFiles;
    if (modalMediaResults !== null) return modalMediaResults;
    const lower = trimmed.toLowerCase();
    return mediaFiles.filter(
      (file) =>
        file.name.toLowerCase().includes(lower) ||
        file.url.toLowerCase().includes(lower)
    );
  }, [mediaFiles, modalMediaResults, modalMediaSearch]);

  function closeMediaPicker() {
    setMediaPickerOpen(false);
    setModalMediaSearch("");
    setModalMediaResults(null);
    setModalMediaSearching(false);
  }

  // Enforce NextAuth session and load initial dashboard data once authenticated
  useEffect(() => {
    if (status === "unauthenticated") {
      router.replace("/admin/login");
      return;
    }

    if (status !== "authenticated" || hasLoadedRef.current) {
      return;
    }

    hasLoadedRef.current = true;
    let active = true;

    async function loadInitialData() {
      const [articlesRes, healthRes, catsRes] = await Promise.allSettled([
        fetch("/api/articles?status=all&limit=250&fields=summary", {
          cache: "no-store",
        }),
        fetch("/api/health", { cache: "no-store" }),
        fetch("/api/categories?status=all", { cache: "no-store" }),
      ]);

      if (!active) return;

      if (articlesRes.status === "fulfilled") {
        if (articlesRes.value.status === 401) {
          router.replace("/admin/login");
          return;
        }
        if (articlesRes.value.ok) {
          const articlesData = await parseJsonSafe<{
            articles?: AdminArticle[];
            counts?: ArticleCounts;
          }>(articlesRes.value);
          setArticles(articlesData?.articles ?? []);
          if (articlesData?.counts) setCounts(articlesData.counts);
        }
      }

      if (healthRes.status === "fulfilled") {
        const healthData = await parseJsonSafe<HealthStatus>(healthRes.value);
        if (healthData) setHealth(healthData);
      }

      if (catsRes.status === "fulfilled" && catsRes.value.ok) {
        const catsData = await parseJsonSafe<{
          items?: Array<{
            name: string;
            href: string;
            showInEditor: boolean;
            isActive: boolean;
          }>;
        }>(catsRes.value);
        const mapped = mapUniqueEditorCategories(catsData?.items);
        if (mapped.length > 0) {
          setEditorCategories(mapped);
        }
      }
    }

    void loadInitialData();
    return () => {
      active = false;
    };
  }, [router, status]);

  function openNewPostEditor() {
    setForm({ ...EMPTY_FORM });
    setEditorKey((prev) => prev + 1);
    setTagInput("");
    setView("editor");
    setSidebarOpen(false);
  }

  function openEditPostEditor(article: AdminArticle) {
    const matchedCat =
      editorCategories.find((c) => c.label === article.category) ??
      editorCategories[0] ??
      ADMIN_CATEGORIES[0];

    const hasBody =
      Boolean(article.contentHtml?.trim()) ||
      (Array.isArray(article.paragraphs) && article.paragraphs.length > 0);

    const initialHtml = hasBody
      ? article.contentHtml?.trim()
        ? article.contentHtml
        : paragraphsToHtml(article.paragraphs ?? [])
      : "";

    const rawCategories = normalizeCategories(
      article.categories,
      article.category
    );
    const shouldIncludeTop =
      (article.section === "lead" || article.section === "featured") &&
      !rawCategories.some((c) => isTopNewsCategory(c));
    const initialCategories = shouldIncludeTop
      ? [TOP_NEWS_CATEGORY, ...rawCategories]
      : rawCategories.length > 0
        ? rawCategories
        : [matchedCat.label];
    const primaryLabel =
      initialCategories.find((c) => !isTopNewsCategory(c)) ??
      initialCategories[0];
    const primaryCat =
      editorCategories.find((c) => c.label === primaryLabel) ?? matchedCat;

    setForm({
      originalSlug: article.slug,
      secondaryTitle: article.secondaryTitle ?? "",
      title: article.title,
      slug: article.slug,
      slugEditedManually: true,
      body: (article.paragraphs ?? []).join("\n\n"),
      contentHtml: initialHtml,
      quote: article.quote ?? "",
      reporter: article.reporter ?? "",
      category: primaryCat.label,
      categories: initialCategories,
      categoryHref: article.categoryHref || primaryCat.href,
      district: article.district || ADMIN_KHULNA_DISTRICTS[0],
      section: article.section || "general",
      image: article.image || "",
      imageFileId: article.imageFileId || "",
      caption: article.caption || "",
      tags: Array.isArray(article.tags) ? article.tags : [],
      isPublished: article.isPublished,
    });
    setEditorKey((prev) => prev + 1);
    setTagInput("");
    setView("editor");
    setSidebarOpen(false);

    // Fetch full article body on demand when opened from summary list
    if (!hasBody) {
      setLoadingArticleBody(true);
      void fetch(`/api/articles/${encodeURIComponent(article.slug)}`, {
        cache: "no-store",
      })
        .then(async (res) => {
          if (res.status === 401) {
            router.replace("/admin/login");
            return;
          }
          const data = await parseJsonSafe<{
            article?: AdminArticle;
            error?: string;
          }>(res);
          if (!res.ok || !data?.article) {
            showNotice(
              "error",
              data?.error || "সংবাদের পূর্ণ বিবরণ লোড করা যায়নি।"
            );
            return;
          }
          const full = data.article;
          const loadedHtml = full.contentHtml?.trim()
            ? full.contentHtml
            : paragraphsToHtml(full.paragraphs ?? []);

          setForm((prev) =>
            prev.originalSlug === article.slug
              ? {
                  ...prev,
                  body: (full.paragraphs ?? []).join("\n\n"),
                  contentHtml: loadedHtml,
                  secondaryTitle: full.secondaryTitle ?? prev.secondaryTitle,
                  quote: full.quote ?? prev.quote,
                  reporter: full.reporter ?? prev.reporter,
                }
              : prev
          );
          setEditorKey((prev) => prev + 1);
        })
        .catch(() => {
          showNotice("error", "সংবাদের পূর্ণ বিবরণ আনতে সমস্যা হয়েছে।");
        })
        .finally(() => {
          setLoadingArticleBody(false);
        });
    }
  }

  async function handleLogout() {
    await signOut({ redirect: false });
    router.replace("/admin/login");
    router.refresh();
  }

  async function uploadFileToImageKit(file: File): Promise<MediaItem | null> {
    const result = await uploadImageSmart(file, "/khulnamail/news");
    if (!result.ok) {
      if (result.unauthorized) {
        router.replace("/admin/login");
        return null;
      }
      showNotice("error", result.error);
      return null;
    }

    const item: MediaItem = {
      fileId: result.data.fileId,
      name: result.data.name,
      url: result.data.url,
      thumbnailUrl: result.data.thumbnailUrl,
      width: result.data.width,
      height: result.data.height,
      size: result.data.size,
      createdAt: new Date().toISOString(),
    };
    setMediaFiles((prev) => [item, ...prev]);
    return item;
  }

  async function handleFeaturedUpload(file: File | undefined) {
    if (!file) return;
    setImageUploading(true);
    try {
      const uploaded = await uploadFileToImageKit(file);
      if (uploaded) {
        setForm((prev) => ({
          ...prev,
          image: uploaded.url,
          imageFileId: uploaded.fileId,
        }));
        showNotice("success", "ছবিটি ImageKit-এ সফলভাবে আপলোড হয়েছে!");
      }
    } catch {
      showNotice("error", "ছবি আপলোডের সময় ত্রুটি ঘটেছে। আবার চেষ্টা করুন।");
    } finally {
      setImageUploading(false);
      if (featuredInputRef.current) featuredInputRef.current.value = "";
    }
  }

  async function handleMediaLibraryUpload(file: File | undefined) {
    if (!file) return;
    setMediaUploading(true);
    try {
      const uploaded = await uploadFileToImageKit(file);
      if (uploaded) {
        showNotice("success", "নতুন ছবি মিডিয়া লাইব্রেরিতে যুক্ত হয়েছে।");
      }
    } catch {
      showNotice("error", "ছবি আপলোডের সময় ত্রুটি ঘটেছে। আবার চেষ্টা করুন।");
    } finally {
      setMediaUploading(false);
      if (mediaPageInputRef.current) mediaPageInputRef.current.value = "";
    }
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    if (event.dataTransfer.types.includes(METABOX_DRAG_MIME)) return;
    event.preventDefault();
    setDragActive(false);
    const file = event.dataTransfer.files?.[0];
    if (file) void handleFeaturedUpload(file);
  }

  function updateEditorLayout(
    updater: (prev: EditorLayoutState) => EditorLayoutState
  ) {
    setEditorLayout((prev) => {
      const next = updater(prev);
      writeEditorLayout(next);
      return next;
    });
  }

  function moveBoxInColumn(
    boxId: EditorBoxId,
    column: EditorColumnId,
    delta: -1 | 1
  ) {
    updateEditorLayout((prev) => {
      const list = [...prev[column]];
      const idx = list.indexOf(boxId);
      const nextIdx = idx + delta;
      if (idx === -1 || nextIdx < 0 || nextIdx >= list.length) return prev;
      const [moved] = list.splice(idx, 1);
      list.splice(nextIdx, 0, moved);
      return { ...prev, [column]: list };
    });
  }

  function swapBoxColumn(boxId: EditorBoxId, fromColumn: EditorColumnId) {
    const toColumn: EditorColumnId = fromColumn === "left" ? "right" : "left";
    updateEditorLayout((prev) => ({
      ...prev,
      [fromColumn]: prev[fromColumn].filter((id) => id !== boxId),
      [toColumn]: [...prev[toColumn], boxId],
    }));
  }

  function moveBoxToPosition(
    sourceId: EditorBoxId,
    targetColumn: EditorColumnId,
    targetIndex: number
  ) {
    updateEditorLayout((prev) => {
      const sourceColumn: EditorColumnId = prev.left.includes(sourceId)
        ? "left"
        : "right";
      const nextLeft = prev.left.filter((id) => id !== sourceId);
      const nextRight = prev.right.filter((id) => id !== sourceId);
      const targetList = targetColumn === "left" ? nextLeft : nextRight;

      let insertIdx = Math.max(0, Math.min(targetIndex, targetList.length));
      if (sourceColumn === targetColumn) {
        const oldIdx = prev[sourceColumn].indexOf(sourceId);
        if (oldIdx !== -1 && oldIdx < targetIndex) {
          insertIdx = Math.max(0, targetIndex - 1);
        }
      }
      targetList.splice(insertIdx, 0, sourceId);

      return { ...prev, left: nextLeft, right: nextRight };
    });
    setDraggingBoxId(null);
    setDropTarget(null);
  }

  function toggleBoxCollapse(boxId: EditorBoxId) {
    updateEditorLayout((prev) => ({
      ...prev,
      collapsed: {
        ...prev.collapsed,
        [boxId]: !prev.collapsed[boxId],
      },
    }));
  }

  function resetEditorLayout() {
    setEditorLayout(DEFAULT_EDITOR_LAYOUT);
    if (typeof window !== "undefined") {
      try {
        window.localStorage.removeItem(EDITOR_LAYOUT_KEY);
      } catch {
        // Ignore storage errors
      }
    }
    showNotice(
      "success",
      t("Editor box layout reset to default.", "এডিটর বক্সের লেআউট ডিফল্ট অবস্থায় ফিরিয়ে আনা হয়েছে।")
    );
  }

  function handleMediaSelect(file: MediaItem) {
    if (mediaPickerMode === "inline") {
      inlineMediaCallbackRef.current?.({
        url: file.url,
        alt: form.title || file.name,
        caption: "ছবি: খুলনা মেইল",
      });
      inlineMediaCallbackRef.current = null;
      closeMediaPicker();
      return;
    }

    setForm((prev) => ({
      ...prev,
      image: file.url,
      imageFileId: file.fileId.startsWith("article-") ? "" : file.fileId,
    }));
    closeMediaPicker();
  }

  async function handleModalDirectUpload(file: File | undefined) {
    if (!file) return;
    setModalUploading(true);
    try {
      const uploaded = await uploadFileToImageKit(file);
      if (uploaded) {
        handleMediaSelect(uploaded);
        showNotice(
          "success",
          mediaPickerMode === "inline"
            ? "ছবিটি ImageKit-এ আপলোড করে সংবাদের ভেতরে বসানো হয়েছে!"
            : "ছবিটি ImageKit-এ আপলোড করে ফিচার্ড ইমেজ হিসেবে বসানো হয়েছে!"
        );
      }
    } catch {
      showNotice("error", "ছবি আপলোডের সময় ত্রুটি ঘটেছে। আবার চেষ্টা করুন।");
    } finally {
      setModalUploading(false);
      if (modalUploadInputRef.current) modalUploadInputRef.current.value = "";
    }
  }

  function addTag(raw: string) {
    const clean = raw.replace(/,/g, "").trim();
    if (!clean) return;
    setForm((prev) => {
      if (prev.tags.includes(clean)) return prev;
      return { ...prev, tags: [...prev.tags, clean] };
    });
    setTagInput("");
  }

  function handleTagKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter" || event.key === ",") {
      event.preventDefault();
      addTag(tagInput);
    }
  }

  function removeTag(tag: string) {
    setForm((prev) => ({
      ...prev,
      tags: prev.tags.filter((t) => t !== tag),
    }));
  }

  async function handleSaveArticle(publishOverride?: boolean) {
    const targetPublished =
      typeof publishOverride === "boolean" ? publishOverride : form.isPublished;

    if (imageUploading) {
      showNotice("error", "ছবি আপলোড সম্পন্ন হওয়া পর্যন্ত অপেক্ষা করুন।");
      return;
    }

    if (loadingArticleBody) {
      showNotice("error", "সংবাদের বিবরণ এখনো লোড হচ্ছে। অনুগ্রহ করে অপেক্ষা করুন।");
      return;
    }

    if (!form.title.trim()) {
      showNotice("error", "অনুগ্রহ করে সংবাদের শিরোনাম লিখুন।");
      return;
    }

    const cleanHtml = sanitizeArticleHtml(form.contentHtml);
    const paragraphs = extractParagraphsFromHtml(cleanHtml);
    const hasInlineImage = cleanHtml.includes("<img");

    if (paragraphs.length === 0 && !hasInlineImage) {
      showNotice("error", "অনুগ্রহ করে সংবাদের মূল বিবরণ লিখুন।");
      return;
    }

    if (!form.image.trim()) {
      showNotice(
        "error",
        "অনুগ্রহ করে একটি ফিচার্ড ইমেজ আপলোড করুন অথবা মিডিয়া লাইব্রেরি থেকে বাছুন।"
      );
      return;
    }

    if (form.categories.length === 0) {
      showNotice(
        "error",
        t(
          "Please select at least one category.",
          "অনুগ্রহ করে কমপক্ষে একটি বিভাগ নির্বাচন করুন।"
        )
      );
      return;
    }

    const hasTopCat = form.categories.some((c) => isTopNewsCategory(c));
    const effectiveSection =
      hasTopCat && form.section !== "lead" ? "featured" : form.section;
    const primaryCategory =
      form.categories.find((c) => !isTopNewsCategory(c)) ?? form.categories[0];
    const primaryHref =
      editorCategories.find((c) => c.label === primaryCategory)?.href ??
      form.categoryHref;

    const payload = {
      secondaryTitle: form.secondaryTitle.trim() || null,
      title: form.title.trim(),
      slug: form.originalSlug
        ? undefined
        : form.slug.trim() || slugifyHeadline(form.title) || undefined,
      category: primaryCategory,
      categories: form.categories,
      categoryHref: primaryHref,
      district: form.categories.includes("খুলনাঞ্চল") ? form.district : null,
      section: effectiveSection,
      ...(form.originalSlug &&
      effectiveSection !== "lead" &&
      effectiveSection !== "featured"
        ? { homeOrder: null }
        : {}),
      image: form.image.trim(),
      imageFileId: form.imageFileId.trim() || null,
      imageAlt: form.title.trim(),
      caption: form.caption.trim(),
      reporter: form.reporter.trim() || "নিজস্ব প্রতিবেদক, খুলনা",
      paragraphs: paragraphs.length > 0 ? paragraphs : [form.title.trim()],
      contentHtml: cleanHtml,
      quote: form.quote.trim() || null,
      tags: form.tags.length > 0 ? form.tags : [form.category],
      isPublished: targetPublished,
    };

    setSaving(true);
    try {
      const isEditing = Boolean(form.originalSlug);
      const endpoint = isEditing
        ? `/api/articles/${encodeURIComponent(form.originalSlug as string)}`
        : "/api/articles";
      const method = isEditing ? "PATCH" : "POST";

      const controller = new AbortController();
      const timeoutId = window.setTimeout(() => controller.abort(), 25000);
      let res: Response;
      try {
        res = await fetch(endpoint, {
          method,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
          signal: controller.signal,
        });
      } finally {
        window.clearTimeout(timeoutId);
      }

      if (res.status === 401) {
        try {
          window.localStorage.setItem(UNSAVED_DRAFT_KEY, JSON.stringify(form));
        } catch {
          // Ignore storage restrictions
        }
        showNotice(
          "error",
          "আপনার লগইন সেশন শেষ হয়ে গেছে। আবার লগইন করে পোস্ট করুন।"
        );
        router.replace("/admin/login");
        return;
      }

      if (res.status === 413) {
        showNotice(
          "error",
          "পোস্টের আকার সার্ভার সীমার (৪.৫ MB) চেয়ে বড়। লেখার ভেতরে সরাসরি পেস্ট করা ছবি সরিয়ে Add Media ব্যবহার করুন।"
        );
        return;
      }

      const data = await parseJsonSafe<{
        article?: AdminArticle;
        error?: string;
      }>(res);

      if (!res.ok || !data?.article) {
        showNotice(
          "error",
          data?.error ||
            (res.status === 504
              ? "সার্ভার থেকে উত্তর আসতে বেশি সময় লেগেছে (Timeout)। অনুগ্রহ করে আবার চেষ্টা করুন।"
              : "সংবাদ সংরক্ষণ ব্যর্থ হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।")
        );
        return;
      }

      const savedArticle = data.article;
      const trimmedReporter = form.reporter.trim();
      if (trimmedReporter) {
        writeLastReporter(trimmedReporter);
        setSavedReporters(addSavedReporterHistory(trimmedReporter));
      }
      const trimmedCaption = form.caption.trim();
      if (trimmedCaption) {
        setSavedCaptions(addSavedCaptionHistory(trimmedCaption));
      }

      try {
        window.localStorage.removeItem(UNSAVED_DRAFT_KEY);
      } catch {
        // Ignore storage errors
      }

      // Optimistically update articles list & counts immediately
      setArticles((prev) => {
        const idx = prev.findIndex((a) => a.slug === form.originalSlug || a.slug === savedArticle.slug);
        if (idx === -1) {
          return [savedArticle, ...prev];
        }
        const next = [...prev];
        next[idx] = { ...next[idx], ...savedArticle };
        return next;
      });
      if (!isEditing) {
        setCounts((prev) => ({
          total: prev.total + 1,
          published: prev.published + (savedArticle.isPublished ? 1 : 0),
          draft: prev.draft + (savedArticle.isPublished ? 0 : 1),
        }));
      }

      setForm((prev) => ({
        ...prev,
        originalSlug: savedArticle.slug,
        slug: savedArticle.slug,
        slugEditedManually: true,
        reporter: savedArticle.reporter ?? prev.reporter,
        isPublished: savedArticle.isPublished,
      }));

      showNotice(
        "success",
        isEditing
          ? "সংবাদটি সফলভাবে আপডেট হয়েছে!"
          : targetPublished
            ? "সংবাদটি সফলভাবে প্রকাশিত হয়েছে!"
            : "সংবাদটি খসড়া হিসেবে সংরক্ষিত হয়েছে!"
      );

      void loadArticles();
    } catch (error) {
      const isTimeout = error instanceof Error && error.name === "AbortError";
      showNotice(
        "error",
        isTimeout
          ? "সংবাদ প্রকাশ করতে বেশি সময় লেগেছে (Timeout)। আপনার ইন্টারনেট সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।"
          : "সংবাদ সংরক্ষণের সময় সার্ভার ত্রুটি ঘটেছে। অনুগ্রহ করে আবার চেষ্টা করুন।"
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleStatus(article: AdminArticle) {
    const nextPublished = !article.isPublished;
    setTogglingSlug(article.slug);
    try {
      const res = await fetch(
        `/api/articles/${encodeURIComponent(article.slug)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ isPublished: nextPublished }),
        }
      );
      if (res.status === 401) {
        router.replace("/admin/login");
        return;
      }
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        showNotice("error", data.error || "সংবাদের অবস্থা পরিবর্তন করা যায়নি।");
        return;
      }
      showNotice(
        "success",
        nextPublished
          ? "সংবাদটি সফলভাবে প্রকাশ করা হয়েছে।"
          : "সংবাদটি খসড়া হিসেবে সরিয়ে নেওয়া হয়েছে।"
      );
      await loadArticles();
    } catch {
      showNotice("error", "অবস্থা পরিবর্তনের সময় সার্ভার ত্রুটি ঘটেছে।");
    } finally {
      setTogglingSlug(null);
    }
  }

  async function handleDeleteMedia(file: MediaItem) {
    const confirmed = window.confirm(
      `আপনি কি নিশ্চিতভাবে "${file.name}" ছবিটি ImageKit থেকে মুছে ফেলতে চান?`
    );
    if (!confirmed) return;

    setDeletingFileId(file.fileId);
    try {
      const res = await fetch(
        `/api/media?fileId=${encodeURIComponent(file.fileId)}`,
        { method: "DELETE" }
      );
      if (res.status === 401) {
        router.replace("/admin/login");
        return;
      }
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        showNotice("error", data.error || "ছবিটি মুছে ফেলা যায়নি।");
        return;
      }
      setMediaFiles((prev) => prev.filter((item) => item.fileId !== file.fileId));
      if (form.imageFileId === file.fileId) {
        setForm((prev) => ({ ...prev, image: "", imageFileId: "" }));
      }
      showNotice("success", "ছবিটি ImageKit থেকে সফলভাবে মুছে ফেলা হয়েছে।");
    } catch {
      showNotice("error", "ছবি মুছতে সার্ভার ত্রুটি ঘটেছে।");
    } finally {
      setDeletingFileId(null);
    }
  }

  async function handleDeleteArticle(article: AdminArticle) {
    const confirmed = window.confirm(
      `আপনি কি নিশ্চিতভাবে "${article.title}" সংবাদটি মুছে ফেলতে চান?`
    );
    if (!confirmed) return;

    setDeletingSlug(article.slug);
    try {
      const res = await fetch(
        `/api/articles/${encodeURIComponent(article.slug)}`,
        { method: "DELETE" }
      );
      if (res.status === 401) {
        router.replace("/admin/login");
        return;
      }
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        showNotice("error", data.error || "সংবাদ মুছে ফেলা যায়নি।");
        return;
      }
      showNotice("success", "সংবাদটি সফলভাবে মুছে ফেলা হয়েছে।");
      if (form.originalSlug === article.slug) {
        setForm(EMPTY_FORM);
      }
      await loadArticles();
    } catch {
      showNotice("error", "সংবাদ মুছতে সমস্যা হয়েছে।");
    } finally {
      setDeletingSlug(null);
    }
  }

  async function handleCopyUrl(url: string) {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedUrl(url);
      setTimeout(() => setCopiedUrl(null), 2000);
    } catch {
      showNotice("error", "লিঙ্ক কপি করা যায়নি।");
    }
  }

  if (authChecking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f0f0f1]">
        <div className="flex flex-col items-center gap-3 text-center">
          <div className="h-9 w-9 animate-spin border-4 border-brand-green border-t-transparent" />
          <p className="text-[15px] font-semibold text-[#1d2327]">
            {t("Verifying admin session...", "অ্যাডমিন প্যানেল যাচাই হচ্ছে...")}
          </p>
        </div>
      </div>
    );
  }

  const navItems: Array<{ id: AdminView; label: string; icon: string }> = [
    { id: "dashboard", label: t("Dashboard", "ড্যাশবোর্ড"), icon: "⌂" },
    { id: "posts", label: t("All Posts", "সব সংবাদ"), icon: "▤" },
    { id: "editor", label: t("Add New", "নতুন যোগ করুন"), icon: "＋" },
    {
      id: "categories",
      label: t("Categories & Navbar", "ক্যাটাগরি ও নেভবার"),
      icon: "☰",
    },
    { id: "reorder", label: t("Reorder", "রিঅর্ডার"), icon: "⇅" },
    { id: "headlines", label: t("Headlines", "শিরোনাম"), icon: "⚡" },
    { id: "shorts", label: t("Shorts", "শর্টস"), icon: "▶" },
    { id: "photos", label: t("Photos", "ফটো"), icon: "⊞" },
    { id: "videos", label: t("Videos", "ভিডিও"), icon: "▷" },
    { id: "ads", label: t("Ads", "বিজ্ঞাপন"), icon: "◫" },
    { id: "media", label: t("Media Library", "মিডিয়া লাইব্রেরি"), icon: "▣" },
    ...(userRole === "admin"
      ? [{ id: "users" as const, label: t("Users", "ইউজার"), icon: "👤" }]
      : []),
  ];

  return (
    <div className="flex min-h-screen flex-col bg-[#f0f0f1] text-[#1d2327]">
      {/* Top Classic WordPress Admin Bar */}
      <header className="sticky top-0 z-40 flex h-[48px] items-center justify-between bg-[#1d2327] px-3 text-white shadow-sm sm:px-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setSidebarOpen((prev) => !prev)}
            aria-label={t("Toggle menu", "মেনু টগল")}
            className="flex h-8 w-8 items-center justify-center border border-white/20 text-lg hover:bg-white/10 lg:hidden"
          >
            ☰
          </button>

          <button
            type="button"
            onClick={() => setView("dashboard")}
            className="flex items-center gap-2 font-bold tracking-tight hover:text-emerald-300"
          >
            <span className="inline-block h-3 w-3 bg-brand-red" />
            <span className="inline-block -ml-2 h-3 w-3 bg-brand-green" />
            <span className="text-[15px] sm:text-[16px]">
              {t("Khulna Mail", "খুলনা মেইল")}
            </span>
          </button>

          <span className="hidden text-white/25 sm:inline">|</span>

          <button
            type="button"
            onClick={openNewPostEditor}
            className="hidden items-center gap-1 bg-brand-green px-2.5 py-1 text-[13px] font-semibold text-white transition hover:bg-brand-green-deep sm:flex"
          >
            {t("+ Add News", "+ নতুন সংবাদ")}
          </button>

          <Link
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden items-center gap-1 px-2 py-1 text-[13px] text-slate-200 transition hover:text-emerald-300 md:flex"
          >
            {t("View Site ↗", "সাইট দেখুন ↗")}
          </Link>
        </div>

        <div className="flex items-center gap-2.5 text-[13px] sm:gap-3">
          <AdminLangToggle variant="dark" />
          <span className="hidden items-center gap-2 text-slate-300 sm:flex">
            <span>
              {t("Welcome,", "স্বাগতম,")}{" "}
              <strong className="text-white">{adminUser}</strong>
            </span>
            <span className="bg-brand-green px-2 py-0.5 text-[11px] font-bold text-white">
              {roleLabel}
            </span>
          </span>
          <button
            type="button"
            onClick={handleLogout}
            className="cursor-pointer border border-white/25 px-2.5 py-1 font-semibold text-white transition hover:border-brand-red hover:bg-brand-red"
          >
            {t("Logout", "লগআউট")}
          </button>
        </div>
      </header>

      <div className="flex flex-1">
        {/* Mobile Sidebar Backdrop */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 z-30 bg-black/40 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Classic WordPress Dark Left Sidebar */}
        <aside
          className={`fixed bottom-0 left-0 top-[48px] z-30 w-[225px] shrink-0 overflow-y-auto bg-[#1d2327] text-slate-200 transition-transform lg:static lg:translate-x-0 ${
            sidebarOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div className="border-b border-white/10 px-4 py-3">
            <div className="bg-white px-2.5 py-1.5">
              <Image
                src="/logo.png"
                alt="খুলনা মেইল"
                width={170}
                height={56}
                className="h-auto w-full object-contain"
              />
            </div>
            <p className="mt-2 text-center text-[11.5px] font-medium text-slate-400">
              {t("Newsroom Control Panel", "নিউজরুম কন্ট্রোল প্যানেল")}
            </p>
          </div>

          <nav
            aria-label={t("Admin Navigation", "অ্যাডমিন নেভিগেশন")}
            className="py-2"
          >
            {navItems.map((item) => {
              const isActive = view === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    if (item.id === "editor" && view !== "editor") {
                      openNewPostEditor();
                      return;
                    }
                    setView(item.id);
                    setSidebarOpen(false);
                    if (item.id === "posts") void loadArticles();
                    if (item.id === "reorder") void loadArticles({ status: "all", category: "", q: "" });
                    if (item.id === "media") void loadMedia();
                  }}
                  className={`flex w-full cursor-pointer items-center gap-3 border-l-4 px-4 py-2.5 text-left text-[14.5px] font-medium transition ${
                    isActive
                      ? "border-brand-green bg-brand-green/20 text-white"
                      : "border-transparent text-slate-300 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  <span
                    className={`w-5 text-center text-[15px] ${
                      isActive ? "text-emerald-400" : "text-slate-400"
                    }`}
                  >
                    {item.icon}
                  </span>
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="mt-4 border-t border-white/10 px-4 py-4">
            <Link
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex w-full items-center justify-center gap-1.5 border border-white/20 px-3 py-2 text-[13px] font-semibold text-slate-200 transition hover:border-emerald-400 hover:text-white"
            >
              {t("Visit Website ↗", "ওয়েবসাইট দেখুন ↗")}
            </Link>
          </div>
        </aside>

        {/* Main Content Workspace */}
        <main className="min-w-0 flex-1 p-4 sm:p-6">
          {/* Global Feedback Notice (sticky so errors/success stay visible while scrolled) */}
          {notice && (
            <div
              role="status"
              className={`sticky top-[56px] z-30 mb-5 flex items-center justify-between border-l-4 bg-white px-4 py-3 text-[14px] font-semibold shadow-md ${
                notice.type === "success"
                  ? "border-brand-green text-brand-green-deep"
                  : "border-brand-red text-[#b30000]"
              }`}
            >
              <span>{notice.text}</span>
              <button
                type="button"
                onClick={() => setNotice(null)}
                className="ml-4 text-slate-500 hover:text-black"
              >
                ✕
              </button>
            </div>
          )}

          {/* VIEW 1: DASHBOARD */}
          {view === "dashboard" && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h1 className="text-[24px] font-bold text-[#1d2327]">
                    {t("Dashboard", "ড্যাশবোর্ড")}
                  </h1>
                  <p className="text-[13.5px] text-[#50575e]">
                    {t(
                      "Khulna Mail newsroom overview & quick publishing hub",
                      "খুলনা মেইল-এর নিউজরুম সারসংক্ষেপ ও দ্রুত প্রকাশনা কেন্দ্র"
                    )}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={openNewPostEditor}
                  className="cursor-pointer bg-brand-green px-4 py-2 text-[14.5px] font-bold text-white transition hover:bg-brand-green-deep"
                >
                  {t("+ Add New Post", "+ নতুন সংবাদ লিখুন")}
                </button>
              </div>

              {/* Happy New Year 2027 Celebration Toggle */}
              <CelebrationSettingCard
                onNotice={showNotice}
                onUnauthorized={() => router.replace("/admin/login")}
              />

              {/* Stats Grid */}
              <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                <div className="border border-[#c3c4c7] border-t-4 border-t-[#1d2327] bg-white p-4">
                  <p className="text-[13px] font-semibold text-[#50575e]">
                    {t("Total Posts (DB)", "মোট সংবাদ (ডাটাবেজ)")}
                  </p>
                  <p className="mt-1 text-[28px] font-bold text-[#1d2327]">
                    {fmtNum(counts.total)}
                  </p>
                </div>
                <div className="border border-[#c3c4c7] border-t-4 border-t-brand-green bg-white p-4">
                  <p className="text-[13px] font-semibold text-[#50575e]">
                    {t("Published", "প্রকাশিত সংবাদ")}
                  </p>
                  <p className="mt-1 text-[28px] font-bold text-brand-green">
                    {fmtNum(counts.published)}
                  </p>
                </div>
                <div className="border border-[#c3c4c7] border-t-4 border-t-brand-red bg-white p-4">
                  <p className="text-[13px] font-semibold text-[#50575e]">
                    {t("Drafts", "খসড়া (Draft)")}
                  </p>
                  <p className="mt-1 text-[28px] font-bold text-brand-red">
                    {fmtNum(counts.draft)}
                  </p>
                </div>
                <div className="border border-[#c3c4c7] border-t-4 border-t-[#2271b1] bg-white p-4">
                  <p className="text-[13px] font-semibold text-[#50575e]">
                    {t("Media Files (ImageKit)", "মিডিয়া ফাইল (ImageKit)")}
                  </p>
                  <p className="mt-1 text-[28px] font-bold text-[#1d2327]">
                    {fmtNum(mediaFiles.length)}
                  </p>
                </div>
              </div>

              {/* System Health + Quick Guide */}
              <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                <div className="border border-[#c3c4c7] bg-white">
                  <div className="border-b border-[#c3c4c7] px-4 py-2.5 font-bold text-[#1d2327]">
                    {t("System Status", "সিস্টেম স্ট্যাটাস")}
                  </div>
                  <div className="space-y-3 p-4 text-[14px]">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                      <span className="font-medium">MongoDB Atlas</span>
                      <span
                        className={`px-2 py-0.5 text-[12.5px] font-bold ${
                          health?.mongodb.connected
                            ? "bg-emerald-100 text-brand-green-deep"
                            : "bg-red-100 text-brand-red"
                        }`}
                      >
                        {health === null
                          ? t("Checking...", "যাচাই হচ্ছে...")
                          : health.mongodb.connected
                            ? t(
                                `Connected (${health.mongodb.dbName || "DB"})`,
                                `সংযুক্ত (${health.mongodb.dbName || "DB"})`
                              )
                            : t("Disconnected", "সংযোগ বিচ্ছিন্ন")}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="font-medium">ImageKit CDN</span>
                      <span
                        className={`px-2 py-0.5 text-[12.5px] font-bold ${
                          health?.imagekit.reachable
                            ? "bg-emerald-100 text-brand-green-deep"
                            : "bg-red-100 text-brand-red"
                        }`}
                      >
                        {health === null
                          ? t("Checking...", "যাচাই হচ্ছে...")
                          : health.imagekit.reachable
                            ? t("Active", "সক্রিয়")
                            : t("Issue Detected", "সমস্যা রয়েছে")}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="border border-[#c3c4c7] bg-white">
                  <div className="border-b border-[#c3c4c7] px-4 py-2.5 font-bold text-[#1d2327]">
                    {t(
                      "Quick Publishing Guide",
                      "দ্রুত সংবাদ প্রকাশের নিয়ম (WordPress-এর মতো)"
                    )}
                  </div>
                  <ol className="list-decimal space-y-1.5 px-8 py-4 text-[14px] text-[#3c434a]">
                    <li>
                      {t(
                        "Click Add New to enter the headline and story body.",
                        "নতুন যোগ করুন বাটনে ক্লিক করে শিরোনাম ও মূল খবর লিখুন।"
                      )}
                    </li>
                    <li>
                      {t(
                        "Select Category (or ★ Top News) and upload a Featured Image on the right.",
                        "ডান পাশ থেকে বিভাগ ও ফিচার্ড ইমেজ আপলোড করুন।"
                      )}
                    </li>
                    <li>
                      {t(
                        "Click Publish to make the article live immediately!",
                        "সবুজ প্রকাশ করুন বাটনে ক্লিক করলেই সংবাদটি লাইভ হবে!"
                      )}
                    </li>
                  </ol>
                </div>
              </div>

              {/* Latest 5 Articles */}
              <div className="border border-[#c3c4c7] bg-white">
                <div className="flex items-center justify-between border-b border-[#c3c4c7] px-4 py-2.5">
                  <h2 className="font-bold text-[#1d2327]">
                    {t("Recent Posts", "সর্বশেষ যোগ করা সংবাদ")}
                  </h2>
                  <button
                    type="button"
                    onClick={() => setView("posts")}
                    className="cursor-pointer text-[13px] font-semibold text-brand-green hover:text-brand-red"
                  >
                    {t("View All Posts »", "সব সংবাদ দেখুন »")}
                  </button>
                </div>

                {articles.length === 0 ? (
                  <div className="p-8 text-center text-[14px] text-[#50575e]">
                    {articlesLoading
                      ? t("Loading...", "লোড হচ্ছে...")
                      : t(
                          'No posts in database yet. Click "+ Add New Post" to get started.',
                          'ডাটাবেজে এখনো কোনো সংবাদ যোগ করা হয়নি। "+ নতুন সংবাদ লিখুন" বাটনে ক্লিক করে শুরু করুন।'
                        )}
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-[14px]">
                      <thead className="border-b border-[#c3c4c7] bg-[#f6f7f7] text-[13px] text-[#50575e]">
                        <tr>
                          <th className="px-4 py-2 font-semibold">
                            {t("Title", "শিরোনাম")}
                          </th>
                          <th className="px-4 py-2 font-semibold">
                            {t("Category", "বিভাগ")}
                          </th>
                          <th className="px-4 py-2 font-semibold">
                            {t("Status", "অবস্থা")}
                          </th>
                          <th className="px-4 py-2 font-semibold">
                            {t("Date", "তারিখ")}
                          </th>
                          <th className="px-4 py-2 text-right font-semibold">
                            {t("Actions", "অ্যাকশন")}
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {articles.slice(0, 5).map((item) => (
                          <tr key={item.slug} className="hover:bg-[#f6f7f7]">
                            <td className="px-4 py-2.5 font-semibold text-[#1d2327]">
                              {item.title}
                            </td>
                            <td className="whitespace-nowrap px-4 py-2.5 text-[#50575e]">
                              {item.category}
                              {item.district ? ` (${item.district})` : ""}
                            </td>
                            <td className="whitespace-nowrap px-4 py-2.5">
                              <span
                                className={`px-2 py-0.5 text-[12px] font-bold ${
                                  item.isPublished
                                    ? "bg-emerald-100 text-brand-green-deep"
                                    : "bg-amber-100 text-amber-800"
                                }`}
                              >
                                {item.isPublished
                                  ? t("Published", "প্রকাশিত")
                                  : t("Draft", "খসড়া")}
                              </span>
                            </td>
                            <td className="whitespace-nowrap px-4 py-2.5 text-[13px] text-[#50575e]">
                              {fmtDate(item.createdAt)}
                            </td>
                            <td className="whitespace-nowrap px-4 py-2.5 text-right">
                              <button
                                type="button"
                                onClick={() => openEditPostEditor(item)}
                                className="mr-3 cursor-pointer text-[13px] font-semibold text-brand-green hover:underline"
                              >
                                {t("Edit", "এডিট")}
                              </button>
                              {item.isPublished && (
                                <Link
                                  href={`/news/${encodeURIComponent(item.slug)}`}
                                  target="_blank"
                                  className="text-[13px] font-semibold text-[#2271b1] hover:underline"
                                >
                                  {t("View ↗", "দেখুন ↗")}
                                </Link>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* VIEW 2: ALL POSTS (WordPress Posts Table) */}
          {view === "posts" && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h1 className="text-[24px] font-bold text-[#1d2327]">
                  {t("All Posts", "সব সংবাদ")}
                </h1>
                <button
                  type="button"
                  onClick={openNewPostEditor}
                  className="cursor-pointer bg-brand-green px-3.5 py-2 text-[14px] font-bold text-white transition hover:bg-brand-green-deep"
                >
                  {t("+ Add New", "+ নতুন যোগ করুন")}
                </button>
              </div>

              {/* Filter Links + Search Bar */}
              <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex flex-wrap items-center gap-2 text-[14px]">
                  {(
                    [
                      { id: "all", label: t("All", "সব"), count: counts.total },
                      {
                        id: "published",
                        label: t("Published", "প্রকাশিত"),
                        count: counts.published,
                      },
                      {
                        id: "draft",
                        label: t("Draft", "খসড়া"),
                        count: counts.draft,
                      },
                    ] as const
                  ).map((tab, idx) => (
                    <span key={tab.id} className="flex items-center gap-2">
                      {idx > 0 && <span className="text-slate-300">|</span>}
                      <button
                        type="button"
                        onClick={() => {
                          setStatusFilter(tab.id);
                          void loadArticles({ status: tab.id });
                        }}
                        className={`cursor-pointer transition ${
                          statusFilter === tab.id
                            ? "font-bold text-brand-green"
                            : "text-[#50575e] hover:text-brand-red"
                        }`}
                      >
                        {tab.label} ({fmtNum(tab.count)})
                      </button>
                    </span>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <select
                    aria-label={t("Filter by category", "বিভাগ ফিল্টার")}
                    value={categoryFilter}
                    onChange={(e) => {
                      setCategoryFilter(e.target.value);
                      void loadArticles({ category: e.target.value });
                    }}
                    className="border border-[#8c8f94] bg-white px-2.5 py-1.5 text-[14px] text-[#1d2327] outline-none focus:border-brand-green"
                  >
                    <option value="">{t("All Categories", "সব বিভাগ")}</option>
                    <option value={TOP_NEWS_CATEGORY}>
                      {t("★ Top News (Top 10)", "★ টপ নিউজ (শীর্ষ ১০)")}
                    </option>
                    {editorCategories
                      .filter((cat) => !isTopNewsCategory(cat.label))
                      .map((cat, idx) => (
                        <option key={`${cat.label}-${idx}`} value={cat.label}>
                          {cat.label}
                        </option>
                      ))}
                  </select>

                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        void loadArticles({ q: searchQuery });
                      }
                    }}
                    placeholder={t("Search posts...", "সংবাদ খুঁজুন...")}
                    className="w-[180px] border border-[#8c8f94] bg-white px-2.5 py-1.5 text-[14px] outline-none focus:border-brand-green sm:w-[220px]"
                  />

                  <button
                    type="button"
                    onClick={() => void loadArticles({ q: searchQuery })}
                    className="cursor-pointer border border-brand-green bg-white px-3 py-1.5 text-[13.5px] font-semibold text-brand-green transition hover:bg-brand-green hover:text-white"
                  >
                    {t("Search", "খুঁজুন")}
                  </button>
                </div>
              </div>

              {/* Posts Table */}
              <div className="border border-[#c3c4c7] bg-white">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-[14px]">
                    <thead className="border-b border-[#c3c4c7] bg-[#f6f7f7] text-[13px] text-[#50575e]">
                      <tr>
                        <th className="w-[82px] px-3 py-2.5 font-semibold">
                          {t("Image", "ছবি")}
                        </th>
                        <th className="px-3 py-2.5 font-semibold">
                          {t("Title", "শিরোনাম")}
                        </th>
                        <th className="px-3 py-2.5 font-semibold">
                          {t("Category", "বিভাগ")}
                        </th>
                        <th className="px-3 py-2.5 font-semibold">
                          {t("Status", "অবস্থা")}
                        </th>
                        <th className="px-3 py-2.5 font-semibold">
                          {t("Date", "তারিখ")}
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {articlesLoading ? (
                        <tr>
                          <td
                            colSpan={5}
                            className="px-4 py-10 text-center text-[#50575e]"
                          >
                            {t("Loading posts...", "সংবাদ তালিকা লোড হচ্ছে...")}
                          </td>
                        </tr>
                      ) : articles.length === 0 ? (
                        <tr>
                          <td
                            colSpan={5}
                            className="px-4 py-10 text-center text-[#50575e]"
                          >
                            {t("No posts found.", "কোনো সংবাদ পাওয়া যায়নি।")}
                          </td>
                        </tr>
                      ) : (
                        articles.map((article) => (
                          <tr
                            key={article.slug}
                            className="align-top hover:bg-[#f6f7f7]"
                          >
                            <td className="px-3 py-3">
                              <div className="relative h-[46px] w-[72px] overflow-hidden bg-slate-200">
                                <Image
                                  src={article.image}
                                  alt={article.title}
                                  fill
                                  sizes="72px"
                                  className="object-cover object-center"
                                />
                              </div>
                            </td>
                            <td className="px-3 py-3">
                              <button
                                type="button"
                                onClick={() => openEditPostEditor(article)}
                                className="cursor-pointer text-left text-[15px] font-bold text-[#1d2327] transition hover:text-brand-green"
                              >
                                {article.title}
                              </button>
                              {(article.section === "lead" ||
                                article.section === "featured" ||
                                typeof article.homeOrder === "number") && (
                                <span
                                  className={`ml-2 inline-block px-1.5 py-0.5 text-[11px] font-bold text-white align-middle ${
                                    article.section === "lead" ||
                                    article.homeOrder === 1
                                      ? "bg-brand-red"
                                      : "bg-brand-green"
                                  }`}
                                >
                                  {article.section === "lead" ||
                                  article.homeOrder === 1
                                    ? t("★ Lead", "★ লিড")
                                    : t("Top News", "টপ নিউজ")}
                                </span>
                              )}
                              <div className="mt-1.5 flex flex-wrap items-center gap-3 text-[12.5px]">
                                <button
                                  type="button"
                                  onClick={() => openEditPostEditor(article)}
                                  className="cursor-pointer font-semibold text-brand-green hover:underline"
                                >
                                  {t("Edit", "এডিট")}
                                </button>
                                <button
                                  type="button"
                                  disabled={togglingSlug === article.slug}
                                  onClick={() => void handleToggleStatus(article)}
                                  className="cursor-pointer font-semibold text-amber-700 hover:underline disabled:opacity-50"
                                >
                                  {togglingSlug === article.slug
                                    ? t("Updating...", "আপডেট হচ্ছে...")
                                    : article.isPublished
                                      ? t("Move to Draft", "খসড়া করুন")
                                      : t("Publish", "প্রকাশ করুন")}
                                </button>
                                {article.isPublished && (
                                  <Link
                                    href={`/news/${encodeURIComponent(article.slug)}`}
                                    target="_blank"
                                    className="font-semibold text-[#2271b1] hover:underline"
                                  >
                                    {t("View ↗", "দেখুন ↗")}
                                  </Link>
                                )}
                                <button
                                  type="button"
                                  disabled={deletingSlug === article.slug}
                                  onClick={() => void handleDeleteArticle(article)}
                                  className="cursor-pointer font-semibold text-brand-red hover:underline disabled:opacity-50"
                                >
                                  {deletingSlug === article.slug
                                    ? t("Deleting...", "মুছে ফেলা হচ্ছে...")
                                    : t("Delete", "মুছুন")}
                                </button>
                              </div>
                            </td>
                            <td className="px-3 py-3 text-[13.5px] text-[#3c434a]">
                              <div className="flex flex-wrap gap-1">
                                {normalizeCategories(
                                  article.categories,
                                  article.category
                                ).map((catName) => (
                                  <span
                                    key={catName}
                                    className={`inline-block px-1.5 py-0.5 text-[11.5px] font-semibold ${
                                      isTopNewsCategory(catName)
                                        ? "bg-brand-red/10 text-brand-red"
                                        : "bg-slate-100 text-[#3c434a]"
                                    }`}
                                  >
                                    {catName}
                                  </span>
                                ))}
                              </div>
                              {article.district && (
                                <div className="mt-0.5 text-[12px] text-[#50575e]">
                                  {t("District:", "জেলা:")} {article.district}
                                </div>
                              )}
                            </td>
                            <td className="whitespace-nowrap px-3 py-3">
                              <span
                                className={`inline-block px-2 py-0.5 text-[12px] font-bold ${
                                  article.isPublished
                                    ? "bg-emerald-100 text-brand-green-deep"
                                    : "bg-amber-100 text-amber-800"
                                }`}
                              >
                                {article.isPublished
                                  ? t("Published", "প্রকাশিত")
                                  : t("Draft", "খসড়া")}
                              </span>
                            </td>
                            <td className="whitespace-nowrap px-3 py-3 text-[13px] text-[#50575e]">
                              {fmtDate(article.createdAt)}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* VIEW 3: WORDPRESS 2-COLUMN EDITOR */}
          {view === "editor" && (() => {
            const boxMeta: Record<
              EditorBoxId,
              { title: string; headerExtra?: React.ReactNode }
            > = {
              publish: { title: t("Publish", "প্রকাশনা") },
              author: {
                title: t("News Author Title", "প্রতিবেদক (News Author Title)"),
              },
              categories: {
                title: t("Categories", "বিভাগ নির্বাচন"),
                headerExtra: (
                  <span className="shrink-0 text-[12px] font-semibold text-[#50575e]">
                    ({fmtNum(form.categories.length)})
                  </span>
                ),
              },
              featuredImage: { title: t("Featured Image", "ফিচার্ড ইমেজ") },
              tags: { title: t("Tags", "ট্যাগ") },
              quote: {
                title: t(
                  "Pull Quote (Optional)",
                  "বিশেষ উদ্ধৃতি (Pull Quote — ঐচ্ছিক)"
                ),
              },
            };

            const renderBoxBody = (boxId: EditorBoxId) => {
              switch (boxId) {
                case "quote":
                  return (
                    <div className="p-3.5">
                      <textarea
                        rows={2}
                        value={form.quote}
                        onChange={(e) =>
                          setForm((prev) => ({
                            ...prev,
                            quote: e.target.value,
                          }))
                        }
                        placeholder={t(
                          "Optional highlighted quote from the story...",
                          "সংবাদের মধ্যে হাইলাইট করে দেখানোর মতো কোনো বক্তব্য থাকলে এখানে লিখুন..."
                        )}
                        className="w-full border border-[#c3c4c7] px-3 py-2 text-[14.5px] outline-none focus:border-brand-green"
                      />
                    </div>
                  );

                case "publish":
                  return (
                    <>
                      <div className="space-y-3 p-4 text-[14px]">
                        <div>
                          <label
                            htmlFor="post-status"
                            className="mb-1 block text-[13px] font-semibold text-[#50575e]"
                          >
                            {t("Status", "অবস্থা")}
                          </label>
                          <select
                            id="post-status"
                            value={form.isPublished ? "published" : "draft"}
                            onChange={(e) =>
                              setForm((prev) => ({
                                ...prev,
                                isPublished: e.target.value === "published",
                              }))
                            }
                            className="w-full border border-[#8c8f94] bg-white px-2.5 py-1.5 text-[14px] outline-none focus:border-brand-green"
                          >
                            <option value="published">
                              {t("Published", "প্রকাশিত (Published)")}
                            </option>
                            <option value="draft">
                              {t("Draft", "খসড়া (Draft)")}
                            </option>
                          </select>
                        </div>

                        <div>
                          <label
                            htmlFor="post-section"
                            className="mb-1 block text-[13px] font-semibold text-[#50575e]"
                          >
                            {t("Homepage Section", "হোমপেজ সেকশন")}
                          </label>
                          <select
                            id="post-section"
                            value={form.section}
                            onChange={(e) =>
                              setForm((prev) => ({
                                ...prev,
                                section: e.target.value,
                              }))
                            }
                            className="w-full border border-[#8c8f94] bg-white px-2.5 py-1.5 text-[14px] outline-none focus:border-brand-green"
                          >
                            {ADMIN_SECTIONS.map((sec) => (
                              <option key={sec.value} value={sec.value}>
                                {lang === "en" ? sec.labelEn : sec.label}
                              </option>
                            ))}
                          </select>
                        </div>

                        {form.originalSlug && form.isPublished && (
                          <div className="pt-1">
                            <Link
                              href={`/news/${encodeURIComponent(form.originalSlug)}`}
                              target="_blank"
                              className="inline-block text-[13px] font-semibold text-[#2271b1] hover:underline"
                            >
                              {t(
                                "View Published Post ↗",
                                "প্রকাশিত সংবাদটি দেখুন ↗"
                              )}
                            </Link>
                          </div>
                        )}
                      </div>

                      <div className="flex items-center justify-between gap-2 border-t border-[#c3c4c7] bg-[#f6f7f7] px-4 py-3">
                        <button
                          type="button"
                          disabled={saving}
                          onClick={() => void handleSaveArticle(false)}
                          className="cursor-pointer border border-[#8c8f94] bg-white px-3 py-1.5 text-[13px] font-semibold text-[#1d2327] transition hover:border-brand-red hover:text-brand-red disabled:opacity-50"
                        >
                          {t("Save Draft", "খসড়া সেভ")}
                        </button>

                        <button
                          type="button"
                          disabled={saving}
                          onClick={() => void handleSaveArticle(true)}
                          className="cursor-pointer bg-brand-green px-4 py-1.5 text-[14px] font-bold text-white transition hover:bg-brand-green-deep disabled:opacity-60"
                        >
                          {saving
                            ? t("Saving...", "সংরক্ষণ হচ্ছে...")
                            : form.originalSlug
                              ? t("Update", "আপডেট করুন")
                              : t("Publish", "প্রকাশ করুন")}
                        </button>
                      </div>
                    </>
                  );

                case "author":
                  return (
                    <div className="space-y-2.5 p-4">
                      <label
                        htmlFor="news-author-title"
                        className="block text-[13px] font-semibold text-[#50575e]"
                      >
                        {t("Author / Desk Title", "News Author Title")}
                      </label>
                      <input
                        id="news-author-title"
                        name="news_author_title"
                        list="saved-news-author-titles"
                        autoComplete="on"
                        type="text"
                        value={form.reporter}
                        onChange={(e) => {
                          const val = e.target.value;
                          writeLastReporter(val);
                          setForm((prev) => ({
                            ...prev,
                            reporter: val,
                          }));
                        }}
                        placeholder={t(
                          "e.g. নিজস্ব প্রতিবেদক, ঢাকা / Staff Correspondent",
                          "যেমন: নিজস্ব প্রতিবেদক, ঢাকা / নিজস্ব প্রতিবেদক, খুলনা"
                        )}
                        className="w-full border border-[#8c8f94] bg-white px-3 py-2 text-[14px] text-[#1d2327] outline-none focus:border-brand-green focus:ring-1 focus:ring-brand-green"
                      />
                      <datalist id="saved-news-author-titles">
                        {authorSuggestions.map((name, idx) => (
                          <option key={`${name}-${idx}`} value={name} />
                        ))}
                      </datalist>
                    </div>
                  );

                case "categories":
                  return (
                    <>
                      {/* Top News (Lead + 9 Featured Grid) quick selector */}
                      <div className="border-b border-[#c3c4c7] bg-red-50/60 px-4 py-3 text-[14px]">
                        <label className="flex cursor-pointer items-start gap-2.5">
                          <input
                            type="checkbox"
                            checked={
                              form.section === "lead" ||
                              form.section === "featured" ||
                              form.categories.some((c) => isTopNewsCategory(c))
                            }
                            onChange={(e) =>
                              setForm((prev) => {
                                const checked = e.target.checked;
                                if (checked) {
                                  const hasTop = prev.categories.some((c) =>
                                    isTopNewsCategory(c)
                                  );
                                  const nextCats = hasTop
                                    ? prev.categories
                                    : [TOP_NEWS_CATEGORY, ...prev.categories];
                                  const primaryLabel =
                                    nextCats.find(
                                      (c) => !isTopNewsCategory(c)
                                    ) ?? nextCats[0];
                                  const primaryHref =
                                    editorCategories.find(
                                      (c) => c.label === primaryLabel
                                    )?.href ?? prev.categoryHref;
                                  return {
                                    ...prev,
                                    categories: nextCats,
                                    category: primaryLabel,
                                    categoryHref: primaryHref,
                                    section:
                                      prev.section === "lead"
                                        ? "lead"
                                        : "featured",
                                  };
                                }
                                const nextCats = prev.categories.filter(
                                  (c) => !isTopNewsCategory(c)
                                );
                                const primaryLabel = nextCats[0] ?? "";
                                const primaryHref =
                                  editorCategories.find(
                                    (c) => c.label === primaryLabel
                                  )?.href ?? "";
                                return {
                                  ...prev,
                                  categories: nextCats,
                                  category: primaryLabel,
                                  categoryHref: primaryHref,
                                  section: "general",
                                };
                              })
                            }
                            className="mt-1 accent-brand-red"
                          />
                          <span>
                            <span className="block font-bold text-brand-red">
                              {t("★ Top News", "★ টপ নিউজ")}
                            </span>
                            <span className="block text-[12px] text-[#50575e]">
                              {t(
                                "Shows in Lead & Top 10 news grid",
                                "লিড ও শীর্ষ ১০ সংবাদে দেখাবে"
                              )}
                            </span>
                          </span>
                        </label>

                        {(form.section === "lead" ||
                          form.section === "featured" ||
                          form.categories.some((c) =>
                            isTopNewsCategory(c)
                          )) && (
                          <div className="mt-2.5 flex flex-wrap gap-1.5 pl-6">
                            <button
                              type="button"
                              onClick={() =>
                                setForm((prev) => ({
                                  ...prev,
                                  section: "lead",
                                }))
                              }
                              className={`cursor-pointer border px-2.5 py-1 text-[12px] font-bold transition ${
                                form.section === "lead"
                                  ? "border-brand-red bg-brand-red text-white"
                                  : "border-[#c3c4c7] bg-white text-[#1d2327] hover:border-brand-red"
                              }`}
                            >
                              {t("★ Main Lead (1st)", "★ প্রধান লিড (১ম)")}
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setForm((prev) => ({
                                  ...prev,
                                  section: "featured",
                                }))
                              }
                              className={`cursor-pointer border px-2.5 py-1 text-[12px] font-bold transition ${
                                form.section === "featured"
                                  ? "border-brand-green bg-brand-green text-white"
                                  : "border-[#c3c4c7] bg-white text-[#1d2327] hover:border-brand-green"
                              }`}
                            >
                              {t(
                                "Remaining 9 (Top Grid)",
                                "বাকি ৯টি (শীর্ষ গ্রিড)"
                              )}
                            </button>
                          </div>
                        )}
                      </div>

                      <div className="max-h-[260px] space-y-1.5 overflow-y-auto px-4 py-3 text-[14px]">
                        {editorCategories.map((cat, idx) => {
                          const isTopCat = isTopNewsCategory(cat.label);
                          const isChecked = form.categories.includes(cat.label);
                          return (
                            <label
                              key={`${cat.label}-${idx}`}
                              className={`flex cursor-pointer items-center gap-2 py-0.5 hover:text-brand-green ${
                                isTopCat ? "font-semibold" : ""
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={isChecked}
                                onChange={() =>
                                  setForm((prev) => {
                                    const exists = prev.categories.includes(
                                      cat.label
                                    );
                                    const nextCats = exists
                                      ? prev.categories.filter(
                                          (c) => c !== cat.label
                                        )
                                      : [...prev.categories, cat.label];

                                    const primaryLabel =
                                      nextCats.find(
                                        (c) => !isTopNewsCategory(c)
                                      ) ??
                                      nextCats[0] ??
                                      "";
                                    const primaryHref =
                                      editorCategories.find(
                                        (c) => c.label === primaryLabel
                                      )?.href ?? prev.categoryHref;

                                    const nextSection = isTopCat
                                      ? exists
                                        ? "general"
                                        : prev.section === "lead"
                                          ? "lead"
                                          : "featured"
                                      : prev.section;

                                    return {
                                      ...prev,
                                      categories: nextCats,
                                      category: primaryLabel,
                                      categoryHref: primaryHref,
                                      section: nextSection,
                                    };
                                  })
                                }
                                className={
                                  isTopCat
                                    ? "accent-brand-red"
                                    : "accent-brand-green"
                                }
                              />
                              <span
                                className={
                                  isChecked
                                    ? isTopCat
                                      ? "font-bold text-brand-red"
                                      : "font-bold text-brand-green"
                                    : ""
                                }
                              >
                                {cat.label}
                              </span>
                              {isTopCat && (
                                <span className="ml-auto bg-brand-red px-1.5 py-0.5 text-[10px] font-bold leading-none text-white">
                                  ★ Top 10
                                </span>
                              )}
                            </label>
                          );
                        })}
                      </div>

                      {form.categories.includes("খুলনাঞ্চল") && (
                        <div className="border-t border-[#c3c4c7] bg-emerald-50/50 px-4 py-3">
                          <label
                            htmlFor="khulna-district"
                            className="mb-1 block text-[13px] font-bold text-brand-green-deep"
                          >
                            {t(
                              "Select District (Khulna Division)",
                              "জেলা নির্বাচন করুন (খুলনা বিভাগ)"
                            )}
                          </label>
                          <select
                            id="khulna-district"
                            value={form.district}
                            onChange={(e) =>
                              setForm((prev) => ({
                                ...prev,
                                district: e.target.value,
                              }))
                            }
                            className="w-full border border-brand-green bg-white px-2.5 py-1.5 text-[14px] outline-none"
                          >
                            {ADMIN_KHULNA_DISTRICTS.map((dist) => (
                              <option key={dist} value={dist}>
                                {dist}
                              </option>
                            ))}
                          </select>
                        </div>
                      )}
                    </>
                  );

                case "featuredImage":
                  return (
                    <div className="space-y-3 p-4">
                      {form.image ? (
                        <div className="space-y-2">
                          <div className="relative aspect-[16/10] w-full overflow-hidden border border-slate-200 bg-slate-100">
                            <Image
                              src={form.image}
                              alt={
                                form.title ||
                                t("Featured image", "ফিচার্ড ছবি")
                              }
                              fill
                              sizes="300px"
                              className="object-cover object-center"
                            />
                          </div>
                          <div className="flex items-center justify-between gap-2 text-[12.5px]">
                            <button
                              type="button"
                              onClick={() => featuredInputRef.current?.click()}
                              className="cursor-pointer font-semibold text-brand-green hover:underline"
                            >
                              {t("Change", "পরিবর্তন করুন")}
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setForm((prev) => ({
                                  ...prev,
                                  image: "",
                                  imageFileId: "",
                                }))
                              }
                              className="cursor-pointer font-semibold text-brand-red hover:underline"
                            >
                              {t("Remove Image", "ছবি সরান")}
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div
                          onDragOver={(e) => {
                            if (
                              e.dataTransfer.types.includes(METABOX_DRAG_MIME)
                            )
                              return;
                            e.preventDefault();
                            setDragActive(true);
                          }}
                          onDragLeave={() => setDragActive(false)}
                          onDrop={handleDrop}
                          onClick={() => featuredInputRef.current?.click()}
                          className={`flex cursor-pointer flex-col items-center justify-center border-2 border-dashed px-3 py-6 text-center transition ${
                            dragActive
                              ? "border-brand-green bg-emerald-50"
                              : "border-[#c3c4c7] bg-[#f6f7f7] hover:border-brand-green"
                          }`}
                        >
                          <span className="text-[24px]">📷</span>
                          <p className="mt-1.5 text-[13.5px] font-bold text-[#1d2327]">
                            {imageUploading
                              ? t(
                                  "Uploading to ImageKit...",
                                  "ImageKit-এ আপলোড হচ্ছে..."
                                )
                              : t(
                                  "Drag & drop image or click to upload",
                                  "ছবি ড্র্যাগ করে ছাড়ুন বা ক্লিক করুন"
                                )}
                          </p>
                          <p className="mt-0.5 text-[12px] text-[#50575e]">
                            {t(
                              "JPG, PNG, WebP (max 10 MB)",
                              "JPG, PNG, WebP (সর্বোচ্চ ১০ MB)"
                            )}
                          </p>
                        </div>
                      )}

                      <input
                        ref={featuredInputRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) =>
                          void handleFeaturedUpload(e.target.files?.[0])
                        }
                      />

                      <button
                        type="button"
                        onClick={() => {
                          setMediaPickerMode("featured");
                          setMediaPickerOpen(true);
                          if (mediaFiles.length === 0) void loadMedia();
                        }}
                        className="w-full cursor-pointer border border-[#2271b1] bg-white px-3 py-1.5 text-[13px] font-semibold text-[#2271b1] transition hover:bg-[#2271b1] hover:text-white"
                      >
                        {t(
                          "Choose from Media Library",
                          "মিডিয়া লাইব্রেরি থেকে বাছুন"
                        )}
                      </button>

                      <div>
                        <label
                          htmlFor="image-caption"
                          className="mb-1 block text-[12.5px] font-semibold text-[#50575e]"
                        >
                          {t("Image Caption", "ছবির ক্যাপশন")}
                        </label>
                        <input
                          id="image-caption"
                          name="image_caption"
                          list="saved-image-captions"
                          autoComplete="on"
                          type="text"
                          value={form.caption}
                          onChange={(e) =>
                            setForm((prev) => ({
                              ...prev,
                              caption: e.target.value,
                            }))
                          }
                          placeholder={t(
                            "Write image caption...",
                            "ছবির ক্যাপশন লিখুন..."
                          )}
                          className="w-full border border-[#c3c4c7] px-2.5 py-1.5 text-[13.5px] outline-none focus:border-brand-green"
                        />
                        <datalist id="saved-image-captions">
                          {captionSuggestions.map((item, idx) => (
                            <option key={`${item}-${idx}`} value={item} />
                          ))}
                        </datalist>
                      </div>
                    </div>
                  );

                case "tags":
                  return (
                    <div className="space-y-3 p-4">
                      <div className="flex gap-1.5">
                        <input
                          type="text"
                          value={tagInput}
                          onChange={(e) => setTagInput(e.target.value)}
                          onKeyDown={handleTagKeyDown}
                          placeholder={t(
                            "Type a tag & press Enter",
                            "ট্যাগ লিখে Enter চাপুন"
                          )}
                          className="min-w-0 flex-1 border border-[#c3c4c7] px-2.5 py-1.5 text-[13.5px] outline-none focus:border-brand-green"
                        />
                        <button
                          type="button"
                          onClick={() => addTag(tagInput)}
                          className="cursor-pointer border border-brand-green bg-white px-2.5 py-1.5 text-[13px] font-semibold text-brand-green hover:bg-brand-green hover:text-white"
                        >
                          {t("Add", "যোগ করুন")}
                        </button>
                      </div>

                      {form.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {form.tags.map((tag, idx) => (
                            <span
                              key={`${tag}-${idx}`}
                              className="inline-flex items-center gap-1.5 border border-brand-green/40 bg-emerald-50 px-2 py-0.5 text-[12.5px] font-semibold text-brand-green-deep"
                            >
                              {tag}
                              <button
                                type="button"
                                onClick={() => removeTag(tag)}
                                className="cursor-pointer text-brand-red hover:font-bold"
                                aria-label={t(`Remove ${tag}`, `${tag} সরান`)}
                              >
                                ×
                              </button>
                            </span>
                          ))}
                        </div>
                      )}

                      <div>
                        <p className="mb-1 text-[12px] font-medium text-[#50575e]">
                          {t(
                            "Quick Tags (click to add):",
                            "জনপ্রিয় ট্যাগ (এক ক্লিকে যোগ করুন):"
                          )}
                        </p>
                        <div className="flex flex-wrap gap-1">
                          {QUICK_TAGS.map((qt) => (
                            <button
                              key={qt}
                              type="button"
                              onClick={() => addTag(qt)}
                              className="cursor-pointer border border-slate-200 bg-[#f6f7f7] px-2 py-0.5 text-[11.5px] text-[#3c434a] hover:border-brand-green hover:text-brand-green"
                            >
                              + {qt}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  );
              }
            };

            const renderColumn = (column: EditorColumnId) => {
              const ids = editorLayout[column];
              const isEndDropTarget =
                dropTarget?.column === column &&
                dropTarget.index === ids.length;
              return (
                <>
                  {ids.map((boxId, idx) => {
                    const meta = boxMeta[boxId];
                    return (
                      <DraggableMetabox
                        key={boxId}
                        id={boxId}
                        column={column}
                        index={idx}
                        totalInColumn={ids.length}
                        title={meta.title}
                        headerExtra={meta.headerExtra}
                        collapsed={Boolean(editorLayout.collapsed[boxId])}
                        isDragging={draggingBoxId === boxId}
                        isDropTarget={
                          dropTarget?.column === column &&
                          dropTarget.index === idx &&
                          draggingBoxId !== boxId
                        }
                        onDragStart={(id) => setDraggingBoxId(id)}
                        onDragEnd={() => {
                          setDraggingBoxId(null);
                          setDropTarget(null);
                        }}
                        onDragOverBox={(col, targetIdx) => {
                          setDropTarget({ column: col, index: targetIdx });
                        }}
                        onDropOnBox={(sourceId, col, targetIdx) => {
                          moveBoxToPosition(sourceId, col, targetIdx);
                        }}
                        onMoveUp={() => moveBoxInColumn(boxId, column, -1)}
                        onMoveDown={() => moveBoxInColumn(boxId, column, 1)}
                        onSwapColumn={() => swapBoxColumn(boxId, column)}
                        onToggleCollapse={() => toggleBoxCollapse(boxId)}
                        labels={{
                          dragHint: t(
                            "Drag header to move this box",
                            "বক্সটি সরাতে হেডার টেনে নিন"
                          ),
                          moveUp: t("Move up", "উপরে নিন"),
                          moveDown: t("Move down", "নিচে নিন"),
                          swapToOther:
                            column === "left"
                              ? t("Move to right column", "ডান পাশে নিন")
                              : t("Move to left column", "বাম পাশে নিন"),
                          collapse: t("Collapse box", "বক্স গুটিয়ে রাখুন"),
                          expand: t("Expand box", "বক্স খুলুন"),
                        }}
                      >
                        {renderBoxBody(boxId)}
                      </DraggableMetabox>
                    );
                  })}

                  {(draggingBoxId !== null || ids.length === 0) && (
                    <div
                      onDragOver={(e) => {
                        if (!e.dataTransfer.types.includes(METABOX_DRAG_MIME))
                          return;
                        e.preventDefault();
                        e.dataTransfer.dropEffect = "move";
                        setDropTarget({ column, index: ids.length });
                      }}
                      onDrop={(e) => {
                        const sourceId = readDraggedBoxId(e);
                        if (!sourceId) return;
                        e.preventDefault();
                        moveBoxToPosition(sourceId, column, ids.length);
                      }}
                      className={`border-2 border-dashed px-4 py-5 text-center text-[13px] font-semibold transition ${
                        isEndDropTarget
                          ? "border-brand-green bg-emerald-50 text-brand-green"
                          : "border-[#c3c4c7] bg-[#f6f7f7] text-[#50575e]"
                      }`}
                    >
                      {t("Drop box here", "বক্সটি এখানে ছাড়ুন")}
                    </div>
                  )}
                </>
              );
            };

            return (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h1 className="text-[24px] font-bold text-[#1d2327]">
                      {form.originalSlug
                        ? t("Edit Post", "সংবাদ এডিট করুন")
                        : t("Add New Post", "নতুন সংবাদ যোগ করুন")}
                    </h1>
                    <p className="text-[12px] text-[#50575e]">
                      {t(
                        "Drag any box header (⋮⋮) or use ↑ ↓ ⇄ to rearrange like WordPress.",
                        "যেকোনো বক্সের হেডার (⋮⋮) টেনে বা ↑ ↓ ⇄ বাটন দিয়ে ওয়ার্ডপ্রেসের মতো সাজিয়ে নিন।"
                      )}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={resetEditorLayout}
                      className="cursor-pointer border border-[#c3c4c7] bg-white px-3 py-1.5 text-[13px] font-semibold text-[#50575e] hover:border-brand-green hover:text-brand-green"
                    >
                      {t("↺ Reset Layout", "↺ লেআউট রিসেট")}
                    </button>
                    {form.originalSlug && (
                      <button
                        type="button"
                        onClick={openNewPostEditor}
                        className="cursor-pointer border border-[#8c8f94] bg-white px-3 py-1.5 text-[13.5px] font-semibold text-[#1d2327] hover:border-brand-green hover:text-brand-green"
                      >
                        {t("+ New Post", "+ নতুন লিখুন")}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setView("posts")}
                      className="cursor-pointer border border-[#8c8f94] bg-white px-3 py-1.5 text-[13.5px] font-semibold text-[#1d2327] hover:bg-slate-50"
                    >
                      {t("← Back to All Posts", "← সব সংবাদে ফিরে যান")}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_325px]">
                  {/* LEFT COLUMN (~70%): Title, Slug, Editor + Draggable Boxes */}
                  <div className="min-w-0 space-y-4">
                    {/* Secondary Title & Headline Inputs */}
                    <div className="space-y-2.5">
                      <input
                        type="text"
                        aria-label="Secondary Title"
                        value={form.secondaryTitle}
                        onChange={(e) =>
                          setForm((prev) => ({
                            ...prev,
                            secondaryTitle: e.target.value,
                          }))
                        }
                        placeholder="Enter secondary title here"
                        className="w-full border border-[#c3c4c7] bg-white px-4 py-2 text-[15px] font-normal text-[#1d2327] placeholder:font-normal placeholder:text-slate-400 outline-none transition focus:border-brand-green sm:text-[16px]"
                      />
                      <input
                        type="text"
                        value={form.title}
                        onChange={(e) => {
                          const val = e.target.value;
                          setForm((prev) => ({
                            ...prev,
                            title: val,
                            slug:
                              prev.originalSlug || prev.slugEditedManually
                                ? prev.slug
                                : slugifyHeadline(val),
                          }));
                        }}
                        placeholder={t(
                          "Enter news headline here...",
                          "এখানে সংবাদের শিরোনাম লিখুন..."
                        )}
                        className="w-full border border-[#c3c4c7] bg-white px-4 py-2.5 text-[18px] font-normal text-[#1d2327] placeholder:font-normal placeholder:text-slate-400 outline-none transition focus:border-brand-green sm:text-[20px]"
                      />

                      {/* Permalink Preview */}
                      <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[13px] text-[#50575e]">
                        <span className="font-semibold">
                          {t("Permalink:", "স্থায়ী লিঙ্ক:")}
                        </span>
                        <span className="text-slate-500">/news/</span>
                        {form.originalSlug ? (
                          <span className="font-mono text-[12.5px] text-brand-green">
                            {form.originalSlug}
                          </span>
                        ) : (
                          <input
                            type="text"
                            value={form.slug}
                            onChange={(e) =>
                              setForm((prev) => ({
                                ...prev,
                                slug: e.target.value,
                                slugEditedManually: true,
                              }))
                            }
                            placeholder="auto-generated-slug"
                            className="min-w-[180px] flex-1 border border-[#c3c4c7] bg-white px-2 py-0.5 font-mono text-[12.5px] text-[#1d2327] outline-none focus:border-brand-green"
                          />
                        )}
                      </div>
                    </div>

                    {/* WordPress Classic TinyMCE Rich Editor */}
                    {loadingArticleBody && (
                      <div className="border border-amber-300 bg-amber-50 px-3 py-2 text-[13px] font-semibold text-amber-800">
                        {t(
                          "Loading full article content from database...",
                          "সংবাদের পূর্ণ বিবরণ ডাটাবেজ থেকে লোড হচ্ছে..."
                        )}
                      </div>
                    )}
                    <ClassicRichEditor
                      value={form.contentHtml}
                      editorKey={editorKey}
                      onChange={(html) =>
                        setForm((prev) => ({ ...prev, contentHtml: html }))
                      }
                      onRequestAddMedia={(insertMedia) => {
                        inlineMediaCallbackRef.current = insertMedia;
                        setMediaPickerMode("inline");
                        setMediaPickerOpen(true);
                        if (mediaFiles.length === 0) void loadMedia();
                      }}
                      secondaryTitle={form.secondaryTitle}
                      title={form.title}
                      category={form.category}
                      district={form.district}
                      reporter={form.reporter}
                      image={form.image}
                      caption={form.caption}
                      quote={form.quote}
                    />

                    {/* Draggable Metaboxes in Left Column */}
                    <div className="space-y-4">{renderColumn("left")}</div>
                  </div>

                  {/* RIGHT METABOX COLUMN (~30%): Draggable Boxes */}
                  <div className="space-y-4">{renderColumn("right")}</div>
                </div>
              </div>
            );
          })()}

          {/* VIEW 3.4: CATEGORIES & NAVBAR MANAGER */}
          {view === "categories" && (
            <CategoriesNavPanel
              onUpdated={loadLiveCategories}
              onNotice={showNotice}
              onUnauthorized={() => router.replace("/admin/login")}
            />
          )}

          {/* VIEW 3.5: REORDER (Lead & Position Ordering) */}
          {view === "reorder" && (
            <ReorderPanel
              articles={articles}
              categories={editorCategories}
              onSaved={() => loadArticles({ status: "all", category: "", q: "" })}
              onNotice={showNotice}
              onUnauthorized={() => router.replace("/admin/login")}
            />
          )}

          {/* VIEW 3.55: HEADLINES (Bottom Breaking Ticker Manager) */}
          {view === "headlines" && (
            <HeadlinesManagerPanel
              articles={articles}
              onNotice={showNotice}
              onUnauthorized={() => router.replace("/admin/login")}
            />
          )}

          {/* VIEW 3.6: MULTIMEDIA MANAGER (Shorts / Photos / Videos) */}
          {(view === "shorts" || view === "photos" || view === "videos") && (
            <MultimediaPanel
              activeType={
                view === "shorts"
                  ? "short"
                  : view === "photos"
                    ? "photo"
                    : "video"
              }
              onChangeType={(next) =>
                setView(
                  next === "short"
                    ? "shorts"
                    : next === "photo"
                      ? "photos"
                      : "videos"
                )
              }
              onNotice={showNotice}
              onUnauthorized={() => router.replace("/admin/login")}
            />
          )}

          {/* VIEW 3.7: ADVERTISEMENTS MANAGER */}
          {view === "ads" && (
            <AdsManagerPanel
              onNotice={showNotice}
              onUnauthorized={() => router.replace("/admin/login")}
            />
          )}

          {/* VIEW 3.9: USERS MANAGER (Admin Only) */}
          {view === "users" && userRole === "admin" && (
            <UsersManagerPanel
              currentUserId={currentUserId}
              onNotice={showNotice}
              onUnauthorized={() => router.replace("/admin/login")}
            />
          )}

          {/* VIEW 4: MEDIA LIBRARY (ImageKit) */}
          {view === "media" && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h1 className="text-[24px] font-bold text-[#1d2327]">
                    {t("Media Library", "মিডিয়া লাইব্রেরি")}
                  </h1>
                  <p className="text-[13.5px] text-[#50575e]">
                    {t(
                      "All images stored in ImageKit CDN",
                      "ImageKit CDN-এ সংরক্ষিত সকল ছবির তালিকা"
                    )}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={mediaUploading}
                    onClick={() => mediaPageInputRef.current?.click()}
                    className="cursor-pointer bg-brand-green px-4 py-2 text-[14px] font-bold text-white transition hover:bg-brand-green-deep disabled:opacity-60"
                  >
                    {mediaUploading
                      ? t("Uploading...", "আপলোড হচ্ছে...")
                      : t("+ Upload New Image", "+ নতুন ছবি আপলোড")}
                  </button>
                  <button
                    type="button"
                    onClick={() => void loadMedia(mediaPageSearch)}
                    className="cursor-pointer border border-[#8c8f94] bg-white px-3 py-2 text-[13.5px] font-semibold text-[#1d2327] hover:bg-slate-50"
                  >
                    {t("Refresh", "রিফ্রেশ")}
                  </button>
                </div>

                <input
                  ref={mediaPageInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) =>
                    void handleMediaLibraryUpload(e.target.files?.[0])
                  }
                />
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void loadMedia(mediaPageSearch);
                }}
                className="flex flex-wrap items-center gap-2 border border-[#c3c4c7] bg-white px-4 py-3"
              >
                <input
                  type="search"
                  value={mediaPageSearch}
                  onChange={(e) => setMediaPageSearch(e.target.value)}
                  placeholder={t(
                    "Search image by name or news title...",
                    "ছবির নাম বা সংবাদের শিরোনাম লিখে খুঁজুন..."
                  )}
                  className="min-w-[220px] flex-1 border border-[#8c8f94] bg-white px-3 py-1.5 text-[14px] text-[#1d2327] outline-none focus:border-brand-green"
                />
                <button
                  type="submit"
                  className="cursor-pointer border border-brand-green bg-brand-green px-4 py-1.5 text-[13.5px] font-bold text-white transition hover:bg-brand-green-deep"
                >
                  {t("Search", "খুঁজুন")}
                </button>
                {mediaPageSearch.trim() && (
                  <button
                    type="button"
                    onClick={() => {
                      setMediaPageSearch("");
                      void loadMedia("");
                    }}
                    className="cursor-pointer border border-[#8c8f94] bg-white px-3 py-1.5 text-[13.5px] font-semibold text-[#1d2327] hover:bg-slate-50"
                  >
                    {t("Clear", "মুছুন")}
                  </button>
                )}
              </form>

              {mediaLoading ? (
                <div className="border border-[#c3c4c7] bg-white p-10 text-center text-[14px] text-[#50575e]">
                  {t("Loading media library...", "মিডিয়া লাইব্রেরি লোড হচ্ছে...")}
                </div>
              ) : mediaFiles.length === 0 ? (
                <div className="border border-[#c3c4c7] bg-white p-10 text-center text-[14px] text-[#50575e]">
                  {t(
                    "No images uploaded to ImageKit yet.",
                    "ImageKit-এ এখনো কোনো ছবি আপলোড করা হয়নি।"
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                  {mediaFiles.map((file) => (
                    <div
                      key={file.fileId}
                      className="flex flex-col border border-[#c3c4c7] bg-white"
                    >
                      <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-200">
                        <Image
                          src={file.thumbnailUrl || file.url}
                          alt={file.name}
                          fill
                          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
                          className="object-cover object-center"
                        />
                      </div>
                      <div className="flex flex-1 flex-col justify-between gap-2 p-2.5 text-[12px]">
                        <div>
                          <p
                            className="truncate font-semibold text-[#1d2327]"
                            title={file.name}
                          >
                            {file.name}
                          </p>
                          <p className="text-[#50575e]">
                            {file.width > 0 && file.height > 0
                              ? `${file.width}×${file.height} • `
                              : ""}
                            {formatBytes(file.size)}
                          </p>
                        </div>
                        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2">
                          <button
                            type="button"
                            onClick={() => void handleCopyUrl(file.url)}
                            className="cursor-pointer font-semibold text-[#2271b1] hover:underline"
                          >
                            {copiedUrl === file.url
                              ? t("Copied ✓", "কপি হয়েছে ✓")
                              : t("Copy URL", "লিঙ্ক কপি")}
                          </button>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setForm((prev) => ({
                                  ...prev,
                                  image: file.url,
                                  imageFileId: file.fileId,
                                }));
                                setView("editor");
                                showNotice(
                                  "success",
                                  t(
                                    "Image set as Featured Image in editor.",
                                    "ছবিটি এডিটরের ফিচার্ড ইমেজ হিসেবে বসানো হয়েছে।"
                                  )
                                );
                              }}
                              className="cursor-pointer font-semibold text-brand-green hover:underline"
                            >
                              {t("Use", "ব্যবহার")}
                            </button>
                            {!file.fileId.startsWith("article-") && (
                              <button
                                type="button"
                                disabled={deletingFileId === file.fileId}
                                onClick={() => void handleDeleteMedia(file)}
                                className="cursor-pointer font-semibold text-brand-red hover:underline disabled:opacity-50"
                              >
                                {deletingFileId === file.fileId
                                  ? t("Deleting...", "মুছছে...")
                                  : t("Delete", "মুছুন")}
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      {/* Media Picker Modal (Featured Image & Add Media Inline Insert) */}
      {mediaPickerOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
          onClick={closeMediaPicker}
        >
          <div
            className="flex max-h-[85vh] w-full max-w-[920px] flex-col border border-[#c3c4c7] bg-white shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#c3c4c7] px-5 py-3">
              <h2 className="text-[17px] font-bold text-[#1d2327]">
                {mediaPickerMode === "inline"
                  ? t(
                      "Add Media — Insert image into story",
                      "Add Media — সংবাদের ভেতরে ছবি যোগ করুন"
                    )
                  : t(
                      "Choose Featured Image from Media Library",
                      "মিডিয়া লাইব্রেরি থেকে ফিচার্ড ইমেজ বাছুন"
                    )}
              </h2>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={modalUploading}
                  onClick={() => modalUploadInputRef.current?.click()}
                  className="cursor-pointer bg-brand-green px-3 py-1.5 text-[13px] font-bold text-white transition hover:bg-brand-green-deep disabled:opacity-60"
                >
                  {modalUploading
                    ? t("Uploading...", "আপলোড হচ্ছে...")
                    : t("+ Upload & Insert", "+ নতুন ছবি আপলোড করে বসান")}
                </button>
                <input
                  ref={modalUploadInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) =>
                    void handleModalDirectUpload(e.target.files?.[0])
                  }
                />
                <button
                  type="button"
                  onClick={closeMediaPicker}
                  className="cursor-pointer px-2 py-1 text-[18px] text-[#50575e] hover:text-brand-red"
                  aria-label={t("Close", "বন্ধ করুন")}
                >
                  ✕
                </button>
              </div>
            </div>

            {/* Modal Search Bar */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void searchModalMedia(modalMediaSearch);
              }}
              className="flex flex-wrap items-center gap-2 border-b border-[#c3c4c7] bg-[#f6f7f7] px-5 py-2.5"
            >
              <div className="relative min-w-[200px] flex-1">
                <input
                  type="search"
                  value={modalMediaSearch}
                  onChange={(e) => {
                    const next = e.target.value;
                    setModalMediaSearch(next);
                    if (!next.trim()) {
                      setModalMediaResults(null);
                    }
                  }}
                  placeholder={t(
                    "Search image by name or news title...",
                    "ছবির নাম বা সংবাদের শিরোনাম লিখে খুঁজুন..."
                  )}
                  className="w-full border border-[#8c8f94] bg-white px-3 py-1.5 pr-8 text-[14px] text-[#1d2327] outline-none focus:border-brand-green focus:ring-1 focus:ring-brand-green"
                />
                {modalMediaSearch && (
                  <button
                    type="button"
                    aria-label={t("Clear search", "সার্চ মুছুন")}
                    onClick={() => {
                      setModalMediaSearch("");
                      setModalMediaResults(null);
                    }}
                    className="absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer text-[13px] font-bold text-slate-400 hover:text-brand-red"
                  >
                    ✕
                  </button>
                )}
              </div>
              <button
                type="submit"
                disabled={modalMediaSearching}
                className="cursor-pointer border border-brand-green bg-brand-green px-4 py-1.5 text-[13.5px] font-bold text-white transition hover:bg-brand-green-deep disabled:opacity-60"
              >
                {modalMediaSearching
                  ? t("Searching...", "খোঁজা হচ্ছে...")
                  : t("Search", "খুঁজুন")}
              </button>
              <span className="text-[12.5px] font-medium text-[#50575e]">
                {modalMediaSearching
                  ? t("Searching...", "খোঁজা হচ্ছে...")
                  : `${fmtNum(displayedModalMedia.length)} ${t("images", "টি ছবি")}`}
              </span>
            </form>

            <div className="flex-1 overflow-y-auto p-5">
              {mediaLoading ? (
                <div className="py-12 text-center text-[14px] text-[#50575e]">
                  {t("Loading images...", "ছবি লোড হচ্ছে...")}
                </div>
              ) : displayedModalMedia.length === 0 ? (
                <div className="space-y-3 py-12 text-center text-[14px] text-[#50575e]">
                  <p>
                    {modalMediaSearch.trim()
                      ? t(
                          `No images found matching "${modalMediaSearch.trim()}".`,
                          `"${modalMediaSearch.trim()}" নামে কোনো ছবি পাওয়া যায়নি।`
                        )
                      : t(
                          "No images in media library yet. Click the green button above to upload.",
                          "মিডিয়া লাইব্রেরিতে এখনো কোনো ছবি নেই। উপরের সবুজ বাটনে ক্লিক করে আপলোড করুন।"
                        )}
                  </p>
                  {modalMediaSearch.trim() && (
                    <button
                      type="button"
                      onClick={() => {
                        setModalMediaSearch("");
                        setModalMediaResults(null);
                      }}
                      className="cursor-pointer border border-[#8c8f94] bg-white px-3 py-1 text-[13px] font-semibold text-[#1d2327] hover:border-brand-green hover:text-brand-green"
                    >
                      {t("Clear search", "সার্চ মুছে সব ছবি দেখুন")}
                    </button>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                  {displayedModalMedia.map((file) => {
                    const selected =
                      mediaPickerMode === "featured" && form.image === file.url;
                    return (
                      <button
                        key={file.fileId}
                        type="button"
                        onClick={() => handleMediaSelect(file)}
                        className={`group cursor-pointer border-2 bg-white text-left transition ${
                          selected
                            ? "border-brand-green"
                            : "border-slate-200 hover:border-brand-green"
                        }`}
                      >
                        <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-200">
                          <Image
                            src={file.thumbnailUrl || file.url}
                            alt={file.name}
                            fill
                            sizes="220px"
                            className="object-cover object-center transition-transform duration-300 group-hover:scale-[1.03]"
                          />
                        </div>
                        <div
                          className="truncate px-2 py-1.5 text-[12px] font-medium text-[#1d2327]"
                          title={file.name}
                        >
                          {file.name}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
