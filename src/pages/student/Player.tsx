import { Link, useParams } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import { CheckCircle2, Lock, PanelLeft } from "lucide-react";
import { useData, act, rpc, edge, notify, local } from "../../services/api";
import { path } from "../../lib/format";
import type { Lesson } from "../../types";
function Video({ lesson }: { lesson: Lesson }) {
  const [source, set] = useState(""),
    frame = useRef<HTMLIFrameElement>(null);
  const start = useRef(lesson.seconds);
  useEffect(() => {
    let active = true;
    edge<{ url: string }>("video", { id: lesson.id })
      .then((r) => {
        if (active) set(r.url + "&t=" + start.current);
      })
      .catch((e) => notify(e.message));
    return () => {
      active = false;
    };
  }, [lesson.id]);
  useEffect(() => {
    if (!source) return;
    let last = 0;
    const receive = (e: MessageEvent) => {
      if (
        !source ||
        e.origin !== new URL(source).origin ||
        e.source !== frame.current?.contentWindow
      )
        return;
      let msg;
      try {
        msg = typeof e.data === "string" ? JSON.parse(e.data) : e.data;
      } catch {
        return;
      }
      if (!msg) return;
      if (msg.event === "ready")
        frame.current?.contentWindow?.postMessage(
          JSON.stringify({
            context: "player.js",
            version: "0.0.11",
            method: "addEventListener",
            value: "timeupdate",
          }),
          e.origin,
        );
      if (
        msg.event === "timeupdate" &&
        Number.isFinite(msg.value?.seconds) &&
        Date.now() - last > 10000
      ) {
        last = Date.now();
        void act(
          "progress",
          { id: lesson.id, seconds: Math.floor(msg.value.seconds) },
          "",
        );
      }
    };
    window.addEventListener("message", receive);
    return () => window.removeEventListener("message", receive);
  }, [lesson.id, source]);
  return source ? (
    <iframe
      className="w-full aspect-video"
      ref={frame}
      title={lesson.title}
      src={source}
      allow="autoplay;fullscreen;picture-in-picture"
      allowFullScreen
    />
  ) : (
    <p>Requesting secure playback…</p>
  );
}
export default function Player() {
  const { id, lid } = useParams(),
    { courses, modules, lessons } = useData(),
    c = courses.find((v) => v.id === id),
    ls = lessons.filter((l) => l.course === id),
    lesson = lid
      ? ls.find((l) => l.id === lid)
      : ls.find((l) => l.unlocked && !l.done) || ls[0];
  const [show, toggle] = useState(true);
  const video = useRef<HTMLVideoElement>(null);
  const last = useRef(0);
  const sample = local && c?.trailer && ls[0] === lesson;
  // Seek once the media has buffered. Seeking at loadedmetadata can be
  // discarded by Chromium when a second byte-range request completes.
  useEffect(() => {
    const player = video.current;
    if (!player || !sample || !lesson) return;
    const start = lesson.seconds;
    const resume = () => {
      if (start > 0 && start < player.duration) player.currentTime = start;
    };
    if (player.readyState >= 3) resume();
    else player.addEventListener("canplay", resume, { once: true });
    return () => player.removeEventListener("canplay", resume);
  }, [sample, lesson?.id]);
  const saveTime = (v: HTMLVideoElement) => {
    last.current = Date.now();
    void act(
      "progress",
      { id: lesson!.id, seconds: Math.floor(v.currentTime) },
      "",
    );
  };
  useEffect(() => {
    if (!lesson?.unlocked) return;
    const id = lesson.id;
    void rpc("progress", { id }).catch((e) => notify(e.message));
    const timer = setInterval(() => {
      if (document.visibilityState === "visible")
        void rpc("heartbeat", { id }).catch(() => clearInterval(timer));
    }, 30000);
    return () => clearInterval(timer);
  }, [lesson?.id, lesson?.unlocked]);
  if (!c || !lesson) return <p className="wrap page">Lesson unavailable</p>;
  const i = ls.indexOf(lesson),
    link = (l: Lesson) => "/learn/" + id + "/" + l.id;
  return (
    <main className="wrap page stack">
      <div className="row">
        <button aria-label="Toggle curriculum" onClick={() => toggle(!show)}>
          <PanelLeft />
        </button>
        <Link className="textlink" to={path(c)}>
          {c.title}
        </Link>
      </div>
      <div className={show ? "split" : ""}>
        <div className="stack" key={lesson.id}>
          <h1>{lesson.title}</h1>
          {lesson.unlocked ? (
            <>
              {sample && (
                <>
                  <video
                    controls
                    playsInline
                    ref={video}
                    className="w-full rounded-lg aspect-video"
                    poster={c.image}
                    src={c.trailer + ".mp4"}
                    preload="auto"
                    onPause={(e) => saveTime(e.currentTarget)}
                    onTimeUpdate={(e) => {
                      if (
                        !e.currentTarget.paused &&
                        Date.now() - last.current > 5000
                      )
                        saveTime(e.currentTarget);
                    }}
                  >
                    <track
                      kind="captions"
                      srcLang="en"
                      label="English"
                      src={c.trailer + ".vtt"}
                    />
                  </video>
                  <small>
                    Local preview · Use the player controls for speed and
                    captions.
                  </small>
                </>
              )}
              {lesson.video && <Video key={lesson.id} lesson={lesson} />}
              <div className="panel stack">
                <p className="whitespace-pre-line">{lesson.body}</p>
                {lesson.resources.map((f) => (
                  <button
                    key={f}
                    onClick={async () => {
                      const { supa } = await import("../../services/api");
                      const r = await supa?.storage
                        .from("learning")
                        .createSignedUrl(f, 120);
                      if (r?.data) location.assign(r.data.signedUrl);
                      else notify("Resource unavailable");
                    }}
                  >
                    Download {f.split("/").pop()}
                  </button>
                ))}
                <button
                  className="btn primary"
                  disabled={lesson.done}
                  onClick={() =>
                    act(
                      "progress",
                      { id: lesson.id, done: true },
                      "Lesson complete",
                    )
                  }
                >
                  {lesson.done ? "Completed" : "Mark lesson complete"}
                </button>
              </div>
              <div className="spread">
                {i > 0 && (
                  <Link className="textlink" to={link(ls[i - 1])}>
                    ← Previous
                  </Link>
                )}
                {ls[i + 1] ? (
                  <Link className="textlink" to={link(ls[i + 1])}>
                    Next lesson →
                  </Link>
                ) : (
                  <Link to="/dashboard/quizzes" className="textlink">
                    Take a quiz →
                  </Link>
                )}
              </div>
              <form
                className="stack"
                onSubmit={(e) => {
                  e.preventDefault();
                  void act("note", {
                    id: lesson.id,
                    body: new FormData(e.currentTarget).get("notes"),
                  });
                }}
              >
                <label>
                  Personal notes
                  <textarea name="notes" defaultValue={lesson.notes} />
                </label>
                <div className="row">
                  <button className="btn outline-btn">Save notes</button>
                  {(lesson.video || sample) && (
                    <button
                      type="button"
                      onClick={() =>
                        act("bookmark", {
                          id: lesson.id,
                          seconds: Math.floor(
                            video.current?.currentTime ?? lesson.seconds,
                          ),
                        })
                      }
                    >
                      Bookmark {lesson.seconds}s
                    </button>
                  )}
                </div>
              </form>
              {lesson.bookmarks.map((t) => (
                <button
                  key={t}
                  className="textlink"
                  onClick={() => {
                    if (video.current) video.current.currentTime = t;
                    else {
                      const f = document.querySelector("iframe");
                      if (f)
                        f.contentWindow?.postMessage(
                          JSON.stringify({
                            context: "player.js",
                            version: "0.0.11",
                            method: "setCurrentTime",
                            value: t,
                          }),
                          new URL(f.src).origin,
                        );
                    }
                  }}
                >
                  Jump to {t}s
                </button>
              ))}
              {c.paid && (
                <div className="row">
                  <Link
                    className="textlink"
                    to={"/dashboard/forum?course=" + id}
                  >
                    Discussion
                  </Link>
                  <Link
                    className="textlink"
                    to={"/dashboard/tutor?course=" + id}
                  >
                    AI Tutor
                  </Link>
                </div>
              )}
            </>
          ) : (
            <>
              <p>
                Purchase this course or choose a pass to unlock this module.
              </p>
              <Link className="btn primary" to={path(c)}>
                See options
              </Link>
            </>
          )}
        </div>
        {show && (
          <aside className="stack panel">
            <h3>
              Curriculum · {ls.filter((l) => l.done).length}/{ls.length}
            </h3>
            {modules
              .filter((m) => m.course === id)
              .map((m) => (
                <details key={m.id} open>
                  <summary>{m.title}</summary>
                  {ls
                    .filter((l) => l.module === m.id)
                    .map((l) => (
                      <Link
                        className="item row"
                        aria-current={l === lesson ? "step" : undefined}
                        key={l.id}
                        to={link(l)}
                      >
                        {!l.unlocked ? (
                          <Lock size={16} />
                        ) : l.done ? (
                          <CheckCircle2 className="check" size={16} />
                        ) : null}
                        {l.title}
                      </Link>
                    ))}
                </details>
              ))}
          </aside>
        )}
      </div>
    </main>
  );
}
