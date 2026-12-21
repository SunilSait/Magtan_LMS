import { test, expect, type Page } from "@playwright/test";
async function login(p: Page, name: string) {
  await p.goto("/login");
  await p.getByRole("button", { name, exact: true }).click();
  await expect(p.locator("main h1").first()).toContainText("Welcome");
}
test("catalogue and responsive routes", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  for (const width of [320, 390, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await expect(
      page.getByRole("heading", { name: /Build skills/ }),
    ).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
  }
  await page
    .getByRole("link", { name: "Explore Courses", exact: true })
    .first()
    .click();
  await page.getByLabel("Filter courses").fill("Python Programming");
  await expect(page.locator("article")).toHaveCount(1);
  await page.getByText("View Course").click();
  await expect(page.getByText("Start Free Module")).toBeVisible();
  for (const route of [
    "pricing",
    "bundles",
    "about",
    "contact",
    "faq",
    "help",
    "verify",
    "terms",
    "refund",
    "privacy",
    "categories",
    "register",
    "forgot",
    "reset",
    "live",
    "missing",
  ]) {
    await page.goto("/" + route);
    await expect(page.locator("main,section").first()).toBeVisible();
    await expect(page.locator("body")).not.toContainText("Unable to load");
  }
  expect(errors).toEqual([]);
});
test("free account reaches preview, blocked purchase and cart", async ({
  page,
}) => {
  await login(page, "Free learner");
  await page.goto("/learn/c0/l0a");
  const clip = page.locator("video");
  await clip.evaluate(async (el) => {
    const v = el as HTMLVideoElement;
    v.muted = true;
    await v.play();
    v.currentTime = 8;
    v.pause();
  });
  await page.getByText("Bookmark 8s").click();
  await expect(page.getByText("Jump to 8s")).toBeVisible();
  await page.reload();
  await expect
    .poll(() =>
      clip.evaluate((el) => Math.floor((el as HTMLVideoElement).currentTime)),
    )
    .toBe(8);
  await expect(page.getByText("Mark lesson complete")).toBeVisible();
  await page.getByText("Mark lesson complete").click();
  await expect(page.getByText("Completed", { exact: true })).toBeVisible();
  await page.goto("/learn/c0/l0c");
  await expect(page.getByText("See options")).toBeVisible();
  await page.getByText("See options").click();
  await page.getByText("Add to Cart").click();
  await page.getByText("Go to Cart").click();
  await page.getByText("Checkout", { exact: true }).click();
  await expect(page.getByText("Pay with Razorpay")).toBeDisabled();
  await page.goto("/dashboard/admin");
  await expect(page.getByText("Access denied")).toBeVisible();
});
test("learner quiz and student navigation", async ({ page }) => {
  await login(page, "Paid student");
  await page.goto("/dashboard/quizzes");
  await page.getByText("Start or resume quiz").click();
  await page.getByText("HTML", { exact: true }).click();
  await page.getByText("Submit answers").click();
  await expect(page.getByText(/100%/)).toBeVisible();
  for (const id of ["l0b", "l0c"]) {
    await page.goto("/learn/c0/" + id);
    await page.getByText("Mark lesson complete").click();
    await expect(page.getByText("Completed", { exact: true })).toBeVisible();
  }
  await page.goto("/dashboard/assignments");
  await page
    .getByLabel("Project HTTPS link")
    .fill("https://example.org/sample");
  await page.getByText("Submit project").click();
  await expect(page.getByText("Awaiting review")).toBeVisible();
  const teacher = await page.context().newPage();
  await login(teacher, "Teacher");
  await teacher.goto("/dashboard/assignments");
  await teacher.getByLabel("marks").fill("91");
  await teacher.getByLabel("Feedback").fill("Good structure");
  await teacher.getByText("Grade submission").click();
  await expect(teacher.getByText(/91\/100/)).toBeVisible();
  await teacher.close();
  await page.goto("/dashboard/certificates");
  await page.getByText(/Claim ·/).click();
  const download = page.waitForEvent("download", { timeout: 20000 });
  await page.getByText("Download PDF").click();
  const pdf = await download;
  expect(await pdf.failure()).toBeNull();
  const code = pdf.suggestedFilename().slice(7, -4);
  await page.goto("/verify?id=" + code);
  await expect(
    page.getByText("Valid certificate", { exact: true }),
  ).toBeVisible();
  for (const route of [
    "learning",
    "assignments",
    "forum",
    "tutor",
    "certificates",
    "payments",
    "subscription",
    "notifications",
    "support",
    "settings",
  ]) {
    await page.goto("/dashboard/" + route);
    await expect(page.locator("main h1")).toBeVisible();
    await expect(page.locator("body")).not.toContainText("Unable to load");
  }
});
test("staff tools", async ({ page }) => {
  await login(page, "Teacher");
  await page.getByRole("link", { name: "Course builder" }).click();
  await page.getByText("New course", { exact: true }).click();
  await page.getByLabel("title", { exact: true }).fill("Design systems");
  await page.getByLabel("Description").fill("Building a design system");
  await page.getByText("Create draft").click();
  await expect(page.getByLabel("Manage course")).toContainText(
    "Design systems",
  );
  await login(page, "Admin");
  await page.getByRole("link", { name: "Administration" }).click();
  await expect(page.getByText("Monthly revenue (₹)")).toBeVisible();
});
