"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";

type Props = {
  children: React.ReactNode;
  className?: string;
  pendingLabel?: string;
  /** Demande une confirmation par un second clic (pour les suppressions). */
  confirmLabel?: string;
};

export function SubmitButton({ children, className = "btn-primary", pendingLabel, confirmLabel }: Props) {
  const { pending } = useFormStatus();
  const [armed, setArmed] = useState(false);

  if (confirmLabel && !armed) {
    return (
      <button type="button" className={className} onClick={() => setArmed(true)}>
        {children}
      </button>
    );
  }
  return (
    <span className="inline-flex gap-2">
      {confirmLabel ? (
        <button type="button" className="btn-ghost" onClick={() => setArmed(false)} disabled={pending}>
          Garder
        </button>
      ) : null}
      <button type="submit" className={confirmLabel ? "btn bg-danger text-white" : className} disabled={pending}>
        {pending ? (pendingLabel ?? "…") : (confirmLabel ?? children)}
      </button>
    </span>
  );
}
