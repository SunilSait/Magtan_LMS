import { useState } from "react";
import { Link } from "react-router-dom";
import { useData, act, edge, notify, refresh } from "../../services/api";
import { Field, Form } from "../../components/common/Form";
import { money, date } from "../../lib/format";
import Chart from "../../components/dashboard/Chart";
export default function Admin() {
  const d = useData(),
    [q, set] = useState(""),
    [since, filter] = useState(""),
    [page, change] = useState(0);
  const orders = d.orders.filter((o) => !since || o.created_at >= since),
    paid = orders.filter((o) => o.status === "paid");
  const users = d.users.filter((u) =>
    u.name.toLowerCase().includes(q.toLowerCase()),
  );
  const totals: Record<string, number> = {};
  paid.forEach((o) => {
    const m = o.created_at.slice(0, 7);
    totals[m] = (totals[m] || 0) + o.amount;
  });
  const csv = [
    "Order,Amount,Status,Created",
    ...orders.map((o) => [o.id, o.amount, o.status, o.created_at].join(",")),
  ].join("\n");
  return (
    <>
      <div className="row">
        <label>
          Orders since
          <input
            type="date"
            value={since}
            onChange={(e) => filter(e.target.value)}
          />
        </label>
        <Link className="textlink" to="/dashboard/builder">
          Approve and manage courses →
        </Link>
      </div>
      <div className="columns">
        {Object.entries({
          Revenue: money(paid.reduce((a, b) => a + b.amount, 0)),
          Students: d.users.filter((u) => u.role === "student").length,
          Courses: d.courses.length,
          ...d.metrics,
        }).map(([k, v]) => (
          <div className="panel" key={k}>
            <p>{k}</p>
            <h2>{v}</h2>
          </div>
        ))}
      </div>
      <h3>Monthly revenue (₹)</h3>
      <Chart
        data={Object.entries(totals).map(([name, value]) => ({ name, value }))}
      />
      <details>
        <summary>People and roles</summary>
        <input
          placeholder="Search by name"
          aria-label="Search users"
          value={q}
          onChange={(e) => {
            set(e.target.value);
            change(0);
          }}
        />
        {users.slice(page * 10, page * 10 + 10).map((u) => (
          <div className="item spread" key={u.id}>
            {u.name} · {u.role}
            {u.role !== "admin" && (
              <button
                className="textlink"
                onClick={() =>
                  confirm("Change role for " + u.name + "?") &&
                  act("role", {
                    id: u.id,
                    role: u.role === "teacher" ? "student" : "teacher",
                  })
                }
              >
                Make {u.role === "teacher" ? "student" : "teacher"}
              </button>
            )}
          </div>
        ))}
        <div className="spread">
          <button disabled={!page} onClick={() => change(page - 1)}>
            Previous
          </button>
          <button
            disabled={users.length <= (page + 1) * 10}
            onClick={() => change(page + 1)}
          >
            Next
          </button>
        </div>
      </details>
      <details>
        <summary>Orders and refunds</summary>
        <a
          className="textlink"
          href={"data:text/csv;charset=utf-8," + encodeURIComponent(csv)}
          download="orders.csv"
        >
          Export CSV
        </a>
        {orders.map((o) => (
          <div key={o.id} className="item spread">
            {o.title} · {date(o.created_at)} · {money(o.amount)} · {o.status}
            {o.status === "paid" && (
              <button
                onClick={async () => {
                  if (confirm("Request a full refund?"))
                    try {
                      await edge("refund", { id: o.id });
                      await refresh();
                      notify("Refund requested");
                    } catch (e) {
                      notify((e as Error).message);
                    }
                }}
              >
                Refund
              </button>
            )}
          </div>
        ))}
      </details>
      <details>
        <summary>Homepage content</summary>
        <Form action="content">
          {Object.entries(d.content).map(([k, v]) => (
            <Field key={k} name={k} value={v} />
          ))}
        </Form>
      </details>
      <details>
        <summary>Course performance</summary>
        {d.courses.map((c) => {
          const learners = d.learners.filter((l) => l.course === c.id),
            n = d.lessons.filter((l) => l.course === c.id).length;
          return (
            <div className="item spread" key={c.id}>
              {c.title}
              <small>
                {learners.length} started ·{" "}
                {learners.length
                  ? Math.round(
                      (100 * learners.filter((l) => l.completed === n).length) /
                        learners.length,
                    ) + "% completed"
                  : "No activity"}
              </small>
            </div>
          );
        })}
      </details>
      <details>
        <summary>New category</summary>
        <Form action="category">
          <Field name="title" />
        </Form>
      </details>
      <details>
        <summary>New bundle</summary>
        <Form action="bundle">
          <Field name="title" />
          <Field name="price" type="number" />
          {d.courses
            .filter((c) => c.status === "published")
            .map((c) => (
              <label key={c.id}>
                <input name="items" type="checkbox" value={c.id} /> {c.title}
              </label>
            ))}
        </Form>
      </details>
      <details>
        <summary>New pass</summary>
        <Form action="pass">
          <Field name="title" />
          <Field name="price" type="number" />
          <select name="days" aria-label="Days">
            <option>30</option>
            <option>365</option>
          </select>
        </Form>
      </details>
      <details>
        <summary>New coupon</summary>
        <Form action="coupon">
          <Field name="coupon" />
          <Field name="percent" type="number" />
          <Field name="expires" type="date" />
        </Form>
      </details>
      <details>
        <summary>AI daily question limit</summary>
        <Form action="limit">
          <Field name="limit" type="number" />
        </Form>
      </details>
      <details>
        <summary>Support tickets</summary>
        <button
          className="textlink"
          onClick={() =>
            confirm("Close all open tickets?") &&
            act("resolve", {
              items: d.tickets
                .filter((t) => t.status === "open")
                .map((t) => t.id),
            })
          }
        >
          Close all open tickets
        </button>
        {d.tickets.map((t) => (
          <div key={t.id} className="item spread">
            {t.email} · {t.body} · {t.status}
            {t.status === "open" && (
              <button onClick={() => act("close", { id: t.id })}>Close</button>
            )}
          </div>
        ))}
      </details>
      <details>
        <summary>Audit history</summary>
        {d.logs.map((l, i) => (
          <p key={i}>
            {date(l.created_at)} · {l.action}
          </p>
        ))}
      </details>
    </>
  );
}
