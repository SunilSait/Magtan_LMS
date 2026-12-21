import { afterAll, beforeAll, expect, test } from "vitest";
import { database } from "../dev/database.ts";
import type { Snapshot, Question, Certificate } from "../src/types";
import { verifySignature } from "../supabase/functions/gateway/security.ts";
import { createHmac } from "node:crypto";
let store: Awaited<ReturnType<typeof database>>;
beforeAll(async () => {
  store = await database();
}, 90000);
afterAll(async () => {
  await store?.db.close();
}, 20000);
const run = (actor: string, action: string, p: object = {}, aal?: string) =>
  store.call(actor, action, p, aal);
const data = (a: string) => run(a, "snapshot") as Promise<Snapshot>;
test("private schema and privileged functions are not accessible to learners", async () => {
  const r = await store.db.query(
    "select has_schema_privilege('authenticated','app','USAGE') access,has_function_privilege('authenticated','public.settle(uuid,text,text,integer,text,text)','EXECUTE') settle",
  );
  expect(r.rows).toEqual([{ access: false, settle: false }]);
  expect((await data("")).lessons.every((l) => l.body === null)).toBe(true);
  expect((await data("1")).lessons.filter((l) => l.unlocked)).toHaveLength(16);
  expect((await data("2")).lessons.filter((l) => l.unlocked)).toHaveLength(17);
  await expect(run("1", "progress", { id: "l0c", done: true })).rejects.toThrow(
    "Permission",
  );
  await expect(
    run("1", "role", { id: (await data("1")).me?.id, role: "teacher" }),
  ).rejects.toThrow("Permission");
  await expect(run("3", "price", { course: "c0", price: 1 })).rejects.toThrow(
    "Permission",
  );
  await expect(
    run("4", "category", { title: "Not allowed" }, "aal1"),
  ).rejects.toThrow("Permission");
});
test("teacher drafts, only MFA admin publishes", async () => {
  await run("3", "draft", {
    title: "Web basics",
    body: "Learn to build",
    category: "Development",
  });
  const course = (await data("3")).courses.find(
    (c) => c.title === "Web basics",
  )!.id;
  await run("3", "module", { course, title: "First steps" });
  const id = (await data("3")).modules.find((m) => m.course === course)!.id;
  await run("3", "lesson", {
    course,
    id,
    title: "Syntax",
    body: "Read the examples.",
  });
  await run("3", "status", { course, status: "review" });
  await expect(
    run("3", "status", { course, status: "published" }),
  ).rejects.toThrow("Permission");
  expect((await data("")).courses.some((c) => c.id === course)).toBe(false);
  await run("4", "status", { course, status: "published" });
  expect((await data("")).courses.some((c) => c.id === course)).toBe(true);
});
test("wishlist, notes, cart and progress persist only for owner", async () => {
  await run("1", "wish", { id: "c1" });
  await run("1", "cart", { id: "c1" });
  await run("1", "progress", { id: "l1a", seconds: 22, done: true });
  await run("1", "note", { id: "l1a", body: "private" });
  const s = await data("1");
  expect(s.cart).toContain("c1");
  expect(s.wishlist).toContain("c1");
  expect(s.lessons.find((l) => l.id === "l1a")).toMatchObject({
    notes: "private",
    seconds: 22,
    done: true,
  });
  expect((await data("2")).lessons.find((l) => l.id === "l1a")?.notes).toBe("");
});
test("assessment access, private answers, backend grading, certification and revocation", async () => {
  await expect(run("1", "begin", { id: "q0" })).rejects.toThrow("unavailable");
  const session = (await run("2", "begin", { id: "q0" })) as {
    questions: Question[];
    attempt: string;
  };
  expect(session.questions[0]).not.toHaveProperty("answer");
  await run("2", "finish", { id: session.attempt, answers: { x0: ["HTML"] } });
  await expect(
    run("2", "finish", { id: session.attempt, answers: {} }),
  ).rejects.toThrow("invalid");
  expect((await data("2")).attempts[0].score).toBe(100);
  await expect(run("2", "certificate", { course: "c0" })).rejects.toThrow(
    "Finish",
  );
  await run("2", "progress", { id: "l0b", done: true });
  await run("2", "progress", { id: "l0c", done: true });
  await expect(
    run("2", "submit", { id: "a0", url: "javascript:alert(1)" }),
  ).rejects.toThrow("HTTPS");
  await run("2", "submit", { id: "a0", url: "https://example.org/project" });
  const { id } = (await data("3")).submissions[0];
  await expect(run("2", "grade", { id, marks: 100 })).rejects.toThrow(
    "Permission",
  );
  await run("3", "grade", { id, marks: 90, body: "Good work" });
  await run("2", "certificate", { course: "c0" });
  const cert = (await data("2")).certificates[0];
  expect(
    ((await run("", "verify", { id: cert.id })) as Certificate).revoked,
  ).toBe(false);
  await run("4", "revoke", { id: cert.id });
  expect(
    ((await run("", "verify", { id: cert.id })) as Certificate).revoked,
  ).toBe(true);
});
test("provider HMAC validates only the original payload", async () => {
  const body = "order|payment",
    secret = crypto.randomUUID();
  const sig = createHmac("sha256", secret).update(body).digest("hex");
  expect(await verifySignature(body, sig, secret)).toBe(true);
  expect(await verifySignature(body + "1", sig, secret)).toBe(false);
  expect(await verifySignature(body, "", secret)).toBe(false);
});
test("trusted prices, coupon, idempotent settlement, refund", async () => {
  const items = ["b2"];
  await expect(run("1", "order", { items, coupon: "NONE" })).rejects.toThrow(
    "Coupon",
  );
  const o = (await run("1", "order", {
    items,
    amount: 1,
    coupon: "learn10",
  })) as { id: string; amount: number };
  expect(o.amount).toEqual(314900);
  await store.db.query("select payment_info($1,null,'provider')", [o.id]);
  await store.db.query(
    "update app.orders set provider_id='provider' where id=$1",
    [o.id],
  );
  const settle = async (n: number, id: string, r: string | null = null) =>
    (
      await store.db.query<{ ok: boolean }>(
        "select public.settle($1,'provider','pay_a',$2,$3,$4) ok",
        [o.id, n, id, r],
      )
    ).rows[0].ok;
  await expect(settle(1, "wrong")).rejects.toThrow("mismatch");
  expect(await settle(o.amount, "event")).toBe(true);
  expect(await settle(o.amount, "event")).toBe(false);
  expect(await settle(o.amount, "another")).toBe(false);
  expect((await data("1")).courses.filter((c) => c.paid)).toHaveLength(3);
  await settle(o.amount, "refund", "rfnd_test");
  expect((await data("1")).courses.filter((c) => c.paid)).toHaveLength(0);
});

test("storage policies protect other learners and prevent writing to another folder", async () => {
  const id = (await data("1")).me!.id;
  async function operation(uid: string, sql: string) {
    return store.db.transaction(async (tx) => {
      await tx.query("select set_config('demo.uid',$1,true)", [uid]);
      await tx.exec("set local role authenticated");
      return tx.query(sql);
    });
  }
  const file =
    "insert into storage.objects values ('learning','" + id + "/work.pdf')";
  const other = (await data("2")).me!.id;
  await operation(id, file);
  await expect(operation(other, file)).rejects.toThrow("row-level security");
  expect(
    (await operation(id, "select * from storage.objects")).rows,
  ).toHaveLength(1);
  expect(
    (await operation(other, "select * from storage.objects")).rows,
  ).toHaveLength(0);
});
test("tutor and playback permissions are enforced before retrieval", async () => {
  const u = (await data("2")).me!.id;
  const service = async (course: string) =>
    store.db.transaction(async (tx) => {
      await tx.query("select set_config('demo.uid',$1,true)", [u]);
      await tx.exec("set local role authenticated");
      return (
        await tx.query<{ data: { id: string } }>(
          "select public.course_service('reserve',$1) data",
          [JSON.stringify({ course })],
        )
      ).rows[0].data;
    });
  await expect(service("c3")).rejects.toThrow("Permission");
  expect((await service("c0")).id).toBeTruthy();
  expect(
    (
      await store.db.query(
        "select ai_service('materials',$1,'c0',$2) sources",
        [
          u,
          JSON.stringify({ embedding: JSON.stringify(Array(768).fill(0.5)) }),
        ],
      )
    ).rows[0],
  ).toMatchObject({
    sources: expect.arrayContaining([expect.objectContaining({ id: "l0a" })]),
  });
  await run("2", "begin", { id: "q0" });
  expect(await service("c0")).toEqual({ hint: true });
});
test("pass expires, calendar and discussions respect access", async () => {
  const o = (await run("1", "order", { items: ["monthly"] })) as {
    id: string;
    amount: number;
  };
  const actor = (await data("1")).me!.id;
  await store.db.query("select payment_info($1,$2,'order_monthly')", [
    o.id,
    actor,
  ]);
  await store.db.query(
    "select public.settle($1,'order_monthly','pay_monthly',$2,'monthly')",
    [o.id, o.amount],
  );
  expect((await data("1")).subscription).toBeTruthy();
  await run("1", "discuss", { course: "c2", body: "How should I start?" });
  expect((await data("2")).posts).toHaveLength(0);
  await store.db.query(
    "update app.subscriptions set expires=now()-interval '1 hour' where order_id=$1",
    [o.id],
  );
  await expect(
    run("1", "discuss", { course: "c2", body: "Test" }),
  ).rejects.toThrow("Permission");
  expect((await data("1")).posts).toHaveLength(0);
  expect((await data("1")).subscription).toBeNull();
});

test("subscription charges renew once and cancellation preserves paid period", async () => {
  const actor = (await data("1")).me!.id;
  const o = (await run("1", "order", { items: ["monthly"] })) as {
    id: string;
    amount: number;
  };
  await store.db.query("select renewal('register','sub_a',$1,$2,'monthly')", [
    actor,
    o.id,
  ]);
  const charge = async (i: number) =>
    (
      await store.db.query<{ ok: boolean }>(
        "select renewal('charge','sub_a',null,null,null,$1,$2,$3,now()+($4::int*interval '30 days'),$5) ok",
        ["order_r" + i, "pay_r" + i, o.amount, i, "evt" + i],
      )
    ).rows[0].ok;
  expect(await charge(1)).toBe(true);
  expect(await charge(1)).toBe(false);
  expect(await charge(2)).toBe(true);
  await store.db.query("select renewal('cancelled','sub_a')");
  const snap = await data("1");
  expect(snap.mandates[0].state).toBe("cancelled");
  expect(Date.parse(snap.subscription!) - Date.now()).toBeGreaterThan(
    59 * 86400000,
  );
});

test("peer feedback requires a shared link and does not reveal grades or files", async () => {
  await run("2", "submit", { id: "a0", url: "https://example.org/private" });
  const order = (await run("1", "order", { items: ["c0"] })) as {
    id: string;
    amount: number;
  };
  await store.db.query("select payment_info($1,$2,'order_peer')", [
    order.id,
    (await data("1")).me!.id,
  ]);
  await store.db.query(
    "select public.settle($1,'order_peer','pay_peer',$2,'peer')",
    [order.id, order.amount],
  );
  const id = (await data("2")).submissions[0].id;
  await expect(
    run("1", "peer_review", { id, body: "Looks good" }),
  ).rejects.toThrow("Permission");
  await run("2", "submit", {
    id: "a0",
    url: "https://example.org/project",
    share: true,
  });
  const student = await data("1");
  expect(student.peer_projects).toEqual([
    { id, url: "https://example.org/project", assignment: "a0" },
  ]);
  expect(student.submissions).toHaveLength(0);
  await run("1", "peer_review", { id, body: "Check the navigation" });
  expect((await data("2")).submissions[0].peer_feedback).toEqual([
    "Check the navigation",
  ]);
});
