import type { ReactNode } from "react";
import { act } from "../../services/api";
export function Form({
  action,
  extra = {},
  children,
  label = "Save",
}: {
  action: string;
  extra?: object;
  children: ReactNode;
  label?: string;
}) {
  return (
    <form
      className="stack"
      onSubmit={async (e) => {
        e.preventDefault();
        const form = e.currentTarget;
        const fd = new FormData(form);
        const data = {
          ...Object.fromEntries(fd),
          ...extra,
          ...(fd.has("items") ? { items: fd.getAll("items") } : {}),
        };
        if (await act(action, data)) form.reset();
      }}
    >
      {children}
      <button className="btn small primary">{label}</button>
    </form>
  );
}
export function Field({
  name,
  label = name,
  type = "text",
  required = true,
  value,
}: {
  name: string;
  label?: string;
  type?: string;
  required?: boolean;
  value?: string | number;
}) {
  return (
    <label className="capitalize">
      {label}
      <input required={required} type={type} name={name} defaultValue={value} />
    </label>
  );
}
export function Body({
  text = "",
  label = "Description",
}: {
  text?: string;
  label?: string;
}) {
  return (
    <label>
      {label}
      <textarea required name="body" defaultValue={text} />
    </label>
  );
}
