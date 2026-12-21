import { Link } from "react-router-dom";
import {
  ArrowRight,
  Play,
  GraduationCap,
  BadgeCheck,
  Video,
  BookOpen,
  Infinity as Infinite,
  MonitorPlay,
  NotebookPen,
  Medal,
} from "lucide-react";
import { motion } from "motion/react";
import { useData } from "../../services/api";
import { Button } from "../../components/ui/button";
import { Cards } from "../../components/course/Card";
import { Categories } from "./Catalog";
import { useState } from "react";
import { money, date } from "../../lib/format";
export function FAQ() {
  return (
    <section className="wrap block-section narrow">
      <h2>Frequently asked questions</h2>
      {[
        [
          "Can I try a course for free?",
          "Register and open the first module of any course marked for free preview. No card is required.",
        ],
        [
          "How does All-Access work?",
          "A pass unlocks all published courses for the period shown at checkout. Separate course purchases remain in your library.",
        ],
        [
          "Will I receive a certificate?",
          "Complete every lesson, pass the required quizzes and receive passing marks for your projects. You can then claim a verifiable PDF from your dashboard.",
        ],
        [
          "Can I learn on mobile?",
          "Yes. Sign in through your mobile browser to pick up where you left off.",
        ],
      ].map(([q, a]) => (
        <details key={q}>
          <summary>{q}</summary>
          <p>{a}</p>
        </details>
      ))}
    </section>
  );
}
export function Products({ kind }: { kind: "bundle" | "pass" }) {
  const { products, me, courses } = useData();
  const items = products.filter((p) => p.kind === kind);
  if (!items.length) return <p>Currently unavailable.</p>;
  return (
    <div className="columns">
      {items.map((p) => (
        <div className="panel stack" key={p.id}>
          <h3>{p.title}</h3>
          <p>
            {p.days
              ? "All courses for " + p.days + " days · One-time payment"
              : p.courses
                  .map((id) => courses.find((c) => c.id === id)?.title)
                  .join(" + ")}
          </p>
          <b>{money(p.price)}</b>
          <Button asChild>
            <Link
              to={
                me
                  ? "/checkout?product=" + p.id
                  : "/login?next=" +
                    encodeURIComponent("/checkout?product=" + p.id)
              }
            >
              Choose {kind}
            </Link>
          </Button>
        </div>
      ))}
    </div>
  );
}
export function Home() {
  const { courses, me, classes, products, content } = useData(),
    [tab, set] = useState("Featured");
  const published = courses.filter((c) => c.status === "published"),
    trending = published
      .filter((c) => c.popularity > 0)
      .sort((a, b) => b.popularity - a.popularity);
  const groups: Record<string, typeof courses> = {
    Featured: published.filter((c) => c.featured),
    Trending: trending,
    "Recently added": published,
    "Free preview": published.filter((c) => c.preview),
  };
  const upcoming = classes
    .filter((c) => !c.cancelled && Date.parse(c.starts) > Date.now())
    .slice(0, 3);
  return (
    <main>
      <section className="hero">
        <div className="wrap stage">
          <div className="pitch">
            <div className="eyebrow">
              <span />
              Learn today. Lead tomorrow.
            </div>
            <h1>
              {content.headline}
              <br />
              <em>{content.headline_emphasis}</em>
            </h1>
            <p>{content.intro}</p>
            <div className="row">
              <Button asChild>
                <Link to="/courses">
                  Explore Courses <ArrowRight size={19} />
                </Link>
              </Button>
              <Button asChild variant="outline">
                <Link to={me ? "/courses" : "/register"}>
                  <Play size={17} fill="currentColor" />
                  Start Learning Free
                </Link>
              </Button>
            </div>
            <div className="assure">
              <BadgeCheck />
              Free first module <span /> <BadgeCheck />
              No credit card required
            </div>
          </div>
          <motion.div
            initial={{ opacity: 0.85 }}
            animate={{ opacity: 1 }}
            className="visual"
            aria-hidden="true"
          >
            <div className="orbit" />
            <div className="dots" />
            <img src="/learner.webp" fetchPriority="high" alt="" />
            <div className="badge up">
              <i>
                <GraduationCap />
              </i>
              Expert-led
              <br />
              courses
            </div>
            <div className="badge down">
              <i>
                <Medal />
              </i>
              Verified
              <br />
              certificates
            </div>
            <svg
              className="spark"
              width="64"
              height="56"
              viewBox="0 0 64 56"
              fill="none"
              stroke="#07855d"
              strokeWidth="5"
              strokeLinecap="round"
            >
              <path d="m8 28 8-23m9 32L46 14M33 49l25-6" />
            </svg>
          </motion.div>
        </div>
      </section>
      <Categories />
      <section className="band">
        <div className="wrap block-section">
          <div className="spread">
            <h2>{tab} courses</h2>
            <Link className="textlink" to="/courses">
              View all courses <ArrowRight size={17} />
            </Link>
          </div>
          <Cards courses={groups[tab].slice(0, 4)} />
          <div className="row tabs">
            {Object.keys(groups)
              .filter((t) => groups[t].length)
              .map((t) => (
                <button key={t} aria-pressed={tab === t} onClick={() => set(t)}>
                  {t}
                </button>
              ))}
          </div>
        </div>
      </section>
      <section className="wrap block-section">
        <h2>Why choose MAGTAN?</h2>
        <div className="columns">
          {[
            [
              <MonitorPlay />,
              "Try a module",
              "Explore the first lessons before you commit.",
            ],
            [
              <NotebookPen />,
              "Learn by doing",
              "Turn new skills into portfolio projects with instructor feedback.",
            ],
            [
              <Infinite />,
              "Keep growing",
              "Learn at your pace and return to your saved progress.",
            ],
          ].map(([icon, title, text], i) => (
            <div key={i} className="stack benefits">
              {icon}
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          ))}
        </div>
      </section>
      {upcoming.length > 0 && (
        <div className="wrap block-section">
          <h2>Upcoming live classes</h2>
          {upcoming.map((c) => (
            <Link className="panel row" key={c.id} to="/live">
              <Video />
              {c.title} · {date(c.starts)}
            </Link>
          ))}
        </div>
      )}
      {(["bundle", "pass"] as const).map(
        (k) =>
          products.some((p) => p.kind === k) && (
            <section className="wrap block-section" key={k}>
              <h2>{k === "pass" ? "All-Access Pass" : "Course bundles"}</h2>
              <Products kind={k} />
            </section>
          ),
      )}
      <div className="wrap panel spread">
        <div className="stack">
          <BookOpen />
          <h2>Show what you’ve learned</h2>
          <p>Complete your course and share a verifiable certificate.</p>
          <Link className="textlink" to="/verify">
            Verify a certificate <ArrowRight size={16} />
          </Link>
        </div>
        <div className="certificate">
          <GraduationCap />
          MAGTAN Learning<h3>Certificate of completion</h3>Sample · Your name
        </div>
      </div>
      <FAQ />
      <section className="band block-section text-center">
        <h2>Ready for your next skill?</h2>
        <Button asChild>
          <Link to={me ? "/courses" : "/register"}>
            Start Learning Free <ArrowRight />
          </Link>
        </Button>
      </section>
    </main>
  );
}
