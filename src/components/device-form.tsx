"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Field } from "@/components/field";
import { ValuationResults } from "@/components/valuation-results";
import { btnPrimary, btnSecondary, card, describedBy, inputClass } from "@/components/ui";
import { quoteBuyers, type BuyerQuote } from "@/lib/buyers";
import { addDevice } from "@/lib/devices";
import { formatRange } from "@/lib/format";
import { identifyFromPhoto } from "@/lib/identify";
import { DEVICE_CONDITIONS, DEVICE_TYPES } from "@/lib/types";
import { estimateValue, KNOWN_BRANDS, type ValuationEstimate } from "@/lib/valuation";

const MAX_PHOTO_BYTES = 8 * 1024 * 1024;

type FormState = {
  deviceType: string;
  brand: string;
  model: string;
  serial: string;
  condition: string;
  quantity: string;
  notes: string;
};

type FieldErrors = Partial<Record<keyof FormState | "photo", string>>;

type ResultState = {
  estimate: ValuationEstimate;
  quotes: BuyerQuote[];
};

type SavedState = {
  label: string;
  quantity: number;
  low: number;
  high: number;
};

const EMPTY: FormState = {
  deviceType: "",
  brand: "",
  model: "",
  serial: "",
  condition: "",
  quantity: "1",
  notes: "",
};

const VALUATION_FIELDS: (keyof FormState)[] = [
  "deviceType",
  "brand",
  "model",
  "condition",
  "quantity",
];

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function DeviceForm() {
  const [form, setForm] = useState<FormState>(EMPTY);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [identifying, setIdentifying] = useState(false);
  const [identifyNote, setIdentifyNote] = useState<string | null>(null);
  const [estimating, setEstimating] = useState(false);
  const [estimateError, setEstimateError] = useState<string | null>(null);
  const [result, setResult] = useState<ResultState | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saved, setSaved] = useState<SavedState | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const photoUrlRef = useRef<string | null>(null);
  const requestRef = useRef(0);
  const identifyRef = useRef(0);

  useEffect(() => {
    return () => {
      if (photoUrlRef.current) URL.revokeObjectURL(photoUrlRef.current);
    };
  }, []);

  function replacePhoto(file: File | null) {
    identifyRef.current += 1;
    setIdentifying(false);
    if (photoUrlRef.current) URL.revokeObjectURL(photoUrlRef.current);
    const next = file ? URL.createObjectURL(file) : null;
    photoUrlRef.current = next;
    setPhotoUrl(next);
    setPhotoFile(file);
    setIdentifyNote(null);
  }

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
    if (VALUATION_FIELDS.includes(key)) {
      setResult(null);
      setSaveError(null);
    }
  }

  function onPhotoChange(file: File | undefined) {
    setErrors((current) => ({ ...current, photo: undefined }));
    if (!file) {
      replacePhoto(null);
      return;
    }
    const looksLikeImage =
      file.type.startsWith("image/") ||
      /\.(png|jpe?g|gif|webp|heic|bmp)$/i.test(file.name);
    if (!looksLikeImage) {
      setErrors((current) => ({
        ...current,
        photo: "Choose an image file.",
      }));
      return;
    }
    if (file.size > MAX_PHOTO_BYTES) {
      setErrors((current) => ({
        ...current,
        photo: "Choose a photo smaller than 8 MB.",
      }));
      return;
    }
    replacePhoto(file);
  }

  async function onIdentify() {
    if (!photoFile) return;
    const id = ++identifyRef.current;
    setIdentifying(true);
    setIdentifyNote(null);
    await wait(450);
    if (identifyRef.current !== id) return;
    const suggestion = identifyFromPhoto(photoFile.name);
    setForm((current) => ({
      ...current,
      deviceType: current.deviceType || suggestion.deviceType,
      brand: current.brand || suggestion.brand,
      model: current.model || suggestion.model,
      condition: current.condition || suggestion.condition || "",
    }));
    setResult(null);
    setIdentifyNote(suggestion.message);
    setIdentifying(false);
  }

  function validate(): { errors: FieldErrors; quantity: number } | null {
    const next: FieldErrors = {};
    if (!(DEVICE_TYPES as readonly string[]).includes(form.deviceType)) {
      next.deviceType = "Choose a device type.";
    }
    if (!DEVICE_CONDITIONS.some((item) => item.value === form.condition)) {
      next.condition = "Choose a condition.";
    }
    if (!/^\d+$/.test(form.quantity.trim())) {
      next.quantity = "Enter a whole number of at least 1.";
    } else if (Number(form.quantity) < 1) {
      next.quantity = "Enter a whole number of at least 1.";
    } else if (Number(form.quantity) > 5000) {
      next.quantity = "Enter a quantity of 5,000 or less.";
    }
    if (form.brand.trim().length > 80) next.brand = "Keep the brand under 80 characters.";
    if (form.model.trim().length > 80) next.model = "Keep the model under 80 characters.";
    if (form.serial.trim().length > 80) {
      next.serial = "Keep the serial number under 80 characters.";
    }
    if (form.notes.trim().length > 500) next.notes = "Keep notes under 500 characters.";
    setErrors(next);
    if (Object.keys(next).length > 0) {
      const order = ["deviceType", "condition", "quantity", "brand", "model", "serial", "notes"];
      const first = order.find((key) => next[key as keyof FieldErrors]);
      if (first === "deviceType") document.getElementById("device_type")?.focus();
      else if (first) document.getElementById(first)?.focus();
      return null;
    }
    return { errors: next, quantity: Number(form.quantity) };
  }

  async function onEstimate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setEstimateError(null);
    const parsed = validate();
    if (!parsed) return;

    const id = ++requestRef.current;
    setEstimating(true);
    const input = {
      deviceType: form.deviceType,
      brand: form.brand.trim(),
      model: form.model.trim(),
      condition: form.condition,
      quantity: parsed.quantity,
    };
    try {
      const estimate = await estimateValue(input);
      const quotes = await quoteBuyers(input, estimate);
      if (requestRef.current !== id) return;
      setResult({ estimate, quotes });
      setSaveError(null);
    } catch (caught) {
      if (requestRef.current !== id) return;
      setEstimateError(
        caught instanceof Error ? caught.message : "Could not estimate this device.",
      );
    } finally {
      if (requestRef.current === id) setEstimating(false);
    }
  }

  async function onSave() {
    if (!result) return;
    const quantity = Number(form.quantity);
    setSaving(true);
    setSaveError(null);
    try {
      await addDevice({
        device_type: form.deviceType,
        condition: form.condition,
        quantity,
        estimated_value: result.estimate.midpoint,
        notes: form.notes,
        brand: form.brand,
        model: form.model,
        serial_number: form.serial,
        value_low: result.estimate.low,
        value_high: result.estimate.high,
      });
      const name = [form.brand.trim(), form.model.trim()].filter(Boolean).join(" ");
      setSaved({
        label: name ? `${form.deviceType} · ${name}` : form.deviceType,
        quantity,
        low: result.estimate.low,
        high: result.estimate.high,
      });
    } catch (caught) {
      setSaveError(
        caught instanceof Error ? caught.message : "Could not save this device.",
      );
    } finally {
      setSaving(false);
    }
  }

  function reset() {
    requestRef.current += 1;
    identifyRef.current += 1;
    setForm(EMPTY);
    setErrors({});
    setResult(null);
    setSaved(null);
    setEstimateError(null);
    setSaveError(null);
    setIdentifyNote(null);
    setIdentifying(false);
    setEstimating(false);
    replacePhoto(null);
    if (fileRef.current) fileRef.current.value = "";
  }

  if (saved) {
    return <SaveSuccess saved={saved} onAnother={reset} />;
  }

  return (
    <div>
      <form onSubmit={onEstimate} className="mt-8 space-y-6" noValidate>
        <section aria-labelledby="photo-heading" className={`${card} p-5 sm:p-6`}>
          <h2 id="photo-heading" className="text-base font-semibold text-ink">
            Device photo
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-muted">
            Optional. The preview stays in this browser and is never uploaded.
          </p>
          <Field
            id="photo"
            label="Photo"
            hint="PNG, JPG, or WebP up to 8 MB."
            error={errors.photo}
          >
            <input
              ref={fileRef}
              id="photo"
              name="photo"
              type="file"
              accept="image/*"
              onChange={(event) => onPhotoChange(event.target.files?.[0])}
              aria-invalid={errors.photo ? true : undefined}
              aria-describedby={describedBy("photo", true, Boolean(errors.photo))}
              className={`${inputClass(Boolean(errors.photo))} file:mr-3 file:rounded-md file:border-0 file:bg-forest file:px-3 file:py-1.5 file:text-sm file:font-semibold file:text-white hover:file:bg-moss`}
            />
          </Field>
          {photoUrl ? (
            <div className="mt-4">
              {/* The preview is a local object URL, so the image optimizer cannot fetch it. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photoUrl}
                alt={photoFile ? `Preview of ${photoFile.name}` : "Device photo preview"}
                className="max-h-56 w-full rounded-xl border border-line bg-paper object-contain"
              />
              <div className="mt-3 flex flex-wrap gap-3">
                <button
                  type="button"
                  className={btnSecondary}
                  onClick={onIdentify}
                  disabled={identifying}
                >
                  {identifying ? "Checking the file name…" : "Suggest details from photo"}
                </button>
                <button
                  type="button"
                  className={btnSecondary}
                  onClick={() => {
                    replacePhoto(null);
                    if (fileRef.current) fileRef.current.value = "";
                  }}
                >
                  Remove photo
                </button>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-muted">
                Demo identification. Recharge does not upload the photo or run a
                vision model. Suggestions come from the file name, or a sample
                device when the name is unclear. Empty fields are filled in;
                anything you already typed stays put.
              </p>
            </div>
          ) : null}
          {identifyNote ? (
            <p
              role="status"
              className="mt-3 rounded-lg border border-forest/15 bg-forest-soft px-3 py-2 text-sm text-ink"
            >
              {identifyNote}
            </p>
          ) : null}
        </section>

        <section aria-labelledby="details-heading" className={`${card} p-5 sm:p-6`}>
          <h2 id="details-heading" className="text-base font-semibold text-ink">
            Device details
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-muted">
            Type and condition are required. Brand, model, and serial sharpen the
            demo range.
          </p>
          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <Field
              id="device_type"
              label="Device type"
              required
              error={errors.deviceType}
            >
              <select
                id="device_type"
                name="device_type"
                required
                value={form.deviceType}
                onChange={(event) => update("deviceType", event.target.value)}
                aria-invalid={errors.deviceType ? true : undefined}
                aria-describedby={describedBy("device_type", false, Boolean(errors.deviceType))}
                className={inputClass(Boolean(errors.deviceType))}
              >
                <option value="">Select a type</option>
                {DEVICE_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </Field>
            <Field
              id="condition"
              label="Condition"
              required
              hint="Working, damaged, or for parts changes the estimate."
              error={errors.condition}
            >
              <select
                id="condition"
                name="condition"
                required
                value={form.condition}
                onChange={(event) => update("condition", event.target.value)}
                aria-invalid={errors.condition ? true : undefined}
                aria-describedby={describedBy("condition", true, Boolean(errors.condition))}
                className={inputClass(Boolean(errors.condition))}
              >
                <option value="">Select a condition</option>
                {DEVICE_CONDITIONS.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
            </Field>
            <Field
              id="brand"
              label="Brand"
              hint="Optional. A known brand adjusts the demo price."
              error={errors.brand}
            >
              <input
                id="brand"
                name="brand"
                list="known-brands"
                value={form.brand}
                onChange={(event) => update("brand", event.target.value)}
                autoComplete="off"
                aria-invalid={errors.brand ? true : undefined}
                aria-describedby={describedBy("brand", true, Boolean(errors.brand))}
                className={inputClass(Boolean(errors.brand))}
                placeholder="Dell"
              />
              <datalist id="known-brands">
                {KNOWN_BRANDS.map((brand) => (
                  <option key={brand} value={brand} />
                ))}
              </datalist>
            </Field>
            <Field
              id="model"
              label="Model"
              hint="Optional. Names like Chromebook or MacBook change the range."
              error={errors.model}
            >
              <input
                id="model"
                name="model"
                value={form.model}
                onChange={(event) => update("model", event.target.value)}
                autoComplete="off"
                aria-invalid={errors.model ? true : undefined}
                aria-describedby={describedBy("model", true, Boolean(errors.model))}
                className={inputClass(Boolean(errors.model))}
                placeholder="Chromebook 3100"
              />
            </Field>
            <Field
              id="serial"
              label="Serial number"
              hint="Optional. Kept with the log entry. It is not sent to a buyer."
              error={errors.serial}
            >
              <input
                id="serial"
                name="serial"
                value={form.serial}
                onChange={(event) => update("serial", event.target.value)}
                autoComplete="off"
                spellCheck={false}
                aria-invalid={errors.serial ? true : undefined}
                aria-describedby={describedBy("serial", true, Boolean(errors.serial))}
                className={inputClass(Boolean(errors.serial))}
              />
            </Field>
            <Field
              id="quantity"
              label="Quantity"
              required
              hint="How many in this batch. The range covers all of them."
              error={errors.quantity}
            >
              <input
                id="quantity"
                name="quantity"
                type="number"
                inputMode="numeric"
                min={1}
                step={1}
                required
                value={form.quantity}
                onChange={(event) => update("quantity", event.target.value)}
                aria-invalid={errors.quantity ? true : undefined}
                aria-describedby={describedBy("quantity", true, Boolean(errors.quantity))}
                className={inputClass(Boolean(errors.quantity))}
              />
            </Field>
          </div>
          <div className="mt-5">
            <Field id="notes" label="Notes" hint="Optional. Cracked lid, missing cable, cart 4." error={errors.notes}>
              <textarea
                id="notes"
                name="notes"
                rows={3}
                value={form.notes}
                onChange={(event) => update("notes", event.target.value)}
                aria-invalid={errors.notes ? true : undefined}
                aria-describedby={describedBy("notes", true, Boolean(errors.notes))}
                className={inputClass(Boolean(errors.notes))}
                placeholder="Missing cable, cracked screen, still boots…"
              />
            </Field>
          </div>
        </section>

        {estimateError ? (
          <p
            role="alert"
            className="rounded-lg border border-danger/20 bg-danger-bg px-3 py-2 text-sm text-danger"
          >
            {estimateError}
          </p>
        ) : null}

        <button type="submit" className={btnPrimary} disabled={estimating}>
          {estimating ? "Estimating…" : "Get an estimate"}
        </button>
      </form>

      {result ? (
        <div>
          <ValuationResults
            estimate={result.estimate}
            quotes={result.quotes}
            saving={saving}
            saveError={saveError}
            onSave={onSave}
            onDiscard={() => {
              setResult(null);
              setSaveError(null);
            }}
          />
        </div>
      ) : null}
    </div>
  );
}

function SaveSuccess({
  saved,
  onAnother,
}: {
  saved: SavedState;
  onAnother: () => void;
}) {
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  return (
    <section className={`${card} mt-8 p-6 sm:p-8`} aria-labelledby="saved-heading">
      <p className="text-sm font-semibold tracking-[0.14em] text-moss uppercase">
        Saved
      </p>
      <h2
        id="saved-heading"
        ref={headingRef}
        tabIndex={-1}
        className="mt-2 scroll-mt-28 font-display text-3xl font-semibold tracking-tight text-ink outline-none"
      >
        Added to your log
      </h2>
      <p className="mt-3 text-lg text-ink">
        {saved.quantity} × {saved.label}
      </p>
      <p className="mt-2 text-muted">
        Resale range {formatRange(saved.low, saved.high)}. The dashboard totals
        the midpoint.
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link href="/dashboard" className={btnPrimary}>
          View the dashboard
        </Link>
        <button type="button" className={btnSecondary} onClick={onAnother}>
          Log another
        </button>
      </div>
    </section>
  );
}
