"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { Field } from "@/components/field";
import { ValuationResults } from "@/components/valuation-results";
import { btnPrimary, btnSecondary, card, describedBy, focusRing, inputClass } from "@/components/ui";
import { quoteBuyers, type BuyerQuote } from "@/lib/buyers";
import { preparePhoto } from "@/lib/compress-image";
import { addDevice } from "@/lib/devices";
import { formatPounds, formatRange } from "@/lib/format";
import { identifyPreparedPhoto } from "@/lib/identify-client";
import { SAMPLE_ESTIMATE_LABEL, identifyFromPhoto, type PhotoIdentification } from "@/lib/identify";
import { weightLbs } from "@/lib/impact";
import { addOffer } from "@/lib/offers";
import { claimStagedPhoto, parkStagedPhoto } from "@/lib/photo-handoff";
import { DEVICE_CONDITIONS, DEVICE_TYPES } from "@/lib/types";
import { estimateValue, mockEstimate, KNOWN_BRANDS, type ValuationEstimate, type ValuationInput } from "@/lib/valuation";

const MAX_PHOTO_BYTES = 8 * 1024 * 1024;

type FormState = {
  deviceType: string;
  brand: string;
  model: string;
  serial: string;
  year: string;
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
  pounds: number;
};

const EMPTY: FormState = {
  deviceType: "",
  brand: "",
  model: "",
  serial: "",
  year: "",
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

function looksLikeImage(file: File) {
  return file.type.startsWith("image/") || /\.(png|jpe?g|gif|webp|heic|bmp)$/i.test(file.name);
}

export function DeviceForm() {
  const [form, setForm] = useState<FormState>(EMPTY);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [scanning, setScanning] = useState(false);
  const [identification, setIdentification] = useState<PhotoIdentification | null>(null);
  const [estimating, setEstimating] = useState(false);
  const [estimateError, setEstimateError] = useState<string | null>(null);
  const [estimateStale, setEstimateStale] = useState(false);
  const [result, setResult] = useState<ResultState | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saved, setSaved] = useState<SavedState | null>(null);
  const [selectedBuyerId, setSelectedBuyerId] = useState<string | null>(null);
  const [requesting, setRequesting] = useState(false);
  const [requestError, setRequestError] = useState<string | null>(null);
  const [requestedName, setRequestedName] = useState<string | null>(null);
  const noteRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const libraryRef = useRef<HTMLInputElement>(null);
  const photoUrlRef = useRef<string | null>(null);
  const scanRef = useRef(0);
  const loggedRef = useRef<{ id: string; key: string } | null>(null);
  const requestLock = useRef(false);
  const formRef = useRef(form);

  useEffect(() => {
    formRef.current = form;
  }, [form]);

  useEffect(() => {
    return () => {
      if (photoUrlRef.current) URL.revokeObjectURL(photoUrlRef.current);
    };
  }, []);

  function showPhoto(file: File | null) {
    if (photoUrlRef.current) URL.revokeObjectURL(photoUrlRef.current);
    const next = file ? URL.createObjectURL(file) : null;
    photoUrlRef.current = next;
    setPhotoUrl(next);
    setPhotoFile(file);
  }

  function clearPhoto() {
    scanRef.current += 1;
    setScanning(false);
    showPhoto(null);
    setIdentification(null);
    if (fileRef.current) fileRef.current.value = "";
    if (libraryRef.current) libraryRef.current.value = "";
  }

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
    if (VALUATION_FIELDS.includes(key)) {
      setEstimateStale(true);
      setSaveError(null);
      setRequestError(null);
    }
  }

  function onPhotoChange(file: File | undefined) {
    setErrors((current) => ({ ...current, photo: undefined }));
    if (!file) {
      clearPhoto();
      return;
    }
    if (!looksLikeImage(file)) {
      setErrors((current) => ({ ...current, photo: "Choose an image file." }));
      return;
    }
    if (file.size > MAX_PHOTO_BYTES) {
      setErrors((current) => ({
        ...current,
        photo: "Choose a photo smaller than 8 MB.",
      }));
      return;
    }
    void scanFile(file, () => false);
  }

  const onShopQuotes = useCallback((quotes: BuyerQuote[]) => {
    setResult((current) => (current ? { ...current, quotes } : current));
    setSelectedBuyerId((current) =>
      quotes.some((quote) => quote.buyer.id === current) ? current : null,
    );
  }, []);

  const publishEstimate = useCallback(async (input: ValuationInput, scanId: number | null) => {
    const estimate = await estimateValue(input);
    const quotes = await quoteBuyers(input, estimate);
    if (scanId != null && scanRef.current !== scanId) return;
    setResult({ estimate, quotes });
    setEstimateStale(false);
    setSelectedBuyerId((current) =>
      quotes.some((quote) => quote.buyer.id === current) ? current : null,
    );
    setRequestedName(null);
    requestLock.current = false;
    setSaveError(null);
    setRequestError(null);
  }, []);

  function applySuggestion(suggestion: PhotoIdentification, quantity: string) {
    const condition = suggestion.condition ?? "unknown";
    const next: FormState = {
      ...formRef.current,
      deviceType: suggestion.deviceType,
      brand: suggestion.brand,
      model: suggestion.model,
      condition,
      year: suggestion.estimatedYear ? String(suggestion.estimatedYear) : formRef.current.year,
    };
    setForm(next);
    setErrors({});
    setIdentification(suggestion);
    return {
      deviceType: next.deviceType,
      brand: next.brand.trim(),
      model: next.model.trim(),
      condition,
      quantity: Math.max(1, Number(quantity) || 1),
    } satisfies ValuationInput;
  }

  async function scanFile(file: File, cancelled: () => boolean) {
    const id = ++scanRef.current;
    setScanning(true);
    setIdentification(null);
    setEstimateError(null);
    showPhoto(file);
    const started = performance.now();
    let suggestion: PhotoIdentification;
    try {
      const prepared = await preparePhoto(file);
      if (scanRef.current !== id || cancelled()) return;
      suggestion = await identifyPreparedPhoto(prepared, file.name || "device.jpg");
    } catch (caught) {
      suggestion = identifyFromPhoto(file.name || "device.jpg");
      const reason = caught instanceof Error ? caught.message : "Could not prepare that photo.";
      suggestion = { ...suggestion, message: `${reason} ${suggestion.message}` };
    }
    if (scanRef.current !== id || cancelled()) return;
    const elapsed = performance.now() - started;
    if (elapsed < 700) await wait(700 - elapsed);
    if (scanRef.current !== id || cancelled()) return;
    const input = applySuggestion(suggestion, formRef.current.quantity);
    try {
      await publishEstimate(input, id);
    } catch (caught) {
      if (scanRef.current !== id) return;
      setEstimateError(
        caught instanceof Error ? caught.message : "Could not estimate this device.",
      );
    } finally {
      if (scanRef.current === id) setScanning(false);
    }
  }

  useEffect(() => {
    const staged = claimStagedPhoto();
    if (!staged) return;
    let cancelled = false;
    let finished = false;
    void scanFile(staged, () => cancelled).finally(() => {
      finished = true;
    });
    return () => {
      cancelled = true;
      if (!finished) parkStagedPhoto(staged);
    };
    // Claim the homepage photo once. A cancelled scan puts it back for the remount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const uncertain = identification?.uncertain === true;

  useEffect(() => {
    if (!uncertain) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    noteRef.current?.scrollIntoView({
      behavior: reduce ? "auto" : "smooth",
      block: "start",
    });
    noteRef.current?.focus();
  }, [uncertain, identification]);

  useEffect(() => {
    if (!uncertain || !result || !estimateStale || scanning || estimating) return;
    if (!(DEVICE_TYPES as readonly string[]).includes(form.deviceType)) return;
    if (!DEVICE_CONDITIONS.some((item) => item.value === form.condition)) return;
    const quantity = Number(form.quantity);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 5000) return;
    const timer = window.setTimeout(() => {
      void publishEstimate(
        {
          deviceType: form.deviceType,
          brand: form.brand.trim(),
          model: form.model.trim(),
          condition: form.condition,
          quantity,
        },
        null,
      ).catch((caught: unknown) => {
        setEstimateError(
          caught instanceof Error ? caught.message : "Could not estimate this device.",
        );
      });
    }, 280);
    return () => window.clearTimeout(timer);
  }, [
    uncertain,
    result,
    estimateStale,
    scanning,
    estimating,
    form.deviceType,
    form.brand,
    form.model,
    form.condition,
    form.quantity,
    publishEstimate,
  ]);

  function parsedYear(): number | null | false {
    const raw = form.year.trim();
    if (!raw) return null;
    if (!/^\d{4}$/.test(raw)) return false;
    const year = Number(raw);
    if (year < 1990 || year > 2035) return false;
    return year;
  }

  function validate(): { quantity: number } | null {
    const next: FieldErrors = {};
    if (!(DEVICE_TYPES as readonly string[]).includes(form.deviceType)) {
      next.deviceType = "Choose a device type.";
    }
    if (!DEVICE_CONDITIONS.some((item) => item.value === form.condition)) {
      next.condition = "Choose a condition.";
    }
    if (!/^\d+$/.test(form.quantity.trim()) || Number(form.quantity) < 1) {
      next.quantity = "Enter a whole number of at least 1.";
    } else if (Number(form.quantity) > 5000) {
      next.quantity = "Enter a quantity of 5,000 or less.";
    }
    if (parsedYear() === false) next.year = "Enter a year from 1990 to 2035, or leave it blank.";
    if (form.brand.trim().length > 80) next.brand = "Keep the brand under 80 characters.";
    if (form.model.trim().length > 80) next.model = "Keep the model under 80 characters.";
    if (form.serial.trim().length > 80) next.serial = "Keep the serial number under 80 characters.";
    if (form.notes.trim().length > 500) next.notes = "Keep notes under 500 characters.";
    setErrors(next);
    if (Object.keys(next).length > 0) {
      const order = ["deviceType", "condition", "quantity", "brand", "model", "year", "serial", "notes"] as const;
      const first = order.find((key) => next[key]);
      if (first === "deviceType") document.getElementById("device_type")?.focus();
      else if (first) document.getElementById(first)?.focus();
      return null;
    }
    return { quantity: Number(form.quantity) };
  }

  function valuationInput(quantity: number): ValuationInput {
    return {
      deviceType: form.deviceType,
      brand: form.brand.trim(),
      model: form.model.trim(),
      condition: form.condition,
      quantity,
    };
  }

  function logKey(midpoint: number) {
    return [
      form.deviceType,
      form.brand.trim(),
      form.model.trim(),
      form.condition,
      form.quantity.trim(),
      form.serial.trim(),
      form.year.trim(),
      form.notes.trim(),
      String(midpoint),
    ].join("|");
  }

  async function persistDevice(midpoint: number, low: number, high: number) {
    const key = logKey(midpoint);
    if (loggedRef.current?.key === key) return loggedRef.current.id;
    const year = parsedYear();
    const device = await addDevice({
      device_type: form.deviceType,
      condition: form.condition,
      quantity: Number(form.quantity),
      estimated_value: midpoint,
      notes: form.notes,
      brand: form.brand,
      model: form.model,
      serial_number: form.serial,
      estimated_year: year === false ? null : year,
      value_low: low,
      value_high: high,
    });
    loggedRef.current = { id: device.id, key };
    return device.id;
  }

  async function onEstimate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setEstimateError(null);
    const parsed = validate();
    if (!parsed) return;
    setEstimating(true);
    try {
      await publishEstimate(valuationInput(parsed.quantity), null);
    } catch (caught) {
      setEstimateError(
        caught instanceof Error ? caught.message : "Could not estimate this device.",
      );
    } finally {
      setEstimating(false);
    }
  }

  async function onSave() {
    if (!result || estimateStale) return;
    const parsed = validate();
    if (!parsed) return;
    setSaving(true);
    setSaveError(null);
    try {
      await persistDevice(result.estimate.midpoint, result.estimate.low, result.estimate.high);
      const name = [form.brand.trim(), form.model.trim()].filter(Boolean).join(" ");
      setSaved({
        label: name ? `${form.deviceType} · ${name}` : form.deviceType,
        quantity: parsed.quantity,
        low: result.estimate.low,
        high: result.estimate.high,
        pounds: weightLbs(form.deviceType, parsed.quantity),
      });
    } catch (caught) {
      setSaveError(caught instanceof Error ? caught.message : "Could not save this device.");
    } finally {
      setSaving(false);
    }
  }

  async function onRequestOffer() {
    if (requestLock.current || requestedName) return;
    if (!result || estimateStale || !selectedBuyerId) return;
    const quote = result.quotes.find((item) => item.buyer.id === selectedBuyerId);
    if (!quote) return;
    const parsed = validate();
    if (!parsed) return;
    requestLock.current = true;
    setRequestedName(quote.buyer.name);
    setRequesting(true);
    setRequestError(null);
    try {
      const deviceId = await persistDevice(
        result.estimate.midpoint,
        result.estimate.low,
        result.estimate.high,
      );
      await addOffer({
        device_id: deviceId,
        device_type: form.deviceType,
        brand: form.brand,
        model: form.model,
        condition: form.condition,
        quantity: parsed.quantity,
        buyer_id: quote.buyer.id,
        buyer_name: quote.buyer.name,
        payout: quote.payout,
        estimated_value: result.estimate.midpoint,
        notes: form.notes,
      });
    } catch (caught) {
      requestLock.current = false;
      setRequestedName(null);
      setRequestError(caught instanceof Error ? caught.message : "Could not request that offer.");
    } finally {
      setRequesting(false);
    }
  }

  function reset() {
    scanRef.current += 1;
    loggedRef.current = null;
    requestLock.current = false;
    setForm(EMPTY);
    setErrors({});
    setResult(null);
    setSaved(null);
    setEstimateError(null);
    setEstimateStale(false);
    setSaveError(null);
    setIdentification(null);
    setScanning(false);
    setEstimating(false);
    setSelectedBuyerId(null);
    setRequestError(null);
    setRequestedName(null);
    showPhoto(null);
    if (fileRef.current) fileRef.current.value = "";
    if (libraryRef.current) libraryRef.current.value = "";
  }

  if (saved) return <SaveSuccess saved={saved} onAnother={reset} />;

  const samplePreview = identification?.uncertain
    ? mockEstimate({
        deviceType: (DEVICE_TYPES as readonly string[]).includes(form.deviceType)
          ? form.deviceType
          : "Other",
        brand: form.brand.trim(),
        model: form.model.trim(),
        condition: DEVICE_CONDITIONS.some((item) => item.value === form.condition)
          ? form.condition
          : "unknown",
        quantity: Math.max(1, Number(form.quantity) || 1),
      })
    : null;
  const sampleBody =
    identification?.uncertain && identification.message.startsWith(SAMPLE_ESTIMATE_LABEL)
      ? identification.message.slice(SAMPLE_ESTIMATE_LABEL.length).replace(/^[\s.]+/, "")
      : identification?.message;

  const fileClass = "sr-only";

  return (
    <div>
      <form onSubmit={onEstimate} className="mt-8 space-y-6" noValidate>
        <section aria-labelledby="photo-heading" className={`${card} p-5 sm:p-6`}>
          <h2 id="photo-heading" className="font-display text-3xl font-semibold tracking-tight text-ink">
            Snap a photo
          </h2>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">
            The fastest first step. On a phone this opens the camera. The picture is
            compressed before anything is sent. If the photo cannot be read, you get a
            labeled sample estimate and can correct the type, brand, and condition.
          </p>
          {photoUrl ? (
            <div className="relative mt-5 aspect-[4/3] max-h-80 w-full overflow-hidden rounded-2xl border border-line bg-[#12382a]">
              {/* Local preview. The optimizer cannot fetch an object URL. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photoUrl}
                alt={photoFile ? `Preview of ${photoFile.name}` : "Device photo preview"}
                className="absolute inset-0 h-full w-full object-contain"
              />
              {scanning ? (
                <>
                  <div className="recharge-scan-line" aria-hidden="true" />
                  <p
                    role="status"
                    className="absolute inset-x-3 bottom-3 rounded-lg bg-paper/95 px-3 py-2 text-sm font-medium text-ink"
                  >
                    Reading the device…
                  </p>
                </>
              ) : null}
            </div>
          ) : (
            <label
              className={`mt-5 flex aspect-[4/3] max-h-80 w-full cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-forest/30 bg-forest-soft px-6 py-10 text-center focus-within:ring-2 focus-within:ring-forest focus-within:ring-offset-2 focus-within:ring-offset-paper ${focusRing}`}
            >
              <input
                ref={fileRef}
                id="photo"
                name="photo"
                type="file"
                accept="image/*"
                capture="environment"
                onChange={(event) => onPhotoChange(event.target.files?.[0])}
                aria-invalid={errors.photo ? true : undefined}
                aria-describedby={describedBy("photo", true, Boolean(errors.photo))}
                className={fileClass}
              />
              <span className="font-display text-3xl font-semibold tracking-tight text-ink">
                Snap a photo
              </span>
              <span className="mt-2 max-w-xs text-sm text-muted">
                Opens the camera. JPG, PNG, or WebP.
              </span>
            </label>
          )}
          <div className="mt-4 flex flex-wrap gap-3">
            <label className={btnSecondary}>
              <input
                ref={libraryRef}
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={(event) => onPhotoChange(event.target.files?.[0])}
              />
              Choose a saved photo
            </label>
            {photoUrl ? (
              <button type="button" className={btnSecondary} onClick={clearPhoto}>
                Remove photo
              </button>
            ) : null}
          </div>
          {errors.photo ? (
            <p id="photo-error" className="mt-3 text-sm font-medium text-danger">
              {errors.photo}
            </p>
          ) : (
            <p id="photo-hint" className="mt-3 text-sm text-muted">
              Kept under about 1 MB before upload.
            </p>
          )}
          {identification ? (
            <div
              ref={noteRef}
              tabIndex={-1}
              role="status"
              className={
                identification.uncertain
                  ? "mt-3 scroll-mt-28 rounded-xl border border-[#c6de62] bg-lime/60 px-4 py-3 text-sm leading-relaxed text-ink outline-none"
                  : "mt-3 scroll-mt-28 rounded-lg border border-forest/15 bg-forest-soft px-3 py-2 text-sm leading-relaxed text-ink outline-none"
              }
            >
              {identification.uncertain ? (
                <>
                  <p className="font-semibold">{SAMPLE_ESTIMATE_LABEL}</p>
                  {sampleBody ? <p className="mt-1">{sampleBody}</p> : null}
                  {samplePreview ? (
                    <p className="mt-3 font-display text-3xl font-semibold tracking-tight text-ink">
                      {formatRange(samplePreview.low, samplePreview.high)}
                    </p>
                  ) : null}
                </>
              ) : (
                identification.message
              )}
            </div>
          ) : null}
        </section>

        <section
          id="correct-details"
          aria-labelledby="details-heading"
          className={`${card} scroll-mt-28 p-5 sm:p-6 ${identification?.uncertain ? "ring-2 ring-lime" : ""}`}
        >
          <h2 id="details-heading" className="text-base font-semibold text-ink">
            Correct the details
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-muted">
            {identification?.uncertain
              ? "Choose the device type, brand, and condition. This sample range updates as you correct them. Model, year, and notes are optional."
              : "A photo fills these in. Change anything that looks wrong. Type and condition are required. The dollar range is still a demo estimate."}
          </p>
          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <Field
              id="device_type"
              label="Device type"
              required
              error={errors.deviceType}
              hint={
                identification?.uncertain && form.deviceType === "Other"
                  ? "Other is only a placeholder. It is not an identification."
                  : undefined
              }
            >
              <select
                id="device_type"
                name="device_type"
                required
                value={form.deviceType}
                onChange={(event) => update("deviceType", event.target.value)}
                aria-invalid={errors.deviceType ? true : undefined}
                aria-describedby={describedBy(
                  "device_type",
                  identification?.uncertain === true && form.deviceType === "Other",
                  Boolean(errors.deviceType),
                )}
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
              hint="Working devices count as reuse. Damaged and parts count as recycling."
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
            <Field id="brand" label="Brand" hint="Optional. A known brand adjusts the demo price." error={errors.brand}>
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
            <Field id="year" label="Estimated year" hint="Optional. From the photo, if a year was visible." error={errors.year}>
              <input
                id="year"
                name="year"
                inputMode="numeric"
                value={form.year}
                onChange={(event) => update("year", event.target.value)}
                aria-invalid={errors.year ? true : undefined}
                aria-describedby={describedBy("year", true, Boolean(errors.year))}
                className={inputClass(Boolean(errors.year))}
                placeholder="2019"
              />
            </Field>
            <Field
              id="serial"
              label="Serial number"
              hint="Optional. Kept with the log. It is not sent to a buyer."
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
              hint="How many in this batch. The range and the pounds cover all of them."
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
          <p role="alert" className="rounded-lg border border-danger/20 bg-danger-bg px-3 py-2 text-sm text-danger">
            {estimateError}
          </p>
        ) : null}

        <button type="submit" className={btnPrimary} disabled={estimating || scanning}>
          {estimating ? "Estimating…" : result ? "Update the estimate" : "Get an estimate"}
        </button>
      </form>

      {result ? (
        <ValuationResults
          estimate={result.estimate}
          quotes={result.quotes}
          deviceType={form.deviceType}
          quantity={Math.max(1, Number(form.quantity) || 1)}
          condition={form.condition}
          stale={estimateStale}
          saving={saving}
          saveError={saveError}
          onSave={() => void onSave()}
          onDiscard={() => {
            setResult(null);
            setSaveError(null);
            setRequestError(null);
            setEstimateStale(false);
          }}
          selectedBuyerId={selectedBuyerId}
          onSelectBuyer={setSelectedBuyerId}
          onShopQuotes={onShopQuotes}
          onRequestOffer={() => void onRequestOffer()}
          requesting={requesting}
          requestError={requestError}
          requestedBuyerName={requestedName}
          deferFocus={identification?.uncertain === true}
        />
      ) : null}
    </div>
  );
}

function SaveSuccess({ saved, onAnother }: { saved: SavedState; onAnother: () => void }) {
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  return (
    <section className={`${card} mt-8 p-6 sm:p-8`} aria-labelledby="saved-heading">
      <p className="text-sm font-semibold tracking-[0.14em] text-moss uppercase">Saved</p>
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
        Resale range {formatRange(saved.low, saved.high)}. This batch keeps about{" "}
        {formatPounds(saved.pounds)} out of the landfill, using a typical weight.
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link href="/dashboard" prefetch className={btnPrimary}>
          View the dashboard
        </Link>
        <Link href="/offers" prefetch className={btnSecondary}>
          View offers
        </Link>
        <button type="button" className={btnSecondary} onClick={onAnother}>
          Log another
        </button>
      </div>
    </section>
  );
}
