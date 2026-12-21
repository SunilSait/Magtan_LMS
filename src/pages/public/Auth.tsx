import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { local, supa, notify } from "../../services/api";
const titles: Record<string, string> = {
  login: "Welcome back",
  register: "Create an account",
  forgot: "Forgot password",
  reset: "Reset password",
};
export function Auth() {
  const { pathname, search } = useLocation(),
    mode = pathname.slice(1);
  const target = new URLSearchParams(search).get("next") || "/dashboard";
  const next =
    target.startsWith("/") &&
    new URL(target, location.origin).origin === location.origin
      ? target
      : "/dashboard";
  const [busy, set] = useState(false);
  const schema = z.object({
    email: mode === "reset" ? z.string().optional() : z.email(),
    password:
      mode === "forgot"
        ? z.string().optional()
        : z.string().min(mode === "login" ? 1 : 10),
    name:
      mode === "register"
        ? z.string().trim().min(2).max(80)
        : z.string().optional(),
  });
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(schema) });
  return (
    <main className="panel stack auth" key={mode}>
      <h1>{titles[mode]}</h1>
      {!supa && !local ? (
        <p>Read-only sample. Configure Supabase Authentication to continue.</p>
      ) : local ? (
        <>
          <p>Local demo · Fictional accounts</p>
          <small>
            Choose a test account. Real sign-up, email and password changes
            require Supabase Auth.
          </small>
          {["Free learner", "Paid student", "Teacher", "Admin"].map((v, i) => (
            <button
              className="btn outline-btn"
              key={v}
              onClick={() => {
                sessionStorage.setItem("demo", String(i + 1));
                location.assign(next);
              }}
            >
              {v}
            </button>
          ))}
        </>
      ) : (
        <form
          className="stack"
          onSubmit={handleSubmit(async ({ email, password, name }) => {
            if (!supa) return;
            set(true);
            try {
              const { error } = await (mode === "register"
                ? supa.auth.signUp({
                    email: email!,
                    password: password!,
                    options: {
                      data: { name },
                      emailRedirectTo: location.origin + "/dashboard",
                    },
                  })
                : mode === "login"
                  ? supa.auth.signInWithPassword({
                      email: email!,
                      password: password!,
                    })
                  : mode === "forgot"
                    ? supa.auth.resetPasswordForEmail(email!, {
                        redirectTo: location.origin + "/reset",
                      })
                    : supa.auth.updateUser({ password }));
              if (error) throw error;
              if (mode === "register" || mode === "forgot")
                notify("Check your email to continue.");
              else location.assign(next);
            } catch {
              notify(
                "Unable to complete request. Check your details and try again.",
              );
            } finally {
              set(false);
            }
          })}
        >
          {mode === "register" && (
            <label>
              Full name
              <input {...register("name")} />
            </label>
          )}
          {mode !== "reset" && (
            <label>
              Email address
              <input type="email" {...register("email")} />
            </label>
          )}
          {mode !== "forgot" && (
            <label>
              Password
              <input
                type="password"
                autoComplete={
                  mode === "login" ? "current-password" : "new-password"
                }
                {...register("password")}
              />
            </label>
          )}
          {Object.entries(errors).map(([k, e]) => (
            <span role="alert" key={k}>
              {k}: {e?.message}
            </span>
          ))}
          <button disabled={busy} className="btn primary">
            {
              {
                register: "Register",
                login: "Log in",
                forgot: "Send reset link",
                reset: "Change password",
              }[mode]
            }
          </button>
        </form>
      )}
      <Link
        className="textlink"
        to={(mode === "login" ? "/register" : "/login") + search}
      >
        {mode === "login" ? "Create an account" : "Log in"}
      </Link>
      {mode === "login" && <Link to="/forgot">Forgot password?</Link>}
    </main>
  );
}
export function MFA() {
  const [info, set] = useState({ id: "", qr: "" });
  return (
    <main className="panel auth stack">
      <h1>Two-step verification</h1>
      {!info.id ? (
        <button
          className="btn primary"
          onClick={async () => {
            if (!supa) return;
            const { data } = await supa.auth.mfa.listFactors();
            if (data?.totp.length) return set({ id: data.totp[0].id, qr: "" });
            const r = await supa.auth.mfa.enroll({ factorType: "totp" });
            if (r.data) set({ id: r.data.id, qr: r.data.totp.qr_code });
            else notify("Unable to enrol authenticator");
          }}
        >
          Use authenticator
        </button>
      ) : (
        <form
          className="stack"
          onSubmit={async (e) => {
            e.preventDefault();
            const r = await supa!.auth.mfa.challengeAndVerify({
              factorId: info.id,
              code: String(new FormData(e.currentTarget).get("code")),
            });
            if (r.error) notify("Invalid code");
            else location.reload();
          }}
        >
          {info.qr && <img alt="Scan with your authenticator" src={info.qr} />}
          <input
            name="code"
            aria-label="One-time code"
            placeholder="6-digit code"
            required
            pattern="[0-9]{6}"
          />
          <button className="btn primary">Verify</button>
        </form>
      )}
    </main>
  );
}
