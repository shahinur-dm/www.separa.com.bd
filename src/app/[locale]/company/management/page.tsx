import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, UserCircle2, Phone } from "lucide-react";
import { getCompanyData } from "@/lib/public-data";
import { localizeField, type AppLocale } from "@/lib/utils";
import { Badge } from "@/components/ui/primitives";

export const dynamic = "force-dynamic";

export default async function ManagementBoardPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const appLocale = (locale === "bn" ? "bn" : "en") as AppLocale;
  const data = await getCompanyData();
  const members = data.team || [];

  return (
    <div className="bg-[#EFF6FF]/40 py-12">
      <div className="mx-auto max-w-7xl px-4">
        <Link href={`/${appLocale}/company`} className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0057D9] hover:underline">
          <ArrowLeft className="h-4 w-4" />
          <span>{appLocale === "bn" ? "প্রতিষ্ঠান পেজে ফিরুন" : "Back to Company"}</span>
        </Link>

        <div className="mt-4 mb-10">
          <Badge variant="navy">LEADERSHIP &amp; GOVERNANCE</Badge>
          <h1 className="mt-2 text-3xl font-extrabold text-[#062B5B] sm:text-4xl">
            {appLocale === "bn" ? "আমাদের ব্যবস্থাপনা পর্ষদ" : "Our Management Board"}
          </h1>
          <p className="mt-2 max-w-3xl text-sm text-[#64748B]">
            {appLocale === "bn"
              ? "চেয়ারম্যান, ব্যবস্থাপনা পরিচালক, শরিয়াহ পরামর্শক, জোনাল ডিরেক্টর ১–৫ এবং রিজার্ভেশন টিম।"
              : "Executive leadership, Shariah consultants, Zonal Directors 1–5, and reservation specialists."}
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {members.map((m: {
            _id: string;
            name: { en: string; bn?: string };
            designation: { en: string; bn?: string };
            photoUrl?: string;
            bio?: { en: string; bn?: string };
            contactInfo?: string;
          }) => (
            <div key={m._id} className="flex flex-col rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs">
              <div className="flex items-center gap-4">
                {m.photoUrl ? (
                  <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl border border-[#E2E8F0]">
                    <Image
                      src={m.photoUrl}
                      alt={localizeField(m.name, appLocale)}
                      fill
                      sizes="64px"
                      className="object-cover"
                    />
                  </div>
                ) : (
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#EFF6FF] text-[#0057D9]">
                    <UserCircle2 className="h-9 w-9" />
                  </div>
                )}
                <div>
                  <Badge variant="blue">{localizeField(m.designation, appLocale)}</Badge>
                  <h2 className="mt-1.5 text-lg font-bold text-[#062B5B]">
                    {localizeField(m.name, appLocale)}
                  </h2>
                </div>
              </div>
              {m.bio && (
                <p className="mt-4 text-sm leading-relaxed text-[#64748B]">
                  {localizeField(m.bio, appLocale)}
                </p>
              )}
              {m.contactInfo && (
                <div className="mt-auto pt-4 text-xs font-semibold text-[#0057D9] flex items-center gap-1.5">
                  <Phone className="h-3.5 w-3.5" />
                  <span>{m.contactInfo}</span>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
