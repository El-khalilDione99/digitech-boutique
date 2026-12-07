"use client";

import { startTransition, type FormEvent } from "react";

/**
 * Par défaut, React vide le formulaire après chaque envoi, même en cas d'erreur :
 * on perdrait tout ce qui a été tapé. Ce gestionnaire envoie le formulaire sans
 * le vider ; la redirection en cas de succès quitte la page de toute façon.
 */
export function keepValuesOnSubmit(formAction: (data: FormData) => void) {
  return (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    startTransition(() => formAction(data));
  };
}
