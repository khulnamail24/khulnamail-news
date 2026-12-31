"use client";

import { useEffect, useState } from "react";
import { useAdminLang } from "@/components/admin/AdminLangContext";
import NewYearCelebration from "@/components/NewYearCelebration";

interface CelebrationSettingCardProps {
  onNotice: (type: "success" | "error", text: string) => void;
  onUnauthorized: () => void;
}

export default function CelebrationSettingCard({
  onNotice,
  onUnauthorized,
}: CelebrationSettingCardProps) {
  const { t } = useAdminLang();
  const [enabled, setEnabled] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [previewKey, setPreviewKey] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await fetch("/api/settings/celebration", {
          cache: "no-store",
        });
        const data = (await res.json()) as { enabled?: boolean };
        if (active && res.ok) {
          setEnabled(Boolean(data.enabled));
        }
      } catch {
        // Leave default false
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, []);

  async function handleToggle() {
    const next = !enabled;
    setSaving(true);
    try {
      const res = await fetch("/api/settings/celebration", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enabled: next }),
      });

      if (res.status === 401) {
        onUnauthorized();
        return;
      }

      const data = (await res.json()) as { enabled?: boolean; error?: string };
      if (!res.ok) {
        onNotice(
          "error",
          data.error ||
            t(
              "Failed to update celebration setting.",
              "উদযাপন সেটিং আপডেট করা যায়নি।"
            )
        );
        return;
      }

      const savedValue = Boolean(data.enabled);
      setEnabled(savedValue);
      onNotice(
        "success",
        savedValue
          ? t(
              "Happy New Year 2027 Celebration Animation turned ON for homepage visitors!",
              "হ্যাপি নিউ ইয়ার ২০২৭ উদযাপন অ্যানিমেশন চালু করা হয়েছে!"
            )
          : t(
              "Happy New Year 2027 Celebration Animation turned OFF.",
              "হ্যাপি নিউ ইয়ার ২০২৭ উদযাপন অ্যানিমেশন বন্ধ করা হয়েছে।"
            )
      );
    } catch {
      onNotice(
        "error",
        t(
          "Lost connection to server.",
          "সার্ভারের সাথে সংযোগ বিচ্ছিন্ন হয়েছে।"
        )
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <div className="border border-[#c3c4c7] border-l-4 border-l-amber-500 bg-white p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-lg" aria-hidden="true">
                🎆
              </span>
              <h2 className="text-[16px] font-bold text-[#1d2327]">
                {t(
                  "Happy New Year 2027 Celebration Animation",
                  "হ্যাপি নিউ ইয়ার ২০২৭ উদযাপন অ্যানিমেশন"
                )}
              </h2>
              <span
                className={`px-2 py-0.5 text-[11px] font-bold ${
                  loading
                    ? "bg-slate-200 text-slate-600"
                    : enabled
                      ? "bg-brand-green text-white"
                      : "bg-slate-200 text-slate-700"
                }`}
              >
                {loading
                  ? t("Loading...", "লোড হচ্ছে...")
                  : enabled
                    ? t("ON (Live)", "চালু (ON)")
                    : t("OFF", "বন্ধ (OFF)")}
              </span>
            </div>
            <p className="mt-1 text-[13.5px] text-[#50575e]">
              {t(
                "When enabled, confetti and fireworks play when visitors open the homepage.",
                "চালু থাকলে দর্শকরা হোমপেজ খুললে কনফেটি ও আতশবাজির অ্যানিমেশন চলবে।"
              )}
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setPreviewKey(Date.now())}
              className="cursor-pointer border border-[#2271b1] bg-white px-3 py-1.5 text-[13px] font-semibold text-[#2271b1] transition hover:bg-[#2271b1] hover:text-white"
            >
              {t("▶ Preview", "▶ প্রিভিউ দেখুন")}
            </button>

            <button
              type="button"
              role="switch"
              aria-checked={enabled}
              disabled={loading || saving}
              onClick={() => void handleToggle()}
              className={`relative inline-flex h-9 min-w-[116px] cursor-pointer items-center justify-center gap-2 border px-3 text-[13px] font-bold transition disabled:cursor-not-allowed disabled:opacity-60 ${
                enabled
                  ? "border-brand-red bg-brand-red text-white hover:bg-[#b30000]"
                  : "border-brand-green bg-brand-green text-white hover:bg-brand-green-deep"
              }`}
            >
              {saving
                ? t("Saving...", "সেভ হচ্ছে...")
                : enabled
                  ? t("Turn OFF", "বন্ধ করুন (OFF)")
                  : t("Turn ON", "চালু করুন (ON)")}
            </button>
          </div>
        </div>
      </div>

      {previewKey !== null && (
        <NewYearCelebration
          key={previewKey}
          enabled
          isPreview
          onClose={() => setPreviewKey(null)}
        />
      )}
    </>
  );
}
