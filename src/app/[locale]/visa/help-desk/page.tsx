import Link from "next/link";
import { ArrowLeft, CheckCircle2, Phone } from "lucide-react";
import { getVisaRecruitmentData, getSiteShellData } from "@/lib/public-data";
import { localizeField, type AppLocale } from "@/lib/utils";
import { Badge } from "@/components/ui/primitives";
import { WhatsAppButton } from "@/components/shared/WhatsAppButton";

export const dynamic = "force-dynamic";

export default async function HelpDeskPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const appLocale = (locale === "bn" ? "bn" : "en") as AppLocale;
  const [data, shell] = await Promise.all([getVisaRecruitmentData(), getSiteShellData()]);
  const items = data.helpDesk || [];
  const hotline = shell.settings?.hotline || "+880 1805-051199";
  const whatsappNumber = shell.settings?.whatsappNumber || "+8801805051199";

  return (
    <div className="bg-[#EFF6FF]/40 py-12">
      <div className="mx-auto max-w-5xl px-4">
        <Link href={`/${appLocale}/visa`} className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0057D9] hover:underline">
          <ArrowLeft className="h-4 w-4" />
          <span>{appLocale === "bn" ? "ভিসা ও চাকরি পেজে ফিরুন" : "Back to Visa & Jobs"}</span>
        </Link>

        <div className="mt-4 mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="text-3xl font-extrabold text-[#062B5B]">
              {appLocale === "bn" ? "যাত্রী হেল্প ডেস্ক ও নির্দেশনা" : "Passenger Help Desk"}
            </h1>
            <p className="mt-2 text-sm text-[#64748B]">
              {appLocale === "bn"
                ? "বিদেশগামী কর্মীদের প্রয়োজনীয় কাগজপত্র, বিমানবন্দর নির্দেশনা ও হেল্পলাইন সহায়তা।"
                : "Outbound worker instructions, document checklists, airport procedures, and Q&A."}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <a
              href={`tel:${hotline.replace(/[^\d+]/g, "")}`}
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#0057D9] px-4 text-sm font-bold text-white"
            >
              <Phone className="h-4 w-4" />
              <span>{hotline}</span>
            </a>
            <WhatsAppButton
              phone={whatsappNumber}
              message="Assalamu Alaikum, I need Passenger Help Desk assistance."
              label="WhatsApp Support"
            />
          </div>
        </div>

        <div className="space-y-5">
          {items.map((item: {
            _id: string;
            category: string;
            question: { en: string; bn?: string };
            answer: { en: string; bn?: string };
            checklistItems?: { en: string[]; bn: string[] };
          }) => {
            const checklist =
              (appLocale === "bn" && item.checklistItems?.bn?.length
                ? item.checklistItems.bn
                : item.checklistItems?.en) || [];

            return (
              <div key={item._id} className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs">
                <Badge variant="blue">{item.category.toUpperCase()}</Badge>
                <h2 className="mt-2 text-xl font-bold text-[#062B5B]">
                  {localizeField(item.question, appLocale)}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#0F172A]">
                  {localizeField(item.answer, appLocale)}
                </p>

                {checklist.length > 0 && (
                  <ul className="mt-4 grid gap-2 rounded-xl bg-[#EFF6FF]/60 p-4 text-xs sm:grid-cols-2">
                    {checklist.map((c, idx) => (
                      <li key={idx} className="flex items-start gap-2 font-medium text-[#062B5B]">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0057D9]" />
                        <span>{c}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
