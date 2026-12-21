import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { act, rpc, useData, notify, local } from "../services/api";
import { jsPDF } from "jspdf";
import qr from "qrcode";
import type { Certificate } from "../types";
const link = (c: Certificate) => location.origin + "/verify?id=" + c.id;
async function download(c: Certificate) {
  const pdf = new jsPDF("landscape", "mm", "a4");
  pdf.setDrawColor("#087f5b").setLineWidth(1).rect(10, 10, 277, 190);
  pdf
    .setTextColor("#087f5b")
    .setFont("helvetica", "bold")
    .setFontSize(22)
    .text("MAGTAN Learning", 148, 38, { align: "center" });
  pdf
    .setTextColor("#101d32")
    .setFontSize(30)
    .text("Certificate of Completion", 148, 64, { align: "center" });
  pdf.setFontSize(23).text(c.name, 148, 87, { align: "center", maxWidth: 240 });
  pdf
    .setFontSize(17)
    .text(c.title, 148, 114, { align: "center", maxWidth: 245 });
  pdf
    .setFontSize(12)
    .text("Issued " + c.created_at.slice(0, 10), 25, 153)
    .text(c.id, 25, 164)
    .setFontSize(9)
    .textWithLink(link(c), 25, 175, { url: link(c) });
  if (local) pdf.setFontSize(12).text("LOCAL DEMO — NOT A CREDENTIAL", 25, 132);
  else if (import.meta.env.VITE_CERTIFICATE_SIGNATURE) {
    const img = new Image();
    img.src = import.meta.env.VITE_CERTIFICATE_SIGNATURE;
    await img.decode();
    pdf.addImage(img, "PNG", 145, 135, 45, 18);
    pdf.text("Authorised signatory", 145, 160);
  }
  pdf.addImage(await qr.toDataURL(link(c)), "PNG", 225, 135, 50, 50);
  pdf.save("MAGTAN-" + c.id + ".pdf");
}
export default function Certificates({ verify = false }: { verify?: boolean }) {
  const d = useData(),
    [params, set] = useSearchParams(),
    id = params.get("id"),
    [record, show] = useState<Certificate | null>();
  useEffect(() => {
    let live = true;
    show(undefined);
    if (verify && id)
      rpc<Certificate | null>("verify", { id })
        .then((c) => {
          if (live) show(c);
        })
        .catch(() => notify("Could not verify. Try again."));
    return () => {
      live = false;
    };
  }, [verify, id]);
  if (verify)
    return (
      <main className="wrap narrow page stack">
        <h1>Verify a certificate</h1>
        <form
          className="stack"
          onSubmit={(e) => {
            e.preventDefault();
            set({ id: String(new FormData(e.currentTarget).get("id")).trim() });
          }}
        >
          <input
            placeholder="Certificate ID"
            aria-label="Certificate ID"
            name="id"
            required
            defaultValue={id || ""}
          />
          <button className="btn primary">Verify</button>
        </form>
        {id && record !== undefined && (
          <div className="certificate">
            {!record ? (
              "Invalid certificate"
            ) : record.revoked ? (
              "Certificate revoked"
            ) : (
              <>
                <h2>Valid certificate</h2>
                {record.name} · {record.title} ·{" "}
                {record.created_at.slice(0, 10)}
              </>
            )}
          </div>
        )}
      </main>
    );
  return (
    <>
      <p>
        Complete all lessons, pass every quiz and score at least 50% on each
        project.
      </p>
      {d.me?.role === "student" &&
        d.courses
          .filter(
            (c) => c.paid && !d.certificates.some((r) => r.title === c.title),
          )
          .map((c) => (
            <button
              key={c.id}
              className="textlink"
              onClick={() =>
                act("certificate", { course: c.id }, "Certificate issued")
              }
            >
              Claim · {c.title}
            </button>
          ))}
      {d.certificates.map((c) => (
        <div key={c.id} className="panel stack">
          <h3>{c.title}</h3>
          <p>
            {c.name} · {c.id}
          </p>
          {c.revoked ? (
            "Revoked"
          ) : (
            <div className="row">
              <button
                className="btn primary"
                onClick={() =>
                  download(c).catch(() =>
                    notify("Unable to generate certificate"),
                  )
                }
              >
                Download PDF
              </button>
              <a
                className="textlink"
                target="_blank"
                rel="noreferrer"
                href={
                  "https://www.linkedin.com/sharing/share-offsite/?url=" +
                  encodeURIComponent(link(c))
                }
              >
                Share on LinkedIn
              </a>
              {d.me?.role === "admin" && (
                <button
                  onClick={() =>
                    confirm("Revoke permanently?") &&
                    act("revoke", { id: c.id })
                  }
                >
                  Revoke
                </button>
              )}
            </div>
          )}
        </div>
      ))}
    </>
  );
}
