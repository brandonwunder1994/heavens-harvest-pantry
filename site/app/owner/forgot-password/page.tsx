import Image from "next/image";
import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { spend } from "@/lib/attempts";
import { business } from "@/lib/content";
import { sendResetLink } from "@/lib/owner-reset";

export default async function ForgotPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ sent?: string; error?: string }>;
}) {
  const { sent, error } = await searchParams;

  async function requestLink() {
    "use server";
    const from = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
    if (!spend(`owner-reset:${from}`, 5, 60 * 60_000)) redirect("/owner/forgot-password?error=slow");
    redirect((await sendResetLink()) ? "/owner/forgot-password?sent=1" : "/owner/forgot-password?error=send");
  }

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-[420px] flex-col items-center justify-center gap-6 px-6 py-16">
      <Image src="/logo-seal.webp" alt="" width={220} height={220} className="h-28 w-28" />
      <div className="flex flex-col items-center gap-1 text-center">
        <h1 className="display m-0 text-[40px]">Forgot password</h1>
        <p className="text-[17px] italic text-sage">{business.name}</p>
      </div>

      {sent ? (
        <p role="status" className="w-full border border-sage bg-paper px-4 py-3 text-center font-ui text-[14px] leading-relaxed text-sage-deep">
          We sent a reset link to the pantry&apos;s email. It works once, for the next hour. If you don&apos;t see it, check spam.
        </p>
      ) : (
        <>
          {error ? (
            <p role="alert" className="w-full border border-brown bg-paper px-4 py-3 text-center font-ui text-[13px] font-semibold text-brown">
              {error === "slow" ? "Too many tries. Wait an hour and try again." : "We could not send the email. Try again in a minute, or ask Brandon for help."}
            </p>
          ) : null}
          <p className="max-w-[34ch] text-center font-ui text-[14px] leading-relaxed text-muted">
            We&apos;ll email a link to the pantry&apos;s inbox. Open it to choose a new password.
          </p>
          <form action={requestLink} className="flex w-full flex-col">
            <button type="submit" className="stamp !min-h-13">Email me a reset link</button>
          </form>
        </>
      )}

      <Link href="/owner/login" className="py-2 font-ui text-[14px] text-brown underline underline-offset-4">
        Back to sign in
      </Link>
    </div>
  );
}
