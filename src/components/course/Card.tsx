import { Link, useNavigate } from "react-router-dom";
import {
  Heart,
  Clock3,
  ChartNoAxesColumn,
  Star,
  BookOpen,
  ArrowRight,
} from "lucide-react";
import { useData, act } from "../../services/api";
import { money, path } from "../../lib/format";
import type { Course } from "../../types";
export function Card({ c }: { c: Course }) {
  const { wishlist, me, lessons } = useData(),
    go = useNavigate(),
    saved = wishlist.includes(c.id);
  return (
    <article className="card">
      <div className="cover">
        <img loading="lazy" src={c.image} alt="" />
        <button
          aria-label={
            (saved ? "Remove from" : "Add to") + " wishlist: " + c.title
          }
          aria-pressed={saved}
          onClick={() =>
            me
              ? act(
                  "wish",
                  { id: c.id },
                  saved ? "Removed from wishlist" : "Added to wishlist",
                )
              : go("/login?next=" + encodeURIComponent(location.pathname))
          }
        >
          <Heart size={18} fill={saved ? "#087f5b" : "none"} />
        </button>
      </div>
      <div className="cardbody">
        <div className="spread">
          <span className="tag">{c.category}</span>
          {c.rating && (
            <span className="row">
              <Star size={15} fill="gold" />
              {c.rating}
            </span>
          )}
        </div>
        <h3>
          <Link to={path(c)}>{c.title}</Link>
        </h3>
        <small>{c.teacher}</small>
        <div className="meta">
          <ChartNoAxesColumn />
          {c.level}
          <Clock3 />
          {c.hours}h<BookOpen />
          {lessons.filter((l) => l.course === c.id).length} lessons
        </div>
        <div className="spread">
          <strong>{money(c.price)}</strong>
          {c.original && <s>{money(c.original)}</s>}
          <Link className="textlink ml-auto" to={path(c)}>
            View Course <ArrowRight size={15} />
          </Link>
        </div>
      </div>
    </article>
  );
}
export function Cards({ courses }: { courses: Course[] }) {
  return courses.length ? (
    <div className="cards">
      {courses.map((c) => (
        <Card key={c.id} c={c} />
      ))}
    </div>
  ) : (
    <p className="empty">No courses here yet.</p>
  );
}
