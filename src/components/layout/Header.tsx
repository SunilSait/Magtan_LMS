import { Link, useNavigate } from "react-router-dom";
import {
  ChevronDown,
  Menu,
  Search,
  ShoppingCart,
  X,
  Heart,
} from "lucide-react";
import { useState } from "react";
import { local, useData } from "../../services/api";
import { Button } from "../ui/button";
export function Brand() {
  return (
    <Link className="brand" to="/">
      <img width="42" height="38" src="/mark.svg" alt="" />
      MAGTAN
    </Link>
  );
}
export function Header() {
  const { me, cart, categories } = useData(),
    go = useNavigate();
  const [open, set] = useState(false);
  return (
    <header
      onKeyDown={(e) => {
        if (e.key === "Escape") set(false);
      }}
    >
      <div className="wrap navbar">
        <Brand />
        <details
          className="explore"
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget))
              e.currentTarget.open = false;
          }}
        >
          <summary>
            Explore <ChevronDown size={15} />
          </summary>
          <div
            className="flyout"
            onClick={(e) =>
              e.currentTarget.parentElement!.removeAttribute("open")
            }
          >
            <Link to="/courses">All courses</Link>
            <Link to="/categories">Categories</Link>
            {categories.map((c) => (
              <Link key={c} to={"/courses?category=" + encodeURIComponent(c)}>
                {c}
              </Link>
            ))}
            <Link to="/bundles">Course bundles</Link>
          </div>
        </details>
        <form
          className="search"
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            go(
              "/courses?q=" +
                encodeURIComponent(
                  String(new FormData(e.currentTarget).get("q")),
                ),
            );
            set(false);
          }}
        >
          <button aria-label="Search">
            <Search size={19} />
          </button>
          <input
            name="q"
            placeholder="What do you want to learn?"
            aria-label="Search courses"
          />
        </form>
        <nav className={open ? "open" : ""} onClick={() => set(false)}>
          <Link to="/courses" className="mobile">
            Explore courses
          </Link>
          <Link to="/categories">Categories</Link>
          <Link to="/live">Live Classes</Link>
          <Link to="/pricing">Pricing</Link>
          <Link to="/wishlist" className="mobile">
            Wishlist
          </Link>
          <Link to={me ? "/dashboard" : "/login"} className="mobile">
            {me ? "Dashboard" : "Log in"}
          </Link>
        </nav>
        <Link
          to="/cart"
          aria-label={"Cart, " + cart.length + " items"}
          className="cart"
        >
          <ShoppingCart size={21} />
          {cart.length > 0 && <sup>{cart.length}</sup>}
        </Link>
        {me ? (
          <>
            <Link to="/wishlist" aria-label="Wishlist" className="desktop">
              <Heart size={20} />
            </Link>
            <Button size="sm" asChild>
              <Link to="/dashboard">Dashboard</Link>
            </Button>
          </>
        ) : (
          <>
            <Link className="desktop login" to="/login">
              Log in
            </Link>
            <Button size="sm" asChild>
              <Link to="/register">Get Started</Link>
            </Button>
          </>
        )}
        <button
          className="mobile"
          aria-label="Menu"
          aria-expanded={open}
          onClick={() => set(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>
    </header>
  );
}
export function Footer() {
  return (
    <footer>
      <div className="wrap">
        <div className="spread">
          <Brand />
          <div className="row">
            {[
              "Courses",
              "Bundles",
              "About",
              "Help",
              "Contact",
              "FAQ",
              "Verify",
              "Privacy",
              "Terms",
              "Refund",
            ].map((t) => (
              <Link key={t} to={"/" + t.toLowerCase()}>
                {t}
              </Link>
            ))}
          </div>
        </div>
        <hr />© {new Date().getFullYear()} MAGTAN Learning · India{" "}
        {local && " · Local demo — fictional course data, no real transactions"}
      </div>
    </footer>
  );
}
