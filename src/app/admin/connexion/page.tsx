import type { Metadata } from "next";
import { LoginForm } from "./login-form";

export const metadata: Metadata = {
  title: "Connexion administrateur",
  robots: { index: false, follow: false },
};

export default function LoginPage() {
  return (
    <main className="flex flex-1 items-center justify-center bg-page px-4 py-12">
      <div className="card w-full max-w-sm p-6">
        <p className="font-display text-lg font-bold text-brand">DigiT&apos;ech Business</p>
        <h1 className="mb-5 text-sm text-muted">Espace administrateur</h1>
        <LoginForm />
      </div>
    </main>
  );
}
