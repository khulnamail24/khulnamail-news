import Link from "next/link";

export default function NewsNotFound() {
  return (
    <main className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col items-center justify-center px-4 py-20 text-center sm:px-6 lg:px-8">
      <div
        className="mb-5 flex h-1.5 w-24 overflow-hidden"
        aria-hidden="true"
      >
        <span className="h-full w-1/2 bg-brand-red" />
        <span className="h-full w-1/2 bg-brand-green" />
      </div>

      <h1 className="text-3xl font-bold text-[#141715] dark:text-white sm:text-4xl">
        সংবাদটি পাওয়া যায়নি
      </h1>
      <p className="mt-3 max-w-md text-[16px] text-slate-600 dark:text-slate-300">
        দুঃখিত, আপনি যে সংবাদটি খুঁজছেন তা সরানো হয়েছে বা লিংকটি সঠিক নয়।
      </p>

      <Link
        href="/"
        className="mt-6 inline-flex items-center gap-2 bg-brand-green px-6 py-2.5 text-[15px] font-bold text-white transition hover:bg-brand-green-deep"
      >
        হোমপেজে ফিরে যান &raquo;
      </Link>
    </main>
  );
}
