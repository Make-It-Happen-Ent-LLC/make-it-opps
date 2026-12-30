import { redirect } from "next/navigation";
import { staffAuth } from "../../lib/staff";

async function signIn(form: FormData) {
  "use server";
  const auth = staffAuth();
  const email = process.env.DJYS_STAFF_EMAIL;
  if (!auth || !email) redirect("/dashboard?failed=1");
  const otp = form.get("otp");
  if (otp === null) {
    if (String(form.get("email")).trim().toLowerCase() === email.toLowerCase()) {
      const result = await auth.emailOtp.sendVerificationOtp({ email, type: "sign-in" });
      if (result.error) redirect("/dashboard?failed=1");
    }
    redirect("/dashboard?code=1");
  }
  if (typeof otp !== "string" || !/^\d{6}$/.test(otp)) redirect("/dashboard?code=1&failed=1");
  const result = await auth.signIn.emailOtp({ email, otp });
  redirect(result.error ? "/dashboard?code=1&failed=1" : "/dashboard");
}

export function Login({ failed, code }: { failed: boolean; code: boolean }) {
  return <main className="section"><h1>DJ YS staff sign-in</h1>
    {staffAuth() && process.env.DJYS_STAFF_EMAIL ? <form action={signIn}>
      {code ? <>
        <p>If your address is authorized, check your inbox for a code.</p>
        <label>Sign-in code <input required name="otp" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" /></label>
        <a href="/dashboard">Start over</a>
      </> : <label>Email <input required name="email" type="email" autoComplete="email" /></label>}
      <button>{code ? "Sign in" : "Email me a code"}</button>
      {failed && <p role="alert">Sign-in failed. Please try again.</p>}
    </form> : <p>Staff sign-in is unavailable.</p>}
  </main>;
}
