import {
  Link,
  useNavigate,
  useSearchParams,
  useLocation,
} from "react-router-dom";
import { useState } from "react";
import { useData, local, edge, rpc, refresh, notify } from "../services/api";
import { money } from "../lib/format";
declare global {
  interface Window {
    Razorpay: new (options: object) => {
      open: () => void;
      on: (event: string, f: () => void) => void;
    };
  }
}
export default function Checkout() {
  const { cart, products, orders } = useData(),
    [params] = useSearchParams(),
    { pathname } = useLocation(),
    go = useNavigate();
  const [coupon, set] = useState(""),
    [total, quote] = useState<number>(),
    [busy, wait] = useState(false);
  const [recurring, renew] = useState(false);
  const product = params.get("product"),
    selected = products.filter((p) =>
      product ? p.id === product : cart.includes(p.id),
    ),
    items = selected.map((p) => p.id);
  if (pathname.startsWith("/payment/")) {
    const o = orders.find((o) => o.id === params.get("order"));
    return (
      <main className="wrap narrow page stack">
        <h1>
          {o?.status === "paid"
            ? "Payment confirmed"
            : pathname.endsWith("/failed")
              ? "Payment not completed"
              : "Payment pending verification"}
        </h1>
        {o && (
          <p>
            {o.title} · {money(o.amount)} · {o.id}
          </p>
        )}
        <button className="btn outline-btn" onClick={() => refresh()}>
          Check status
        </button>
        <Link to="/dashboard/payments">Payment history</Link>
      </main>
    );
  }
  async function pay() {
    wait(true);
    try {
      if (!window.Razorpay)
        await new Promise<void>((ok, no) => {
          const script = document.createElement("script");
          script.src = "https://checkout.razorpay.com/v1/checkout.js";
          script.onload = () => ok();
          script.onerror = () => no(Error("Checkout could not load"));
          document.head.append(script);
        });
      const o = await edge<{
        id: string;
        provider: string;
        key: string;
        amount: number;
      }>(recurring ? "subscribe" : "order", { items, coupon });
      const result = (s: string) => go("/payment/" + s + "?order=" + o.id);
      const checkout = new window.Razorpay({
        key: o.key,
        name: "MAGTAN Learning",
        ...(recurring
          ? { subscription_id: o.provider }
          : { amount: o.amount, currency: "INR", order_id: o.provider }),
        handler: async (r: Record<string, string>) => {
          try {
            await edge(recurring ? "confirm-subscription" : "verify", {
              ...r,
              id: o.id,
            });
            await refresh();
            result(recurring ? "pending" : "success");
          } catch {
            result("pending");
          }
        },
        modal: { ondismiss: () => result("pending") },
      });
      checkout.on("payment.failed", () => result("failed"));
      checkout.open();
    } catch (e) {
      notify((e as Error).message);
      wait(false);
    }
  }
  return (
    <main className="wrap page narrow stack">
      <h1>{pathname === "/cart" ? "Your cart" : "Checkout"}</h1>
      {!items.length ? (
        <Link className="textlink" to="/courses">
          Your cart is empty. Explore courses →
        </Link>
      ) : (
        <>
          {selected.map((p) => (
            <div className="panel spread" key={p.id}>
              {p.title} · {money(p.price)}
              {pathname === "/cart" && (
                <button
                  onClick={async () => {
                    await rpc("cart", { id: p.id });
                    await refresh();
                  }}
                >
                  Remove
                </button>
              )}
            </div>
          ))}
          {pathname === "/cart" ? (
            <Link className="btn primary" to="/checkout">
              Checkout
            </Link>
          ) : (
            <>
              {selected.length === 1 && selected[0].kind === "pass" && (
                <label>
                  <input
                    type="checkbox"
                    checked={recurring}
                    onChange={(e) => {
                      renew(e.target.checked);
                      set("");
                      quote(undefined);
                    }}
                  />{" "}
                  Automatically renew{" "}
                  {selected[0].days === 30 ? "monthly" : "yearly"} through
                  Razorpay until cancelled (up to{" "}
                  {selected[0].days === 30 ? 60 : 5} charges). No coupons on
                  renewals.
                </label>
              )}
              {!recurring && (
                <div className="row">
                  <input
                    aria-label="Coupon"
                    placeholder="Coupon code"
                    value={coupon}
                    onChange={(e) => {
                      set(e.target.value);
                      quote(undefined);
                    }}
                  />
                  <button
                    className="textlink"
                    onClick={async () => {
                      try {
                        quote(await rpc<number>("quote", { items, coupon }));
                      } catch (e) {
                        notify((e as Error).message);
                      }
                    }}
                  >
                    Apply coupon
                  </button>
                </div>
              )}
              <h2>
                Total{" "}
                {money(total ?? selected.reduce((n, p) => n + p.price, 0))}
              </h2>
              {local && (
                <p>
                  Local demo · Razorpay is disconnected. No payment or access
                  will be granted. Use the Paid student account to test
                  learning.
                </p>
              )}
              <button
                className="btn primary"
                disabled={local || busy || (!!coupon && total === undefined)}
                onClick={pay}
              >
                Pay with Razorpay
              </button>
            </>
          )}
        </>
      )}
    </main>
  );
}
