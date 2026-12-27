import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { business } from "@/lib/content";
import { endSession } from "@/lib/owner-auth";
import { resetChoices, resetOwnerPassword, type ResetProblem } from "@/lib/owner-reset";

const PROBLEMS: Record<Exclude<ResetProblem, "link">, string> = {
  username: "Choose which login to reset.",
  short: "Use at least 12 characters for the new password.",
  long: "Use no more than 256 characters for the password.",
  match: "Those passwords did not match. Nothing was saved.",
  save: "Your password could not be saved. Try again in a minute.",
};

const field = "h-12 border border-sand bg-paper px-3.5 font-ui text-[15px] text-ink";

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string | string[]; error?: string }>;
}) {
  const { token: given, error } = await searchParams;
  const token = typeof given === "string" ? given : "";
  // Opening the link changes nothing, so an inbox that previews links cannot use it up.
  const usernames = await resetChoices(token);
  const problem = error && error in PROBLEMS ? PROBLEMS[error as keyof typeof PROBLEMS] : null;

  async function savePassword(formData: FormData) {
    "use server";
    const failed = await resetOwnerPassword({
      token,
      username: String(formData.get("username") ?? ""),
      newPassword: String(formData.get("newPassword") ?? ""),
      confirmPassword: String(formData.get("confirmPassword") ?? ""),
    });
    if (failed) redirect(`/owner/reset-password?token=${encodeURIComponent(token)}&error=${failed}`);
    await endSession();
    redirect("/owner/login?password=changed");
  }

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-[420px] flex-col items-center justify-center gap-6 px-6 py-16">
      <Image src="/logo-seal.webp" alt="" width={220} height={220} className="h-28 w-28" />
      <div className="flex flex-col items-center gap-1 text-center">
        <h1 className="display m-0 text-[40px]">New password</h1>
        <p className="text-[17px] italic text-sage">{business.name}</p>
      </div>

      {!usernames ? (
        <>
          <p role="alert" className="dashed-frame w-full bg-paper px-4 py-3 text-center font-ui text-[14px] leading-relaxed text-bark">
            This reset link has expired or was already used.
          </p>
          <Link href="/owner/forgot-password" className="py-2 font-ui text-[14px] text-brown underline underline-offset-4">
            Get a new link
          </Link>
        </>
      ) : (
        <>
          {problem ? (
            <p role="alert" className="w-full border border-brown bg-paper px-4 py-3 text-center font-ui text-[13px] font-semibold text-brown">
              {problem}
            </p>
          ) : null}
          <form action={savePassword} className="flex w-full flex-col gap-3">
            <label className="flex flex-col gap-1.5">
              <span className="font-ui text-[12px] font-semibold text-muted">Username</span>
              {usernames.length === 1 ? (
                <input name="username" value={usernames[0]} readOnly autoComplete="username" className={field} />
              ) : (
                <select name="username" required defaultValue="" className={field}>
                  <option value="" disabled>Choose a login</option>
                  {usernames.map((name) => <option key={name} value={name}>{name}</option>)}
                </select>
              )}
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-ui text-[12px] font-semibold text-muted">New password</span>
              <input name="newPassword" type="password" autoComplete="new-password" required minLength={12} maxLength={256} className={field} />
              <span className="font-ui text-[12px] leading-relaxed text-muted">At least 12 characters. A few words together are easy to remember.</span>
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-ui text-[12px] font-semibold text-muted">Confirm new password</span>
              <input name="confirmPassword" type="password" autoComplete="new-password" required minLength={12} maxLength={256} className={field} />
            </label>
            <button type="submit" className="stamp mt-1 !min-h-13">Save new password</button>
          </form>
        </>
      )}
    </div>
  );
}
