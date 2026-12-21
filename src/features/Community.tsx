import { useSearchParams, Link } from "react-router-dom";
import {
  useData,
  rpc,
  act,
  edge,
  notify,
  refresh,
  local,
} from "../services/api";
import { Form, Body, Field } from "../components/common/Form";
import { date, path } from "../lib/format";
export default function Community({ mode }: { mode: string }) {
  const d = useData(),
    [params, set] = useSearchParams();
  const cs = d.courses.filter((c) => c.paid),
    c = cs.find((c) => c.id === params.get("course")) || cs[0],
    course = c?.id;
  if (mode === "live")
    return (
      <main className="wrap page stack">
        <h1>Live classes</h1>
        <p>All times are shown in Indian Standard Time.</p>
        {cs.some((v) => v.can_edit) && (
          <details>
            <summary>Schedule a class</summary>
            <form
              className="stack"
              onSubmit={async (e) => {
                e.preventDefault();
                const f = e.currentTarget,
                  fd = new FormData(f),
                  data = {
                    ...Object.fromEntries(fd),
                    starts: fd.get("starts") + ":00+05:30",
                  };
                try {
                  if (fd.get("zoom")) {
                    await edge("zoom", data);
                    await refresh();
                    notify("Session scheduled");
                  } else await act("class", data);
                  f.reset();
                } catch (e) {
                  notify((e as Error).message);
                }
              }}
            >
              <select name="course" aria-label="Course">
                {cs
                  .filter((v) => v.can_edit)
                  .map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.title}
                    </option>
                  ))}
              </select>
              <Field name="title" />
              <Field type="datetime-local" name="starts" label="Starts (IST)" />
              <Field
                type="url"
                name="url"
                required={false}
                label="Existing Zoom meeting URL"
              />
              <label>
                <input type="checkbox" name="zoom" /> Create via Zoom API
              </label>
              <button className="btn primary">Schedule</button>
            </form>
          </details>
        )}
        {!d.classes.length && <p>No scheduled sessions.</p>}
        {d.classes.map((l) => {
          const v = d.courses.find((x) => x.id === l.course);
          return (
            v && (
              <div className="panel stack" key={l.id}>
                <h3>{l.title}</h3>
                <p>
                  {v.title} · {date(l.starts)}
                </p>
                {l.cancelled ? (
                  "Cancelled"
                ) : v.paid ? (
                  <div className="row">
                    <button
                      className="btn primary"
                      onClick={async () => {
                        try {
                          location.assign(
                            await rpc<string>("join", {
                              course: v.id,
                              id: l.id,
                            }),
                          );
                        } catch (e) {
                          notify((e as Error).message);
                        }
                      }}
                    >
                      Join class
                    </button>
                    {v.can_edit && (
                      <>
                        <button
                          onClick={() =>
                            confirm("Cancel class?") &&
                            act("schedule", {
                              course: v.id,
                              id: l.id,
                              cancel: true,
                            })
                          }
                        >
                          Cancel
                        </button>
                        <input
                          aria-label="Reschedule IST"
                          type="datetime-local"
                          onChange={(e) => {
                            if (
                              e.target.value &&
                              confirm(
                                "Reschedule to " + e.target.value + " IST?",
                              )
                            )
                              void act("schedule", {
                                course: v.id,
                                id: l.id,
                                starts: e.target.value + ":00+05:30",
                              });
                          }}
                        />
                      </>
                    )}
                  </div>
                ) : (
                  <Link className="textlink" to={path(v)}>
                    View course
                  </Link>
                )}
                {v.can_edit &&
                  d.lessons.some((t) => t.video && t.course === v.id) && (
                    <Form
                      action="replay"
                      extra={{ id: l.id, course: v.id }}
                      label="Attach replay"
                    >
                      <select name="lesson" aria-label="Approved video lesson">
                        {d.lessons
                          .filter(
                            (t) =>
                              t.video &&
                              t.course === v.id &&
                              d.modules.some(
                                (m) => m.id === t.module && m.position > 1,
                              ),
                          )
                          .map((t) => (
                            <option key={t.id} value={t.id}>
                              {t.title}
                            </option>
                          ))}
                      </select>
                    </Form>
                  )}
                {l.replay && (
                  <Link to={"/learn/" + v.id + "/" + l.replay}>
                    Watch replay
                  </Link>
                )}
              </div>
            )
          );
        })}
      </main>
    );
  if (!c) return <p>Enrol in a course to participate.</p>;
  return (
    <>
      <select
        aria-label="Course"
        value={course}
        onChange={(e) => set({ course: e.target.value })}
      >
        {cs.map((v) => (
          <option key={v.id} value={v.id}>
            {v.title}
          </option>
        ))}
      </select>
      {mode === "forum" ? (
        <>
          <Form action="discuss" extra={{ course }} label="Post question">
            <Body label="Ask your classmates" />
          </Form>
          {d.posts
            .filter((t) => t.course === course && !t.parent)
            .map((t) => (
              <div key={t.id} className="panel stack">
                <b>
                  {t.author} · {date(t.created_at)}
                </b>
                <p>{t.body}</p>
                {d.posts
                  .filter((r) => r.parent === t.id)
                  .map((r) => (
                    <p key={r.id}>
                      {r.author} · {r.body}
                    </p>
                  ))}
                <Form
                  action="discuss"
                  extra={{ course, id: t.id }}
                  label="Reply"
                >
                  <Body label="Your reply" />
                </Form>
                {c.can_edit && (
                  <button
                    onClick={() =>
                      confirm("Delete topic and replies?") &&
                      act("moderate", { id: t.id, course })
                    }
                  >
                    Remove topic
                  </button>
                )}
              </div>
            ))}
          {!c.can_edit && (
            <details>
              <summary>Review course</summary>
              <Form action="review" extra={{ course }}>
                <Field type="number" name="rating" label="Rating 1–5" />
                <Body label="Review" />
              </Form>
            </details>
          )}
        </>
      ) : (
        <>
          {d.messages
            .filter((m) => m.course === course)
            .map((m, i) => (
              <div key={i} className="panel stack">
                <b>{m.question}</b>
                <p className="whitespace-pre-line">{m.answer}</p>
              </div>
            ))}
          {local && (
            <p>
              Local demo · Gemini is disconnected. No answers will be simulated.
            </p>
          )}
          <form
            className="stack"
            onSubmit={async (e) => {
              e.preventDefault();
              const f = e.currentTarget;
              try {
                const result = await edge<{ hint?: string }>("tutor", {
                  course,
                  question: new FormData(f).get("body"),
                });
                if (result.hint) notify(result.hint);
                await refresh();
                f.reset();
              } catch (e) {
                notify((e as Error).message);
              }
            }}
          >
            <Body label="Ask about this course" />
            <button disabled={local} className="btn primary">
              Ask AI Tutor
            </button>
          </form>
        </>
      )}
    </>
  );
}
