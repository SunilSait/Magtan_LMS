import { Link } from "react-router-dom";
import { useLocation } from "react-router-dom";
import { act } from "../../services/api";
const content: Record<string, string> = {
  about:
    "MAGTAN Learning builds practical, instructor-led courses in India. Our team publishes each course directly and supports you from the first module through your final project.",
  privacy:
    "We use your account, progress, assessment and order information to provide learning services. Public certificate checks show the recipient name, course and issue date. Contact support to request access or deletion.",
  terms:
    "Use your own account, respect other learners and submit original work. Access is personal. Please do not redistribute course materials or share class links.",
  refund:
    "Contact support with the order reference and reason for your request. Never send card details or a UPI PIN. Our team will review the payment and respond by email.",
  help: "Start by registering, choose a course and select Start Free Module. For payment issues, check your payment history before retrying.",
  contact:
    "Send our team a message. Please do not include passwords or payment details.",
};
export function Info() {
  const k = useLocation().pathname.slice(1);
  return (
    <main className="wrap narrow page stack">
      <h1>
        {{
          privacy: "Privacy policy",
          terms: "Terms and conditions",
          refund: "Refund policy",
          about: "About us",
          contact: "Contact us",
          help: "Help centre",
        }[k] || "404 · Page not found"}
      </h1>
      <p>{content[k]}</p>
      {k === "contact" && <Ticket />}
      <div className="row">
        {["Home", "Help", "FAQ", "Contact"].map((v) => (
          <Link
            className="textlink"
            key={v}
            to={v === "Home" ? "/" : "/" + v.toLowerCase()}
          >
            {v}
          </Link>
        ))}
      </div>
    </main>
  );
}
export function Ticket() {
  return (
    <form
      className="stack"
      onSubmit={async (e) => {
        e.preventDefault();
        const f = e.currentTarget;
        if (
          await act(
            "ticket",
            Object.fromEntries(new FormData(f)),
            "Support request received",
          )
        )
          f.reset();
      }}
    >
      <input
        name="email"
        aria-label="Email"
        placeholder="Your email"
        type="email"
        required
      />
      <textarea
        name="body"
        aria-label="Message"
        required
        minLength={5}
        maxLength={2000}
        placeholder="How can we help?"
      />
      <button className="btn primary">Send message</button>
    </form>
  );
}
