import { lazy, useState } from "react";
import { Link, NavLink, useParams } from "react-router-dom";
import { LogOut, PanelLeft } from "lucide-react";
import { useData, logout, edge, notify, refresh } from "../../services/api";
import { Cards } from "../../components/course/Card";
import { Ticket } from "../public/Info";
import { Form, Field } from "../../components/common/Form";
import { date, money } from "../../lib/format";
const Chart = lazy(() => import("../../components/dashboard/Chart"));
const Builder = lazy(() => import("../teacher/Builder"));
const Admin = lazy(() => import("../admin/Admin"));
const Assessments = lazy(() => import("../../features/Assessments"));
const Community = lazy(() => import("../../features/Community"));
const Certificates = lazy(() => import("../../features/Certificates"));
const tabs: Record<string, string> = {
  home: "Dashboard",
  learning: "My Learning",
  courses: "Explore Courses",
  live: "Live Classes",
  assignments: "Assignments",
  quizzes: "Quizzes",
  forum: "Discussion Forum",
  tutor: "AI Tutor",
  certificates: "Certificates",
  wishlist: "Wishlist",
  payments: "Payments",
  subscription: "Subscription",
  notifications: "Notifications",
  support: "Support",
  settings: "Settings",
};
function Overview() {
  const {
    me,
    courses,
    lessons,
    classes,
    study,
    activity,
    announcements,
    assignments,
    submissions,
  } = useData();
  const mine = courses.filter((c) => c.paid || c.enrolled),
    data = mine.map((c) => {
      const ls = lessons.filter((l) => l.course === c.id);
      return {
        name: c.title,
        value: Math.round(
          (ls.filter((l) => l.done).length * 100) / (ls.length || 1),
        ),
      };
    });
  return (
    <>
      <h1>Welcome, {me?.name.split(" ")[0]}</h1>
      <div className="columns">
        {Object.entries({
          "Learning hours": (study / 3600).toFixed(1),
          "Enrolled courses": mine.length,
          Completed: data.filter((d) => d.value === 100).length,
          "Pending assignments": assignments.filter(
            (a) => !submissions.some((s) => s.assignment === a.id),
          ).length,
        }).map(([k, v]) => (
          <div key={k} className="panel">
            <p>{k}</p>
            <h2>{v}</h2>
          </div>
        ))}
      </div>
      <h2>Continue learning</h2>
      {mine.length ? (
        <>
          {mine.map((c, i) => (
            <Link key={c.id} className="panel spread" to={"/learn/" + c.id}>
              {c.title}
              <span>{data[i].value}% →</span>
            </Link>
          ))}
          <Chart data={data} />
        </>
      ) : (
        <Link className="textlink" to="/courses">
          Find your first course →
        </Link>
      )}
      {classes
        .filter(
          (l) =>
            !l.cancelled &&
            Date.parse(l.starts) > Date.now() &&
            mine.some((c) => c.id === l.course),
        )
        .map((l) => (
          <Link className="panel" key={l.id} to="/live">
            {l.title} · {date(l.starts)}
          </Link>
        ))}
      {announcements.map((a) => (
        <p className="panel" key={a.id}>
          {a.author}: {a.body}
        </p>
      ))}
      {activity.length > 0 && (
        <>
          <h2>Recent activity</h2>
          {activity.map((a) => (
            <Link
              className="item spread"
              key={a.id}
              to={"/learn/" + a.course + "/" + a.id}
            >
              {a.title} · {a.done ? "Completed" : "Opened"}
              <small>{date(a.updated_at)}</small>
            </Link>
          ))}
        </>
      )}
      <h2>Recommended courses</h2>
      <Cards
        courses={courses
          .filter((c) => !mine.includes(c) && c.status === "published")
          .slice(0, 3)}
      />
    </>
  );
}
export default function Dashboard() {
  const { tab = "home" } = useParams(),
    d = useData(),
    me = d.me!,
    [open, toggle] = useState(true);
  const staff = me.role !== "student",
    admin = me.role === "admin";
  const links = {
    ...tabs,
    ...(staff ? { builder: "Course builder" } : {}),
    ...(admin ? { admin: "Administration" } : {}),
  };
  function section() {
    switch (tab) {
      case "learning":
        return (
          <Cards courses={d.courses.filter((c) => c.paid || c.enrolled)} />
        );
      case "assignments":
      case "quizzes":
        return <Assessments assignments={tab === "assignments"} />;
      case "forum":
      case "tutor":
        return <Community mode={tab} />;
      case "certificates":
        return <Certificates />;
      case "payments":
        return d.orders.length ? (
          d.orders.map((o) => (
            <div className="panel stack" key={o.id}>
              {o.title} · {money(o.amount)} · {o.status}
              <small>
                {date(o.created_at)} · {o.id}
              </small>
            </div>
          ))
        ) : (
          <p>No payments yet.</p>
        );
      case "subscription":
        return (
          <>
            {d.subscription
              ? "Active until " + date(d.subscription)
              : "No active pass"}
            {d.mandates.map((m) => (
              <div className="item spread" key={m.id}>
                {m.title} · {m.state}
                {["active", "created", "authenticated"].includes(m.state) && (
                  <button
                    onClick={async () => {
                      if (confirm("Cancel future renewals?"))
                        try {
                          await edge("cancel", { id: m.id });
                          await refresh();
                        } catch (e) {
                          notify((e as Error).message);
                        }
                    }}
                  >
                    Cancel renewal
                  </button>
                )}
              </div>
            ))}
            <Link className="textlink" to="/pricing">
              View passes
            </Link>
          </>
        );
      case "notifications":
        return d.notifications.length
          ? d.notifications.map((n, i) => <p key={i}>{n}</p>)
          : "No new notifications.";
      case "support":
        return (
          <>
            <Ticket />
            {d.tickets.map((t) => (
              <p key={t.id}>
                {t.body} · {t.status}
              </p>
            ))}
          </>
        );
      case "settings":
        return (
          <Form action="profile">
            <Field name="title" label="Full name" value={me.name} />
          </Form>
        );
      case "builder":
        return staff ? <Builder /> : "Access denied";
      case "admin":
        return admin ? <Admin /> : "Access denied";
      default:
        return <Overview />;
    }
  }
  return (
    <main className="workspace">
      <div className="wrap page">
        <button className="row mb-5" onClick={() => toggle(!open)}>
          <PanelLeft />
          {me.role} workspace
        </button>
        <div className={open ? "dash" : ""}>
          {open && (
            <aside className="panel sidebar">
              {Object.entries(links).map(([k, name]) => (
                <NavLink
                  key={k}
                  end
                  to={
                    ["courses", "live", "wishlist"].includes(k)
                      ? "/" + k
                      : k === "home"
                        ? "/dashboard"
                        : "/dashboard/" + k
                  }
                >
                  {name}
                </NavLink>
              ))}
              <button className="row" onClick={logout}>
                <LogOut size={16} />
                Log out
              </button>
            </aside>
          )}
          <div className="stack">
            {tab !== "home" && <h1>{links[tab as keyof typeof links]}</h1>}
            {section()}
          </div>
        </div>
      </div>
    </main>
  );
}
