import { Link, useNavigate, useParams } from "react-router-dom";
import { Lock, PlayCircle } from "lucide-react";
import { useData, act } from "../../services/api";
import { money } from "../../lib/format";
import { Cards } from "../../components/course/Card";
import { FAQ } from "./Home";
export function Details() {
  const { id } = useParams(),
    { courses, lessons, modules, me, cart, assignments, quizzes, reviews } =
      useData(),
    go = useNavigate(),
    c = courses.find((c) => c.id === id);
  if (!c) return <h1 className="wrap page">Course unavailable</h1>;
  const login = "/login?next=" + encodeURIComponent(location.pathname);
  return (
    <main className="wrap page">
      <div className="split">
        <div className="stack">
          <Link to="/courses" className="textlink">
            All courses / {c.category}
          </Link>
          <h1>{c.title}</h1>
          <p>{c.description}</p>
          <b>
            {c.teacher} · {c.level} · {c.hours} hours · {c.language} ·{" "}
            {c.format}
          </b>
          <h2>What you’ll learn</h2>
          <ul>
            {c.skills.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
          <p>
            Designed for {c.level.toLowerCase()} learners. You’ll need a
            computer and an internet connection.
          </p>
          <h2>Curriculum</h2>
          {modules
            .filter((m) => m.course === id)
            .map((m) => (
              <details key={m.id} open={m.position === 1}>
                <summary>
                  {m.position}. {m.title}{" "}
                  {m.position === 1 && c.preview && (
                    <span className="tag">Free preview</span>
                  )}
                </summary>
                {lessons
                  .filter((l) => l.module === m.id)
                  .map((l) => (
                    <div className="row item" key={l.id}>
                      {l.unlocked ? (
                        <Link
                          className="textlink"
                          to={"/learn/" + id + "/" + l.id}
                        >
                          <PlayCircle />
                          {l.title}
                        </Link>
                      ) : (
                        <>
                          <Lock size={16} />
                          {l.title}
                        </>
                      )}
                    </div>
                  ))}
              </details>
            ))}
          {[...assignments, ...quizzes]
            .filter((a) => a.course === id)
            .map((a) => (
              <b key={a.id}>{a.title}</b>
            ))}
          <p>
            Earn a certificate by completing the lessons and passing each
            assessment.
          </p>
          {reviews
            .filter((r) => r.course === id)
            .map((r) => (
              <blockquote key={r.id}>
                {r.rating}/5 · {r.body} — {r.author}
              </blockquote>
            ))}
        </div>
        <aside className="panel sticky stack">
          {c.trailer ? (
            <video
              controls
              playsInline
              preload="none"
              poster={c.image}
              className="w-full rounded-lg aspect-video"
              aria-label="Course preview"
              src={c.trailer + ".mp4"}
            >
              <track
                kind="captions"
                label="English"
                srcLang="en"
                src={c.trailer + ".vtt"}
              />
            </video>
          ) : (
            <img src={c.image} alt="" />
          )}
          <h2>
            {money(c.price)} {c.original && <s>{money(c.original)}</s>}
          </h2>
          {!c.paid && (
            <>
              <Link
                className="btn primary"
                to={me ? "/checkout?product=" + id : login}
              >
                Buy Now
              </Link>
              <button
                className="btn outline-btn"
                onClick={() =>
                  !me
                    ? go(login)
                    : cart.includes(c.id)
                      ? go("/cart")
                      : act("cart", { id }, "Added to cart")
                }
              >
                {cart.includes(c.id) ? "Go to Cart" : "Add to Cart"}
              </button>
              <Link to="/pricing" className="textlink">
                See All-Access plans
              </Link>
              <small>Apply a coupon at checkout</small>
            </>
          )}
          {(c.paid || c.preview) && (
            <Link className="btn outline-btn" to={me ? "/learn/" + id : login}>
              {c.paid ? "Continue Learning" : "Start Free Module"}
            </Link>
          )}
        </aside>
      </div>
      <section className="block-section">
        <h2>Keep exploring</h2>
        <Cards
          courses={courses
            .filter((v) => v.id !== id && v.status === "published")
            .slice(0, 4)}
        />
      </section>
      <FAQ />
    </main>
  );
}
