import { redirect } from "next/navigation";
import { staffAuth } from "../../lib/staff";

async function signIn(form: FormData) {
  "use server";
  const auth = staffAuth();
  if (!auth) return;
  const result = await auth.signIn.email({
    email: String(form.get("email")), password: String(form.get("password")),
  });
  redirect(result.error ? "/dashboard?failed=1" : "/dashboard");
}

export function Login({ failed }: { failed: boolean }) {
  return <main className="section"><h1>DJ YS staff sign-in</h1>
    {staffAuth() ? <form action={signIn}>
      <label>Email <input required name="email" type="email" autoComplete="username" /></label>
      <label>Password <input required name="password" type="password" autoComplete="current-password" /></label>
      <button>Sign in</button>
      {failed && <p role="alert">Sign-in failed.</p>}
    </form> : <p>Staff sign-in is unavailable.</p>}
  </main>;
}
