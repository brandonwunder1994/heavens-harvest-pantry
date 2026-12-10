import type { Metadata } from "next";
import Link from "@/components/ShopLink";
import { PageHeader } from "@/components/PageHeader";
import { CONTACT_EMAIL } from "@/lib/public-site";

export const metadata: Metadata = {
  alternates: { canonical: "/contact" },
  title: "Contact us",
  description: "Questions about an order, a flavor, allergens, or a gift? Email Heaven's Harvest Pantry and we will write back.",
};

export default function ContactPage() {
  return (
    <>
      <PageHeader
        eyebrow="Contact us"
        title="We would love to hear from you."
        standfirst="Questions about an order, a flavor, allergens, a gift, or something special you have in mind? Send us an email and we will write back."
      />
      <section className="mx-auto mt-12 flex w-full max-w-[820px] flex-col items-center gap-8 px-6 pb-20 text-center sm:px-10">
        <div className="dashed-frame flex w-full flex-col items-center gap-3 bg-paper px-6 py-8">
          <div className="small-caps">Email</div>
          <a href={`mailto:${CONTACT_EMAIL}`} className="display break-all text-[24px] text-brown underline decoration-sage underline-offset-4 hover:text-sage sm:text-[32px]">
            {CONTACT_EMAIL}
          </a>
          <p className="max-w-xl text-[18px] leading-snug text-bark">
            If it is about an order, include the name it was placed under so we can find it quickly.
          </p>
        </div>
        <Link href="/menu" className="stamp w-fit">See the lineup</Link>
      </section>
    </>
  );
}
