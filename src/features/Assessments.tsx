import { useState, useEffect } from "react";
import { act, useData, rpc, notify, supa, refresh } from "../services/api";
import { Form, Field, Body } from "../components/common/Form";
import { date } from "../lib/format";
import type { Question } from "../types";
interface Session {
  attempt: string;
  expires: string;
  questions: Question[];
}
function Quizzes() {
  const { quizzes, attempts } = useData(),
    [quiz, set] = useState<Session>(),
    [now, tick] = useState(Date.now());
  useEffect(() => {
    if (quiz) {
      const t = setInterval(() => tick(Date.now()), 1000);
      return () => clearInterval(t);
    }
  }, [quiz]);
  if (!quizzes.length)
    return (
      <p>No quizzes available. Enrol in a course to unlock assessments.</p>
    );
  if (quiz) {
    const seconds = Math.max(
      0,
      Math.floor((Date.parse(quiz.expires) - now) / 1000),
    );
    return (
      <form
        className="panel stack"
        onSubmit={async (e) => {
          e.preventDefault();
          const form = new FormData(e.currentTarget);
          const answers = Object.fromEntries(
            quiz.questions.map((q) => [q.id, form.getAll(q.id)]),
          );
          if (
            await act(
              "finish",
              { id: quiz.attempt, answers },
              "Assessment graded",
            )
          )
            set(undefined);
        }}
      >
        <h2>{seconds}s remaining</h2>
        {quiz.questions.map((q) => (
          <fieldset className="stack" key={q.id}>
            <legend>{q.prompt}</legend>
            {q.kind === "short" ? (
              <input name={q.id} aria-label={q.prompt} required />
            ) : (
              q.options.map((o) => (
                <label key={o}>
                  <input
                    type={q.kind === "multiple" ? "checkbox" : "radio"}
                    name={q.id}
                    value={o}
                  />{" "}
                  {o}
                </label>
              ))
            )}
          </fieldset>
        ))}
        {seconds ? (
          <button className="btn primary">Submit answers</button>
        ) : (
          <button type="button" onClick={() => set(undefined)}>
            Time expired · Return to quizzes
          </button>
        )}
      </form>
    );
  }
  return quizzes.map((q) => (
    <div className="panel stack" key={q.id}>
      <h3>{q.title}</h3>
      <p>
        {q.minutes} min · Pass at {q.passing}% · {q.attempts} attempts allowed
      </p>
      {attempts
        .filter((a) => a.quiz === q.id)
        .map((a) => (
          <p key={a.id}>
            {date(a.created_at)} ·{" "}
            {a.score !== null
              ? a.score + "%"
              : Date.parse(a.expires) > Date.now()
                ? "In progress"
                : "Expired"}
          </p>
        ))}
      <button
        className="btn primary"
        onClick={async () => {
          try {
            set(await rpc<Session>("begin", { id: q.id }));
            tick(Date.now());
            await refresh();
          } catch (e) {
            notify((e as Error).message);
          }
        }}
      >
        Start or resume quiz
      </button>
    </div>
  ));
}
export default function Assessments({ assignments }: { assignments: boolean }) {
  const d = useData();
  if (!assignments) return <Quizzes />;
  if (!d.assignments.length) return <p>No assignments available.</p>;
  return d.assignments.map((a) => (
    <div key={a.id} className="panel stack">
      <h3>{a.title}</h3>
      <p>{a.body}</p>
      {a.deadline && <small>Due {date(a.deadline)}</small>}
      {d.submissions
        .filter((s) => s.assignment === a.id)
        .map((s) => (
          <div key={s.id} className="item stack">
            {s.url && (
              <a
                className="textlink"
                target="_blank"
                rel="noreferrer"
                href={s.url}
              >
                Open submission
              </a>
            )}
            {s.file && (
              <button
                onClick={async () => {
                  const r = await supa?.storage
                    .from("learning")
                    .createSignedUrl(s.file!, 60, { download: true });
                  if (r?.data) location.assign(r.data.signedUrl);
                  else notify("Download unavailable");
                }}
              >
                Download file
              </button>
            )}
            {s.marks === null
              ? "Awaiting review"
              : s.marks + "/100 · " + s.feedback}
            {s.peer_feedback.map((t, i) => (
              <p key={i}>Peer feedback · {t}</p>
            ))}
            {d.courses.find((c) => c.id === a.course)?.can_edit && (
              <Form
                action="grade"
                extra={{ id: s.id }}
                label="Grade submission"
              >
                <Field name="marks" type="number" />
                <Body label="Feedback" />
              </Form>
            )}
          </div>
        ))}
      {d.peer_projects
        .filter((p) => p.assignment === a.id)
        .map((p) => (
          <details key={p.id}>
            <summary>Classmate project</summary>
            <a
              className="textlink"
              href={p.url}
              target="_blank"
              rel="noreferrer"
            >
              View shared project
            </a>
            <Form
              action="peer_review"
              extra={{ id: p.id }}
              label="Send feedback"
            >
              <Body label="Suggestions" />
            </Form>
          </details>
        ))}
      {d.me?.role === "student" && (
        <form
          className="stack"
          onSubmit={async (e) => {
            e.preventDefault();
            const form = e.currentTarget,
              f = new FormData(form),
              file = f.get("file") as File | null;
            let key = "";
            if (file?.size && supa) {
              key = d.me!.id + "/" + crypto.randomUUID();
              const r = await supa.storage.from("learning").upload(key, file);
              if (r.error)
                return notify(
                  "Upload failed. Use PDF, PNG or JPEG up to 10 MB.",
                );
            }
            if (
              await act(
                "submit",
                {
                  id: a.id,
                  url: f.get("url"),
                  file: key,
                  share: f.has("share"),
                },
                "Submitted for review",
              )
            )
              form.reset();
          }}
        >
          <Field
            name="url"
            type="url"
            label="Project HTTPS link"
            required={!supa}
          />
          {supa && (
            <input
              aria-label="Project file"
              type="file"
              name="file"
              accept="application/pdf,image/jpeg,image/png"
            />
          )}
          <label>
            <input type="checkbox" name="share" /> Share my project link with
            enrolled classmates for optional peer feedback. Only share public
            work.
          </label>
          <button className="btn primary">Submit project</button>
        </form>
      )}
    </div>
  ));
}
