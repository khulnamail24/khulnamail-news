import Link from "next/link";
import { Suspense } from "react";
import { LATEST_NEWS } from "@/data/leadNews";
import { dedupeByHref } from "@/lib/articleDedupe";
import { getLivePublishedArticles } from "@/lib/liveArticles";
import { getLiveBreakingHeadlines } from "@/lib/liveHeadlines";

export interface TickerHeadline {
  id: string;
  title: string;
  href?: string;
}

const STATIC_TICKER_ITEMS: Array<{ id: string; title: string; href: string }> =
  LATEST_NEWS.slice(0, 12).map((item) => ({
    id: item.id,
    title: item.title,
    href: item.href,
  }));

function TickerSequence({
  items,
  duplicate = false,
}: {
  items: TickerHeadline[];
  duplicate?: boolean;
}) {
  return (
    <div
      className="flex shrink-0 items-center"
      aria-hidden={duplicate ? "true" : undefined}
    >
      {items.map((item) => {
        const inner = (
          <>
            <span
              className="inline-block h-2.5 w-2.5 shrink-0 bg-[#CC0000]"
              aria-hidden="true"
            />
            <span>{item.title}</span>
          </>
        );
        const key = duplicate ? `dup-${item.id}` : item.id;

        if (item.href) {
          return (
            <Link
              key={key}
              href={item.href}
              tabIndex={duplicate ? -1 : undefined}
              className="inline-flex shrink-0 items-center gap-2.5 whitespace-nowrap px-4 text-[15px] font-medium text-[#141715] transition-colors hover:text-[#CC0000] dark:text-slate-100 dark:hover:text-emerald-400 sm:text-[15.5px]"
            >
              {inner}
            </Link>
          );
        }

        return (
          <span
            key={key}
            className="inline-flex shrink-0 items-center gap-2.5 whitespace-nowrap px-4 text-[15px] font-medium text-[#141715] dark:text-slate-100 sm:text-[15.5px]"
          >
            {inner}
          </span>
        );
      })}
    </div>
  );
}

function BreakingTickerBar({ items }: { items: TickerHeadline[] }) {
  if (items.length === 0) return null;

  return (
    <aside
      aria-label="শিরোনাম"
      className="fixed inset-x-0 bottom-0 z-40 flex h-[42px] w-full items-stretch border-t border-slate-300 shadow-[0_-2px_10px_rgba(0,0,0,0.12)] dark:border-slate-700 print:hidden"
    >
      {/* Left Glossy Red শিরোনাম Badge */}
      <div className="relative z-10 flex shrink-0 items-center justify-center bg-[linear-gradient(180deg,#E60000_0%,#B80000_55%,#8C0000_100%)] px-4 text-[15.5px] font-bold tracking-wide text-white shadow-[2px_0_6px_rgba(0,0,0,0.2)] sm:px-5 sm:text-[16.5px]">
        <span>শিরোনাম</span>
      </div>

      {/* Scrolling Metallic Silver-Gray Marquee Track */}
      <div className="km-ticker-wrap flex min-w-0 flex-1 items-center overflow-hidden bg-[linear-gradient(180deg,#DCDCDC_0%,#F8F8F8_45%,#EDEDED_55%,#D4D4D4_100%)] dark:bg-[linear-gradient(180deg,#1a202a_0%,#252d3a_48%,#1d2430_55%,#151a22_100%)]">
        <div className="km-ticker-track">
          <TickerSequence items={items} />
          <TickerSequence items={items} duplicate />
        </div>
      </div>

      {/* Right Thin Glossy Green Edge Cap */}
      <div
        className="w-1.5 shrink-0 bg-[linear-gradient(180deg,#028A07_0%,#026B06_55%,#035B07_100%)] sm:w-2"
        aria-hidden="true"
      />
    </aside>
  );
}

async function LiveBreakingTicker() {
  const managed = await getLiveBreakingHeadlines(25);
  if (managed.length > 0) {
    return <BreakingTickerBar items={managed} />;
  }

  const liveArticles = await getLivePublishedArticles(15);
  const liveItems = liveArticles.map((article) => ({
    id: article.id,
    title: article.title,
    href: article.href,
  }));
  const merged = dedupeByHref([...liveItems, ...STATIC_TICKER_ITEMS]).slice(
    0,
    15
  );
  return <BreakingTickerBar items={merged} />;
}

export default function BreakingTicker() {
  return (
    <Suspense fallback={<BreakingTickerBar items={STATIC_TICKER_ITEMS} />}>
      <LiveBreakingTicker />
    </Suspense>
  );
}
