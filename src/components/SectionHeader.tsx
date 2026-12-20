import Link from "next/link";

interface SectionHeaderProps {
  title: string;
  href: string;
  moreLabel?: string;
}

export default function SectionHeader({
  title,
  href,
  moreLabel = "সব খবর",
}: SectionHeaderProps) {
  return (
    <div>
      <div className="flex items-center justify-between pb-2.5">
        <div className="flex items-center gap-3">
          <span
            className="flex h-8 w-1.5 flex-col overflow-hidden rounded-full"
            aria-hidden="true"
          >
            <span className="h-1/2 w-full bg-brand-green" />
            <span className="h-1/2 w-full bg-brand-red" />
          </span>
          <h2 className="text-[24px] font-bold leading-none text-[#141715] dark:text-slate-100 xl:text-[28px]">
            {title}
          </h2>
        </div>

        <Link
          href={href}
          className="text-[15px] font-bold text-brand-red transition-colors hover:text-brand-green dark:hover:text-emerald-400"
        >
          {moreLabel} &raquo;
        </Link>
      </div>

      <div
        className="h-[3px] w-full bg-[linear-gradient(90deg,#026B06_0%,#026B06_35%,#E60000_35%,#E60000_50%,#e2e8f0_50%,#e2e8f0_100%)] dark:bg-[linear-gradient(90deg,#026B06_0%,#026B06_35%,#E60000_35%,#E60000_50%,#334155_50%,#334155_100%)]"
        aria-hidden="true"
      />
    </div>
  );
}
