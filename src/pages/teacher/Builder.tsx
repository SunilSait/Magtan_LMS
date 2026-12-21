import { Link } from "react-router-dom";
import { useState } from "react";
import { useData, act, supa, notify } from "../../services/api";
import { Field, Body, Form } from "../../components/common/Form";
import { path } from "../../lib/format";
export default function Builder() {
  const [quiz, setQuiz] = useState("");
  const d = useData(),
    [id, set] = useState(""),
    c = d.courses.find((c) => c.can_edit && c.id === id),
    admin = d.me?.role === "admin";
  const extra = { course: id };
  return (
    <>
      <details>
        <summary>New course</summary>
        <Form action="draft" label="Create draft">
          <Field name="title" />
          <select name="category" aria-label="Category" required>
            {d.categories.map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
          <Body />
        </Form>
      </details>
      <select
        aria-label="Manage course"
        value={id}
        onChange={(e) => {
          setQuiz("");
          set(e.target.value);
        }}
      >
        <option value="">Choose a course to manage</option>
        {d.courses
          .filter((v) => v.can_edit)
          .map((v) => (
            <option key={v.id} value={v.id}>
              {v.title} · {v.status}
            </option>
          ))}
      </select>
      {c && (
        <div key={id} className="stack">
          <div className="spread">
            <h2>{c.title}</h2>
            <Link to={path(c)} className="textlink">
              Preview course
            </Link>
          </div>
          <div className="row">
            {(admin
              ? ["draft", "published"]
              : c.status === "draft"
                ? ["review"]
                : []
            )
              .filter((s) => s !== c.status)
              .map((s) => (
                <button
                  className="btn primary small"
                  key={s}
                  onClick={() =>
                    confirm("Change status to " + s + "?") &&
                    act("status", { course: id, status: s })
                  }
                >
                  {s === "review"
                    ? "Submit for approval"
                    : s === "published"
                      ? "Publish"
                      : "Return to draft"}
                </button>
              ))}
          </div>
          {admin && (
            <details>
              <summary>Price and instructors</summary>
              <Form action="price" extra={extra}>
                <Field name="price" type="number" value={c.price} />
              </Form>
              <Form action="assign" extra={extra} label="Assign teacher">
                <select name="id" required aria-label="Teacher">
                  {d.users
                    .filter((v) => v.role === "teacher")
                    .map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.name}
                      </option>
                    ))}
                </select>
              </Form>
            </details>
          )}
          {c.status === "draft" && (
            <>
              <details>
                <summary>Course details</summary>
                <Form action="details" extra={extra}>
                  <Field name="title" value={c.title} />
                  <Field
                    name="image"
                    label="Thumbnail path or HTTPS URL"
                    value={c.image}
                  />
                  <Field
                    name="trailer"
                    label="Public preview path without extension (e.g. /previews/intro)"
                    value={c.trailer ?? ""}
                    required={false}
                  />
                  <Body text={c.description} />
                </Form>
              </details>
              <Form action="module" extra={extra} label="Add module">
                <Field name="title" label="Module name" />
              </Form>
              {d.modules
                .filter((m) => m.course === id)
                .map((m) => (
                  <div
                    key={m.id}
                    className="panel stack"
                    draggable
                    onDragStart={(e) =>
                      e.dataTransfer.setData("text/plain", m.id)
                    }
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      void act("move", {
                        ...extra,
                        id: e.dataTransfer.getData("text/plain"),
                        position: m.position,
                      });
                    }}
                  >
                    <div className="spread">
                      <h3>
                        {m.position}. {m.title}
                      </h3>
                      {m.position > 1 && (
                        <button
                          onClick={() =>
                            act("move", {
                              ...extra,
                              id: m.id,
                              position: m.position - 1,
                            })
                          }
                        >
                          Move up
                        </button>
                      )}
                    </div>
                    {d.lessons
                      .filter((l) => l.module === m.id)
                      .map((l) => (
                        <div className="stack" key={l.id}>
                          <Link to={"/learn/" + id + "/" + l.id}>
                            {l.title}
                          </Link>
                          {l.position > 1 && (
                            <button
                              className="textlink"
                              onClick={() =>
                                act("lesson_move", { ...extra, id: l.id })
                              }
                            >
                              Move lesson up
                            </button>
                          )}
                          {supa && (
                            <label>
                              Attach learning resource
                              <input
                                type="file"
                                accept=".pdf,.png,.jpg,.jpeg"
                                onChange={async (e) => {
                                  const file = e.target.files?.[0];
                                  if (!file || !supa) return;
                                  const path =
                                    d.me!.id +
                                    "/" +
                                    crypto.randomUUID() +
                                    "/" +
                                    file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
                                  const { error } = await supa.storage
                                    .from("learning")
                                    .upload(path, file);
                                  if (error)
                                    return notify("Resource upload failed");
                                  await act(
                                    "resource",
                                    { ...extra, id: l.id, path },
                                    "Resource attached",
                                  );
                                }}
                              />
                            </label>
                          )}
                        </div>
                      ))}
                    <details>
                      <summary>Add lesson</summary>
                      <Form action="lesson" extra={{ ...extra, id: m.id }}>
                        <Field name="title" />
                        <Body label="Lesson text" />
                        <Field
                          name="video"
                          label="Bunny video GUID"
                          required={false}
                        />
                      </Form>
                    </details>
                  </div>
                ))}
              <details>
                <summary>Add assessment</summary>
                <select
                  aria-label="Assessment"
                  value={quiz}
                  onChange={(e) => setQuiz(e.target.value)}
                >
                  <option value="">New assessment</option>
                  {d.quizzes
                    .filter((q) => q.course === id)
                    .map((q) => (
                      <option key={q.id} value={q.id}>
                        {q.title}
                      </option>
                    ))}
                </select>
                <Form
                  action="quiz"
                  extra={{ ...extra, id: quiz }}
                  label="Save question"
                >
                  {!quiz && <Field name="title" />}
                  <Body label="Question" />
                  <select name="kind" aria-label="Question type">
                    {["single", "multiple", "boolean", "short"].map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                  <Field
                    name="options"
                    label="Options separated by |"
                    required={false}
                  />
                  <Field name="answer" label="Correct answers separated by |" />
                  {!quiz && (
                    <>
                      <Field name="minutes" type="number" value={15} />
                      <Field name="attempts" type="number" value={3} />
                      <Field
                        name="passing"
                        label="Passing %"
                        type="number"
                        value={70}
                      />
                    </>
                  )}
                </Form>
              </details>
              <details>
                <summary>Add project</summary>
                <Form action="assignment" extra={extra}>
                  <Field name="title" />
                  <Body />
                  <Field type="date" name="deadline" required={false} />
                </Form>
              </details>
            </>
          )}
          <details>
            <summary>New announcement</summary>
            <Form action="announce" extra={extra}>
              <Body label="Message" />
            </Form>
          </details>
          <p>
            {c.popularity} enrolments in the last 30 days ·{" "}
            {
              d.submissions.filter((s) =>
                d.assignments.some(
                  (a) => a.course === id && a.id === s.assignment,
                ),
              ).length
            }{" "}
            submissions
          </p>
          <details>
            <summary>Learner progress</summary>
            {d.learners
              .filter((l) => l.course === id)
              .map((l, i) => (
                <div className="spread item" key={i}>
                  {l.name} · {l.completed} lessons completed
                  <small>{l.last_seen.slice(0, 10)}</small>
                </div>
              ))}
          </details>
          <Link className="textlink" to="/dashboard/assignments">
            Grade submissions →
          </Link>
          <Link className="textlink" to="/live">
            Schedule live classes →
          </Link>
        </div>
      )}
    </>
  );
}
