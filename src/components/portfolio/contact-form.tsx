"use client";

import { Check, CircleAlert, LoaderCircle, Send } from "lucide-react";
import { useEffect, useRef } from "react";

import { Button } from "@/components/ui/button";
import { Field, Input, Textarea } from "@/components/ui/field";
import { useActionForm } from "@/hooks/use-action-form";
import { submitContactMessage } from "@/lib/actions/contact";

export function ContactForm() {
  // When the form became usable; lets the server tell a person from an instant bot submit
  const readyAt = useRef(0);
  const statusRef = useRef<HTMLDivElement>(null);

  const { state, pending, formAction, onSubmit, errors } = useActionForm(submitContactMessage, (fd) => {
    fd.set("started_at", String(readyAt.current));
  });

  useEffect(() => {
    readyAt.current = Date.now();
  }, []);

  useEffect(() => {
    if (state) statusRef.current?.focus();
  }, [state]);

  if (state?.ok) {
    return (
      <div
        ref={statusRef}
        tabIndex={-1}
        role="status"
        className="shadow-float flex min-h-[420px] flex-col items-start justify-center gap-4 rounded-tile border border-line-strong bg-raised/80 p-8 outline-none md:p-10"
      >
        <span className="metal inline-flex size-10 items-center justify-center rounded-full">
          <Check className="size-5" strokeWidth={1.75} aria-hidden="true" />
        </span>
        <h3 className="text-xl font-medium text-fg">Message received</h3>
        <p className="max-w-sm text-[15px] leading-7 text-fg-2">{state.message}</p>
      </div>
    );
  }

  return (
    <form
      action={formAction}
      onSubmit={onSubmit}
      noValidate
      className={
        "shadow-float relative flex flex-col gap-5 rounded-tile border border-line-strong bg-raised/80 p-6 backdrop-blur-md md:p-9 " +
        // Public form inputs: taller and rounder than the CMS fields they share a component with
        "[&_input]:h-12 [&_input]:rounded-[14px] [&_input]:bg-charcoal/80 [&_textarea]:rounded-[14px] [&_textarea]:bg-charcoal/80"
      }
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="contact-name" label="Name" error={errors.name}>
          <Input id="contact-name" name="name" autoComplete="name" required maxLength={120} error={errors.name} />
        </Field>
        <Field id="contact-email" label="Email" error={errors.email}>
          <Input
            id="contact-email"
            name="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            required
            maxLength={254}
            error={errors.email}
          />
        </Field>
      </div>
      <Field id="contact-subject" label="Subject" error={errors.subject}>
        <Input id="contact-subject" name="subject" required maxLength={200} error={errors.subject} />
      </Field>
      <Field id="contact-message" label="Message" error={errors.message}>
        <Textarea id="contact-message" name="message" rows={6} required minLength={10} maxLength={5000} error={errors.message} />
      </Field>

      {/* Spam trap: hidden from people and assistive tech, tempting to bots */}
      <div aria-hidden="true" className="absolute -left-[9999px] top-0 h-px w-px overflow-hidden">
        <label htmlFor="contact-company">Company</label>
        <input id="contact-company" name="company" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      {state?.ok === false && state.message && (
        <div
          ref={statusRef}
          tabIndex={-1}
          role="alert"
          className="flex items-start gap-3 rounded-control border border-danger/40 bg-danger/10 px-4 py-3 text-sm text-danger-text outline-none"
        >
          <CircleAlert className="mt-0.5 size-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
          <span>{state.message}</span>
        </div>
      )}

      <div className="flex flex-col-reverse items-start gap-4 pt-1 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-label text-fg-3">Saved privately. Only I can read it.</p>
        <Button type="submit" size="lg" shape="pill" disabled={pending} className="w-full sm:w-auto">
          {pending ? (
            <LoaderCircle className="animate-spin motion-reduce:animate-none" strokeWidth={1.75} aria-hidden="true" />
          ) : (
            <Send strokeWidth={1.75} aria-hidden="true" />
          )}
          {pending ? "Sending" : "Send message"}
        </Button>
      </div>
    </form>
  );
}
