import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2, Clock, Briefcase, Banknote, Phone } from "lucide-react";
import { connectDB } from "@/lib/db";
import { OverseasJob } from "@/models/overseas";
import { getSiteShellData, serializeDoc } from "@/lib/public-data";
import { localizeField, type AppLocale } from "@/lib/utils";
import { Badge } from "@/components/ui/primitives";
import { WhatsAppButton } from "@/components/shared/WhatsAppButton";
import { JobApplicationForm } from "@/components/visa/JobApplicationForm";

export const dynamic = "force-dynamic";

export default async function JobDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const appLocale = (locale === "bn" ? "bn" : "en") as AppLocale;
  await connectDB();

  const [jobDoc, shell] = await Promise.all([
    OverseasJob.findOne({ slug, isPublished: true }).lean(),
    getSiteShellData(),
  ]);

  if (!jobDoc) notFound();
  const job = serializeDoc(jobDoc);
  const title = localizeField(job.title, appLocale);
  const country = localizeField(job.countryName, appLocale);
  const whatsappNumber = shell.settings?.whatsappNumber || "+8801805051199";
  const hotline = shell.settings?.hotline || "+880 1805-051199";

  const reqs =
    (appLocale === "bn" && job.requirements?.bn?.length ? job.requirements.bn : job.requirements?.en) || [];

  return (
    <div className="bg-[#EFF6FF]/35 py-10">
      <div className="mx-auto max-w-6xl px-4">
        <Link href={`/${appLocale}/visa`} className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0057D9] hover:underline">
          <ArrowLeft className="h-4 w-4" />
          <span>{appLocale === "bn" ? "সব বিদেশি চাকরি" : "Back to Overseas Jobs"}</span>
        </Link>

        <div className="mt-6 grid gap-8 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 sm:p-8">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="blue">{job.flagEmoji} {country}</Badge>
                {job.isDemo && <Badge variant="warning">Sample Listing</Badge>}
              </div>
              <h1 className="mt-3 text-3xl font-extrabold text-[#062B5B]">{title}</h1>
              {job.employerApproved && (
                <p className="mt-1 text-sm font-medium text-[#64748B]">
                  Employer: {localizeField(job.employerName, appLocale)}
                </p>
              )}

              <div className="mt-6 grid gap-4 rounded-xl bg-[#EFF6FF]/60 p-4 sm:grid-cols-3">
                <div className="flex items-start gap-2.5">
                  <Clock className="mt-0.5 h-4 w-4 text-[#0057D9]" />
                  <div className="text-xs">
                    <div className="text-[#64748B]">Working Hours</div>
                    <div className="font-bold text-[#0F172A]">{localizeField(job.workingHours, appLocale)}</div>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <Banknote className="mt-0.5 h-4 w-4 text-[#0057D9]" />
                  <div className="text-xs">
                    <div className="text-[#64748B]">Monthly Salary</div>
                    <div className="font-bold text-[#0057D9]">{localizeField(job.salaryDisplay, appLocale)}</div>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <Briefcase className="mt-0.5 h-4 w-4 text-[#0057D9]" />
                  <div className="text-xs">
                    <div className="text-[#64748B]">Contract & Cost</div>
                    <div className="font-bold text-[#0F172A]">
                      {localizeField(job.contractDuration, appLocale)} • {localizeField(job.processingCostDisplay, appLocale)}
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-6 space-y-4">
                <h2 className="font-bold text-[#062B5B]">Job Description</h2>
                <p className="text-sm leading-relaxed text-[#0F172A]">
                  {localizeField(job.description, appLocale)}
                </p>

                <h2 className="pt-2 font-bold text-[#062B5B]">Requirements</h2>
                <ul className="space-y-2 text-sm">
                  {reqs.map((r: string, i: number) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                      <span>{r}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 flex flex-wrap gap-3 border-t border-[#E2E8F0] pt-5">
                <WhatsAppButton
                  phone={whatsappNumber}
                  message={`Assalamu Alaikum, I am inquiring about ${title} in ${country}.`}
                  label={appLocale === "bn" ? "হোয়াটসঅ্যাপ জিজ্ঞাসা" : "WhatsApp Inquiry"}
                />
                <a
                  href={`tel:${hotline.replace(/[^\d+]/g, "")}`}
                  className="inline-flex h-11 items-center gap-2 rounded-xl border border-[#E2E8F0] bg-white px-4 text-sm font-semibold text-[#0F172A] hover:bg-[#EFF6FF]"
                >
                  <Phone className="h-4 w-4 text-[#0057D9]" />
                  <span>{hotline}</span>
                </a>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-sm">
            <JobApplicationForm
              locale={appLocale}
              jobId={job._id}
              jobTitle={title}
              countrySlug={job.countrySlug}
              sourcePage={`/${appLocale}/visa/jobs/${job.slug}`}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
