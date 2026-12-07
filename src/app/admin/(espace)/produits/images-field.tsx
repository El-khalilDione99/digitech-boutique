"use client";

import { useEffect, useRef, useState } from "react";
import { ProductImage } from "@/components/product-image";

const MAX_PHOTOS = 8;
const MAX_SIDE = 1600;

/**
 * Réduit une photo de téléphone (souvent 3 à 8 Mo) à ~200-400 Ko avant l'envoi :
 * plus rapide sur la 4G et toujours sous la limite d'envoi du serveur.
 */
async function compress(file: File): Promise<File> {
  if (!file.type.startsWith("image/") || file.type === "image/gif") return file;
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", 0.82));
    if (!blob || blob.size >= file.size) return file;
    return new File([blob], file.name.replace(/\.\w+$/, "") + ".jpg", { type: "image/jpeg" });
  } catch {
    return file;
  }
}

export function ImagesField({ initial, error }: { initial: string[]; error?: string }) {
  const [kept, setKept] = useState(initial);
  const [pending, setPending] = useState<{ name: string; url: string }[]>([]);
  const [busy, setBusy] = useState(false);
  const [link, setLink] = useState("");
  const fileInput = useRef<HTMLInputElement>(null);

  useEffect(() => () => pending.forEach((p) => URL.revokeObjectURL(p.url)), [pending]);

  async function onFiles(list: FileList | null) {
    const input = fileInput.current;
    if (!list || !input) return;
    setBusy(true);
    const room = MAX_PHOTOS - kept.length;
    const files = await Promise.all(Array.from(list).slice(0, room).map(compress));
    const dt = new DataTransfer();
    files.forEach((f) => dt.items.add(f));
    input.files = dt.files;
    setPending(files.map((f) => ({ name: f.name, url: URL.createObjectURL(f) })));
    setBusy(false);
  }

  function addLink() {
    const url = link.trim();
    if (!/^https?:\/\//.test(url) || kept.includes(url) || kept.length >= MAX_PHOTOS) return;
    setKept([...kept, url]);
    setLink("");
  }

  const move = (i: number) => setKept([kept[i], ...kept.filter((_, j) => j !== i)]);

  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="mb-1 font-semibold">Photos</legend>
      <p className="-mt-2 text-xs text-muted">La première photo s&apos;affiche dans le catalogue et sur WhatsApp.</p>

      {kept.length > 0 ? (
        <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4">
          {kept.map((url, i) => (
            <li key={url} className="flex flex-col gap-1">
              <input type="hidden" name="images" value={url} />
              <ProductImage src={url} alt={`Photo ${i + 1}`} className={`aspect-square w-full rounded-lg ${i === 0 ? "ring-2 ring-brand" : ""}`} />
              <div className="flex gap-1">
                {i > 0 ? (
                  <button type="button" onClick={() => move(i)} className="flex-1 rounded-md border border-field py-1.5 text-[11px] font-semibold">
                    1ʳᵉ
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={() => setKept(kept.filter((u) => u !== url))}
                  className="flex-1 rounded-md border border-[#f0c9c4] py-1.5 text-[11px] font-semibold text-danger"
                >
                  Retirer
                </button>
              </div>
            </li>
          ))}
        </ul>
      ) : null}

      {pending.length > 0 ? (
        <div className="flex flex-col gap-1">
          <p className="text-xs font-semibold text-brand">Nouvelles photos (envoyées à l&apos;enregistrement) :</p>
          <ul className="grid grid-cols-4 gap-2">
            {pending.map((p) => (
              <li key={p.url}>
                <ProductImage src={p.url} alt={p.name} className="aspect-square w-full rounded-lg" />
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <label className="btn-outline cursor-pointer">
        {busy ? "Préparation des photos…" : "+ Ajouter des photos"}
        <input
          ref={fileInput}
          type="file"
          name="newImages"
          accept="image/*"
          multiple
          className="sr-only"
          onChange={(e) => onFiles(e.target.files)}
          disabled={kept.length >= MAX_PHOTOS}
        />
      </label>

      <div className="flex gap-2">
        <label htmlFor="image-link" className="sr-only">
          Lien d&apos;une photo
        </label>
        <input
          id="image-link"
          type="url"
          value={link}
          onChange={(e) => setLink(e.target.value)}
          placeholder="Ou collez le lien d'une photo (https://…)"
          className="field"
        />
        <button type="button" onClick={addLink} className="btn-ghost text-sm">
          Ajouter
        </button>
      </div>
      {error ? <p className="error-text">{error}</p> : null}
    </fieldset>
  );
}
