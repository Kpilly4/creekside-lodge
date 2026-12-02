"use client";

import { Check } from "lucide-react";
import { useState, type SubmitEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

const topics = ["I’d like to book a stay", "I have a reservation", "Something else"];
const field = "rounded-(--control-radius) bg-card text-base shadow-none md:text-base";
const formName = "contact";
const formEndpoint = "/__forms.html";

export function ContactForm() {
  const [topic, setTopic] = useState(topics[0]);
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const sending = status === "sending";

  async function submitContact(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending) return;

    const form = event.currentTarget;
    const body = new URLSearchParams();
    for (const [name, value] of new FormData(form)) {
      if (typeof value === "string") body.append(name, value);
    }

    setStatus("sending");
    try {
      const response = await fetch(formEndpoint, { method: "POST", body });
      if (!response.ok) {
        setStatus("error");
        return;
      }
      form.reset();
      setTopic(topics[0]);
      setStatus("sent");
    } catch {
      setStatus("error");
    }
  }

  return (
    <form name={formName} action={formEndpoint} method="post" onSubmit={submitContact} className="grid gap-5 sm:grid-cols-2">
      <input type="hidden" name="form-name" value={formName} />
      <div className="grid content-start gap-2">
        <label htmlFor="contact-name" className="text-sm font-medium">Your name</label>
        <Input id="contact-name" name="name" autoComplete="name" required readOnly={sending} maxLength={120} className={`${field} h-12`} />
      </div>
      <div className="grid content-start gap-2">
        <label htmlFor="contact-email" className="text-sm font-medium">Your email</label>
        <Input id="contact-email" name="email" type="email" autoComplete="email" required readOnly={sending} maxLength={254} className={`${field} h-12`} />
      </div>
      <div className="grid min-w-0 gap-2 sm:col-span-2">
        <label htmlFor="contact-topic" className="text-sm font-medium">What can we help with?</label>
        <Select name="topic" value={topic} onValueChange={setTopic} disabled={sending}>
          <SelectTrigger id="contact-topic" className={`${field} w-full data-[size=default]:h-12`}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent position="popper" className="rounded-sm shadow-none">
            {topics.map((topic) => <SelectItem key={topic} value={topic} className="min-h-10 text-base">{topic}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>
      <div className="grid gap-2 sm:col-span-2">
        <label htmlFor="contact-message" className="text-sm font-medium">Message</label>
        <Textarea id="contact-message" name="message" required readOnly={sending} rows={6} maxLength={1500} className={`${field} field-sizing-fixed resize-y`} />
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 sm:col-span-2">
        <Button type="submit" disabled={sending} className="classic-button h-12 w-fit rounded-(--control-radius) px-7 text-base">{sending ? "Sending…" : "Send message"}</Button>
        <p role="status" className={status === "sent" ? "flex items-center gap-2 text-base font-medium text-(--mallard-green)" : undefined}>{status === "sent" && <><Check aria-hidden="true" className="size-5 shrink-0" strokeWidth={1.5} />Thanks for reaching out. Your message was sent.</>}</p>
        {status === "error" && <p role="alert" className="text-base text-destructive">Your message couldn’t be sent. Please try again.</p>}
      </div>
    </form>
  );
}
