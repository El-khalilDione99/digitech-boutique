"use client";

import { useActionState } from "react";
import { login } from "../actions";

export function LoginForm() {
  const [state, action, pending] = useActionState(login, { errors: {} });
  return (
    <form action={action} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <label htmlFor="password" className="label">
          Mot de passe
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          className="field"
          aria-invalid={Boolean(state.errors.password)}
          aria-describedby={state.errors.password ? "password-error" : undefined}
          required
          autoFocus
        />
        {state.errors.password ? (
          <p id="password-error" role="alert" className="error-text">
            {state.errors.password}
          </p>
        ) : null}
      </div>
      <button type="submit" disabled={pending} className="btn-primary">
        {pending ? "Connexion…" : "Se connecter"}
      </button>
    </form>
  );
}
