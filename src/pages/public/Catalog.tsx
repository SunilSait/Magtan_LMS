import { useSearchParams, Link } from "react-router-dom";
import { useState } from "react";
import {
  List,
  LayoutGrid,
  CodeXml,
  ChartNoAxesCombined,
  BrainCircuit,
  Palette,
  Megaphone,
  Cloud,
  ShieldCheck,
  Braces,
  ArrowRight,
} from "lucide-react";
import { useData } from "../../services/api";
import { Cards } from "../../components/course/Card";
import type { Course } from "../../types";
const icons = [
  CodeXml,
  ChartNoAxesCombined,
  Palette,
  BrainCircuit,
  Megaphone,
  Cloud,
  ShieldCheck,
  Braces,
];
export function Categories({ all = false }: { all?: boolean }) {
  const { categories } = useData();
  return (
    <section className="wrap block-section">
      <div className="spread">
        <h2>{all ? "All categories" : "Popular categories"}</h2>
        <Link className="textlink" to={all ? "/courses" : "/categories"}>
          View all {all ? "courses" : "categories"} <ArrowRight size={17} />
        </Link>
      </div>
      <div className="categories">
        {categories.slice(0, all ? undefined : 6).map((name, i) => {
          const Icon = icons[i % icons.length];
          return (
            <Link
              key={name}
              to={"/courses?category=" + encodeURIComponent(name)}
            >
              <i>
                <Icon size={23} />
              </i>
              {name}
            </Link>
          );
        })}
      </div>
    </section>
  );
}
export function Catalog({ wishes = false }: { wishes?: boolean }) {
  const { courses, wishlist, categories } = useData();
  const [params, set] = useSearchParams(),
    [list, toggle] = useState(false);
  const val = (k: string) => params.get(k) || "";
  function update(k: string, v: string) {
    params.delete("page");
    if (v) params.set(k, v);
    else params.delete(k);
    set(params);
  }
  const filters = {
    category: categories,
    level: ["Beginner", "Intermediate", "Advanced"],
    format: ["Recorded", "Live", "Hybrid"],
    language: [...new Set(courses.map((c) => c.language))],
    price: ["Under ₹1,500", "₹1,500 and above"],
    duration: ["Under 10h", "10h and above"],
    rating: ["4+", "3+"],
    sort: ["Price: low first", "Price: high first", "Trending", "Newest"],
  };
  const results = courses.filter(
    (c) =>
      c.status === "published" &&
      (!wishes || wishlist.includes(c.id)) &&
      [c.title, c.teacher, c.category, ...c.skills]
        .join(" ")
        .toLowerCase()
        .includes(val("q").trim().toLowerCase()) &&
      ["category", "level", "format", "language"].every(
        (k) => !val(k) || val(k) === c[k as keyof Course],
      ) &&
      (!val("rating") || (c.rating ?? 0) >= parseInt(val("rating"))) &&
      (!val("price") || val("price").startsWith("Under") === c.price < 1500) &&
      (!val("duration") ||
        val("duration").startsWith("Under") === c.hours < 10),
  );
  if (val("sort").startsWith("Price"))
    results.sort(
      (a, b) => (a.price - b.price) * (val("sort").includes("low") ? 1 : -1),
    );
  if (val("sort") === "Trending")
    results.sort((a, b) => b.popularity - a.popularity);
  const page = Math.max(1, Number(val("page")) || 1);
  return (
    <main className="wrap page stack">
      <h1>{wishes ? "My wishlist" : "Explore courses"}</h1>
      <input
        type="search"
        aria-label="Filter courses"
        placeholder="Find a course, instructor or skill"
        value={val("q")}
        onChange={(e) => update("q", e.target.value)}
      />
      <div className="row">
        {Object.entries(filters).map(([k, choices]) => (
          <select
            key={k}
            aria-label={k}
            value={val(k)}
            onChange={(e) => update(k, e.target.value)}
          >
            <option value="">{k[0].toUpperCase() + k.slice(1)}</option>
            {choices.map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        ))}
        <button className="textlink" onClick={() => set({})}>
          Clear all
        </button>
      </div>
      <div className="spread">
        <b>{results.length} courses</b>
        <button aria-label="Switch layout" onClick={() => toggle(!list)}>
          {list ? <LayoutGrid /> : <List />}
        </button>
      </div>
      <div className={list ? "list" : ""}>
        <Cards courses={results.slice((page - 1) * 8, page * 8)} />
      </div>
      {results.length > 8 && (
        <div className="row">
          {Array.from({ length: Math.ceil(results.length / 8) }, (_, i) => (
            <button
              key={i}
              disabled={page === i + 1}
              onClick={() => update("page", String(i + 1))}
            >
              {i + 1}
            </button>
          ))}
        </div>
      )}
    </main>
  );
}
