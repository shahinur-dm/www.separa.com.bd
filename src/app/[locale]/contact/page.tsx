import { MapPin, Phone, Mail, Clock, Navigation } from "lucide-react";
import { getSiteShellData } from "@/lib/public-data";
import { localizeField, type AppLocale } from "@/lib/utils";
import { Badge } from "@/components/ui/primitives";
import { WhatsAppButton } from "@/components/shared/WhatsAppButton";
import { ContactFormClient } from "@/components/contact/ContactFormClient";

export const dynamic = "force-dynamic";

export default async function ContactPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const appLocale = (locale === "bn" ? "bn" : "en") as AppLocale;
  const shell = await getSiteShellData();
  const s = shell.settings;

  const address = localizeField(
    s?.headOfficeAddress,
    appLocale,
    "55B Noakhali Tower (Lift 12), Purana Paltan, Dhaka-1000, Bangladesh."
  );
  const hours = localizeField(
    s?.officeHours,
    appLocale,
    "Saturday – Thursday: 10:00 AM – 7:00 PM"
  );
  const hotline = s?.hotline || "+880 1805-051199";
  const whatsappNumber = s?.whatsappNumber || "+8801805051199";
  const email = s?.email || "info@separa.com.bd";

  return (
    <div className="bg-[#EFF6FF]/40 py-12">
      <div className="mx-auto max-w-7xl px-4">
        <div className="mb-10 max-w-2xl">
          <Badge variant="navy">CONTACT &amp; HEAD OFFICE</Badge>
          <h1 className="mt-2 text-3xl font-extrabold text-[#062B5B] sm:text-4xl">
            {appLocale === "bn" ? "আমাদের সাথে যোগাযোগ করুন" : "Contact Shukran Air International & SEPARA Overseas"}
          </h1>
          <p className="mt-2 text-sm text-[#64748B]">
            {appLocale === "bn"
              ? "হজ, ওমরাহ, এয়ার টিকেট, ট্যুর বা বিদেশে কর্মসংস্থান সংক্রান্ত যেকোনো তথ্যের জন্য আমাদের অফিসে আসুন অথবা মেসেজ পাঠান।"
              : "Visit our Purana Paltan Head Office or submit an inquiry below for prompt assistance."}
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-5">
          <div className="space-y-6 lg:col-span-2">
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs space-y-4">
              <h2 className="text-lg font-extrabold text-[#062B5B]">
                {appLocale === "bn" ? "প্রধান কার্যালয়" : "Head Office Details"}
              </h2>

              <div className="flex items-start gap-3 text-sm">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#0057D9]" />
                <span>{address}</span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <Phone className="h-5 w-5 shrink-0 text-[#0057D9]" />
                <a href={`tel:${hotline.replace(/[^\d+]/g, "")}`} className="font-bold text-[#0057D9]">
                  {hotline}
                </a>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <Mail className="h-5 w-5 shrink-0 text-[#0057D9]" />
                <a href={`mailto:${email}`} className="hover:underline">
                  {email}
                </a>
              </div>
              <div className="flex items-center gap-3 text-sm text-[#64748B]">
                <Clock className="h-5 w-5 shrink-0 text-[#0057D9]" />
                <span>{hours}</span>
              </div>

              <div className="flex flex-wrap gap-2 pt-2">
                <WhatsAppButton
                  phone={whatsappNumber}
                  message="Assalamu Alaikum, I would like to contact your Purana Paltan office."
                  label="WhatsApp Inquiry"
                />
                <a
                  href={s?.googleMapDirectionsUrl || "https://maps.google.com/?q=Noakhali+Tower+Purana+Paltan+Dhaka"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 items-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-white px-4 text-sm font-semibold text-[#0F172A] hover:bg-[#EFF6FF]"
                >
                  <Navigation className="h-4 w-4 text-[#0057D9]" />
                  <span>Get Directions</span>
                </a>
              </div>
            </div>

            {s?.googleMapEmbedUrl && (
              <div className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-xs">
                <iframe
                  title="Purana Paltan Office Map"
                  src={s.googleMapEmbedUrl}
                  loading="lazy"
                  className="h-64 w-full border-0"
                />
              </div>
            )}
          </div>

          <div className="lg:col-span-3">
            <ContactFormClient locale={appLocale} />
          </div>
        </div>
      </div>
    </div>
  );
}
