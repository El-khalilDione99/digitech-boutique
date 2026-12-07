import type { Metadata } from "next";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/auth";
import { getSettings } from "@/lib/data/shop";
import { displayPhone } from "@/lib/phone";
import { logout } from "../../actions";
import { SettingsForm } from "./settings-form";

export const metadata: Metadata = { title: "Réglages" };

export default function SettingsPage() {
  return (
    <>
      <h1 className="font-display text-2xl font-bold">Réglages</h1>
      <Suspense fallback={<div className="h-64 animate-pulse rounded-xl bg-surface" aria-busy="true" />}>
        <Settings />
      </Suspense>
      <form action={logout}>
        <button type="submit" className="btn-ghost w-full">
          Se déconnecter
        </button>
      </form>
    </>
  );
}

async function Settings() {
  await requireAdmin();
  const s = await getSettings();
  return (
    <SettingsForm
      initial={{
        shopPhone: s.shopPhone ? displayPhone(s.shopPhone) : "",
        deliveryFeeDakar: s.deliveryFeeDakar,
        deliveryFeeRegions: s.deliveryFeeRegions,
      }}
    />
  );
}
