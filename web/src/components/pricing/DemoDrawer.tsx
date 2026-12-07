"use client";

import { useState } from "react";
import { Send } from "lucide-react";
import { Drawer } from "@/components/ui/Drawer";
import { BRAND } from "@/data/brand";

/**
 * Collects an enquiry and hands it to the visitor's mail client.
 *
 * There is no backend behind this preview, and a form that shows a success
 * message without sending anything is worse than no form: the lead is lost and
 * the visitor believes it arrived. So it composes a prefilled draft to the
 * public support address instead — every field they typed survives, and they
 * can see exactly what is being sent.
 */
export function DemoDrawer({
  open,
  onClose,
  intent,
  planLabel,
  venues,
}: {
  open: boolean;
  onClose: () => void;
  intent: "demo" | "trial";
  planLabel: string;
  venues: number;
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [note, setNote] = useState("");
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({});

  const isDemo = intent === "demo";
  const title = isDemo ? "Book a demo" : `Start the ${BRAND.trialDays}-day trial`;

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const next: { name?: string; email?: string } = {};
    if (!name.trim()) next.name = "Please tell us your name.";
    if (!email.trim()) next.email = "Please add an email so we can reply.";
    // Deliberately permissive: the point is to catch a missing "@", not to
    // adjudicate RFC 5322 and reject somebody's real address.
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = "That does not look like an email address.";
    }
    setErrors(next);

    const firstBad = next.name ? "demo-name" : next.email ? "demo-email" : null;
    if (firstBad) {
      // By id, not by ref: the ref for a field that only just gained an error
      // is not attached until the render after setErrors, so it would be null.
      document.getElementById(firstBad)?.focus();
      return;
    }

    const body = [
      `Name: ${name.trim()}`,
      `Email: ${email.trim()}`,
      `Venues: ${venues}`,
      `Interested in: ${planLabel}`,
      `Request: ${isDemo ? "Demo" : `${BRAND.trialDays}-day free trial`}`,
      note.trim() ? `Notes: ${note.trim()}` : null,
    ]
      .filter(Boolean)
      .join("\n");

    const params = new URLSearchParams({
      subject: isDemo ? "Demo request" : "Free trial request",
      body,
    });
    // URLSearchParams encodes spaces as "+", which some mail clients paste
    // literally into the body.
    window.location.href = `mailto:${BRAND.supportEmail}?${params.toString().replace(/\+/g, "%20")}`;
  }

  const field = (
    id: string,
    label: string,
    value: string,
    onChange: (v: string) => void,
    error: string | undefined,
    props: React.InputHTMLAttributes<HTMLInputElement> = {}
  ) => (
    <div>
      <label htmlFor={id} className="font-mono text-[10px] uppercase tracking-wider text-nua-muted">
        {label}
      </label>
      <input
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        /*
          The border token and the ground it needs stay in one string.
          borderControl only clears 3:1 on `surface`, so splitting them across
          a ternary would let a later edit move the field onto `bg` and break
          the contrast silently.
        */
        className={[
          "mt-1 w-full rounded-lg border px-3 py-2 text-[13px] text-nua-ink placeholder:text-nua-muted",
          error
            ? "border-nua-error bg-nua-surface"
            : "border-nua-borderControl bg-nua-surface",
        ].join(" ")}
        {...props}
      />
      {error ? (
        <p id={`${id}-error`} className="mt-1 text-[12px] text-nua-error">
          {error}
        </p>
      ) : null}
    </div>
  );

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={title}
      description={`${planLabel} · ${venues} ${venues === 1 ? "venue" : "venues"}`}
    >
      <form onSubmit={submit} noValidate className="space-y-3.5">
        {field("demo-name", "Your name *", name, setName, errors.name, {
          autoComplete: "name",
          placeholder: "Sam B.",
        })}
        {field("demo-email", "Email *", email, setEmail, errors.email, {
          type: "email",
          autoComplete: "email",
          placeholder: "you@venue.com",
        })}
        <div>
          <label
            htmlFor="demo-note"
            className="font-mono text-[10px] uppercase tracking-wider text-nua-muted"
          >
            Anything we should know
          </label>
          <textarea
            id="demo-note"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={4}
            placeholder="What you run today, and what is not working."
            className="mt-1 w-full rounded-lg border border-nua-borderControl bg-nua-surface px-3 py-2 text-[13px] text-nua-ink placeholder:text-nua-muted"
          />
        </div>

        <button
          type="submit"
          className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-nua-burgundy px-5 py-2.5 text-[13px] font-semibold text-white transition-opacity hover:opacity-90"
        >
          <Send className="h-3.5 w-3.5" aria-hidden="true" />
          {isDemo ? "Send demo request" : "Request trial access"}
        </button>

        <p className="text-[11px] leading-relaxed text-nua-muted">
          This preview has no backend, so submitting opens a prefilled email to{" "}
          {BRAND.supportEmail} rather than posting silently. Nothing is sent until you send it.
        </p>
      </form>
    </Drawer>
  );
}
