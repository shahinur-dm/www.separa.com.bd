import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#EFF6FF] px-4 text-center">
      <div className="max-w-md rounded-3xl border border-[#E2E8F0] bg-white p-8 shadow-lg">
        <span className="inline-block rounded-full bg-[#EFF6FF] px-3 py-1 text-xs font-bold text-[#0057D9]">
          404 — PAGE NOT FOUND
        </span>
        <h1 className="mt-4 text-2xl font-extrabold text-[#062B5B]">
          We could not find that page
        </h1>
        <p className="mt-2 text-sm text-[#64748B]">
          The page you requested may have moved or is no longer available. Return to our homepage to explore Hajj, Umrah, Visa, Air Tickets, and Tour services.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href="/en"
            className="rounded-xl bg-[#0057D9] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#062B5B]"
          >
            Go to English Home
          </Link>
          <Link
            href="/bn"
            className="rounded-xl border border-[#E2E8F0] bg-white px-5 py-2.5 text-sm font-semibold text-[#0F172A] hover:bg-[#EFF6FF]"
          >
            বাংলা হোমপেজ
          </Link>
        </div>
      </div>
    </main>
  );
}
