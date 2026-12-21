import { Component, lazy, Suspense, useEffect, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import {
  BrowserRouter,
  Routes,
  Route,
  useLocation,
  Navigate,
} from "react-router-dom";
import { QueryClientProvider } from "@tanstack/react-query";
import {
  cache,
  rpc,
  useData,
  useNotice,
  supa,
  refresh,
  local,
} from "./services/api";
import { Header, Footer } from "./components/layout/Header";
import { Home, FAQ, Products } from "./pages/public/Home";
import { Categories, Catalog } from "./pages/public/Catalog";
import { Info } from "./pages/public/Info";
import { Auth, MFA } from "./pages/public/Auth";
import "./styles/main.css";
const Details = lazy(() =>
  import("./pages/public/Details").then((m) => ({ default: m.Details })),
);
const Dashboard = lazy(() => import("./pages/student/Dashboard"));
const Player = lazy(() => import("./pages/student/Player"));
const Community = lazy(() => import("./features/Community"));
const Checkout = lazy(() => import("./features/Checkout"));
const Certificates = lazy(() => import("./features/Certificates"));
function Guard({ children }: { children: ReactNode }) {
  const { me } = useData();
  if (!me)
    return (
      <Navigate
        to={
          "/login?next=" +
          encodeURIComponent(location.pathname + location.search)
        }
        replace
      />
    );
  return me.privileged ? <>{children}</> : <MFA />;
}
function Site() {
  const { pathname } = useLocation(),
    { courses } = useData();
  useEffect(() => {
    window.scrollTo(0, 0);
    const course = courses.find((c) =>
      pathname.startsWith("/courses/" + c.id + "/"),
    );
    const label =
      course?.title ||
      document.querySelector("main h1")?.textContent ||
      pathname.slice(1);
    document.title =
      pathname === "/"
        ? "MAGTAN Learning | Online courses and live classes"
        : label + " | MAGTAN Learning";
    const canonical =
      document.querySelector<HTMLLinkElement>("link[rel=canonical]") ||
      document.createElement("link");
    canonical.rel = "canonical";
    canonical.href =
      (import.meta.env.VITE_SITE_URL || location.origin) + pathname;
    document.head.append(canonical);
    document
      .querySelector('meta[property="og:title"]')
      ?.setAttribute("content", document.title);
    document
      .querySelector("meta[name=description]")
      ?.setAttribute(
        "content",
        course?.description ||
          "Build practical skills with MAGTAN Learning online courses and live classes.",
      );
    const schema = document.createElement("script");
    schema.type = "application/ld+json";
    if (course) {
      schema.textContent = JSON.stringify({
        "@context": "https://schema.org",
        "@type": "Course",
        name: course.title,
        description: course.description,
        provider: { "@type": "Organization", name: "MAGTAN Learning" },
      });
      document.head.append(schema);
    }
    return () => schema.remove();
  }, [pathname, courses]);
  return (
    <>
      {!supa && !local && (
        <div className="text-center">
          Read-only sample catalogue · Start the development server for local
          accounts.
        </div>
      )}
      <Header />
      <Suspense fallback={<div className="loading" role="status" />}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/courses" element={<Catalog />} />
          <Route path="/categories" element={<Categories all />} />
          <Route path="/courses/:id/:slug?" element={<Details />} />
          <Route path="/faq" element={<FAQ />} />
          <Route path="/verify" element={<Certificates verify />} />
          <Route path="/live" element={<Community mode="live" />} />
          {["login", "register", "forgot", "reset"].map((k) => (
            <Route key={k} path={"/" + k} element={<Auth key={k} />} />
          ))}
          {["bundles", "pricing"].map((k) => (
            <Route
              key={k}
              path={"/" + k}
              element={
                <main className="wrap page stack">
                  <h1>
                    {k === "bundles" ? "Course bundles" : "All-Access Pass"}
                  </h1>
                  <Products kind={k === "bundles" ? "bundle" : "pass"} />
                  <FAQ />
                </main>
              }
            />
          ))}
          <Route
            path="/wishlist"
            element={
              <Guard>
                <Catalog wishes />
              </Guard>
            }
          />
          <Route
            path="/dashboard/:tab?"
            element={
              <Guard>
                <Dashboard />
              </Guard>
            }
          />
          <Route
            path="/learn/:id/:lid?"
            element={
              <Guard>
                <Player />
              </Guard>
            }
          />
          {["cart", "checkout", "payment/:state"].map((k) => (
            <Route
              key={k}
              path={"/" + k}
              element={
                <Guard>
                  <Checkout />
                </Guard>
              }
            />
          ))}
          <Route path="*" element={<Info />} />
        </Routes>
      </Suspense>
      <Footer />
    </>
  );
}
class Boundary extends Component<{ children: ReactNode }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? (
      <main className="wrap page stack">
        <h1>Unable to load MAGTAN Learning</h1>
        <p>Check the connection and Supabase configuration, then retry.</p>
        <button className="btn primary" onClick={() => location.reload()}>
          Retry
        </button>
      </main>
    ) : (
      this.props.children
    );
  }
}
function Notice() {
  const { message } = useNotice();
  return message ? (
    <div className="notice" role="status">
      {message}
    </div>
  ) : null;
}
supa?.auth.onAuthStateChange((event) => {
  if (event === "SIGNED_OUT") {
    cache.clear();
    location.assign("/");
  } else if (event === "SIGNED_IN" || event === "MFA_CHALLENGE_VERIFIED")
    setTimeout(refresh, 0);
});
const mount = document.getElementById("root")!;
function renderSite() {
  createRoot(mount).render(
    <Boundary>
      <QueryClientProvider client={cache}>
        <BrowserRouter>
          <Suspense
            fallback={
              <div className="loading" aria-label="Loading" role="status" />
            }
          >
            <Site />
          </Suspense>
          <Notice />
        </BrowserRouter>
      </QueryClientProvider>
    </Boundary>,
  );
}
// Preserve prerendered content while the anonymous or signed-in snapshot loads.
if (import.meta.env.PROD && mount.hasChildNodes()) {
  void cache
    .prefetchQuery({ queryKey: ["snapshot"], queryFn: () => rpc("snapshot") })
    .then(renderSite);
} else renderSite();
