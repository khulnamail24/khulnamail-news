interface AdSlotProps {
  label: string;
  hint: string;
  className?: string;
}

function PlaceholderSlot({ label, hint, className = "" }: AdSlotProps) {
  return (
    <div
      className={`flex w-full flex-col items-center justify-center rounded-md border border-dashed border-slate-300 bg-slate-100/80 px-4 py-6 text-center dark:border-slate-700 dark:bg-[#1a1f29] ${className}`}
    >
      <span className="text-xs font-semibold tracking-wider text-slate-500 dark:text-slate-400">
        {label}
      </span>
      <span className="mt-1 text-sm font-medium text-slate-400 dark:text-slate-500">
        {hint}
      </span>
    </div>
  );
}

export default function SidebarWidgetArea() {
  return (
    <div className="flex h-full flex-col gap-5">
      {/* Ad Slot 1 */}
      <PlaceholderSlot
        label="বিজ্ঞাপন"
        hint="৩০০ × ২৫০ ব্যানার স্পেস"
        className="min-h-[250px]"
      />

      {/* Ad Slot 2 */}
      <PlaceholderSlot
        label="বিজ্ঞাপন / উইজেট"
        hint="৩০০ × ২৫০ ব্যানার বা উইজেট স্পেস"
        className="min-h-[250px]"
      />

      {/* Flexible Widget Slot */}
      <PlaceholderSlot
        label="উইজেট স্পেস"
        hint="পোল, ফেসবুক পেজ বা কাস্টম উইজেট"
        className="min-h-[150px] flex-1"
      />
    </div>
  );
}
