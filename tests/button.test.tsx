// @vitest-environment jsdom
import { test, expect, vi } from "vitest";
import { render, fireEvent } from "@testing-library/react";
import { Button } from "../src/components/ui/button";
import { money } from "../src/lib/format";
test("accessible button and INR display", () => {
  const f = vi.fn();
  const page = render(<Button onClick={f}>Buy {money(2499)}</Button>);
  fireEvent.click(page.getByRole("button", { name: "Buy ₹2,499" }));
  expect(f).toHaveBeenCalledOnce();
});
