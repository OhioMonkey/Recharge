"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { addDevice } from "@/lib/devices";
import { DEVICE_CONDITIONS, DEVICE_TYPES } from "@/lib/types";

const fieldClass =
  "mt-1.5 w-full rounded-xl border border-line bg-paper px-3 py-2.5 text-ink outline-none focus:border-forest";

export function DeviceForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const form = event.currentTarget;
    const data = new FormData(form);
    const deviceType = String(data.get("device_type") ?? "");
    const condition = String(data.get("condition") ?? "");
    const quantityRaw = String(data.get("quantity") ?? "").trim();
    const valueRaw = String(data.get("estimated_value") ?? "").trim();
    const quantity = Number(quantityRaw);
    const estimatedValue = Number(valueRaw);
    const notes = String(data.get("notes") ?? "");

    if (!(DEVICE_TYPES as readonly string[]).includes(deviceType)) {
      setError("Choose a device type.");
      return;
    }
    if (!DEVICE_CONDITIONS.some((item) => item.value === condition)) {
      setError("Choose a condition.");
      return;
    }
    if (quantityRaw === "" || !Number.isInteger(quantity) || quantity < 1) {
      setError("Quantity must be a whole number of at least 1.");
      return;
    }
    if (valueRaw === "" || !Number.isFinite(estimatedValue) || estimatedValue < 0) {
      setError("Estimated value must be zero or more.");
      return;
    }

    setPending(true);
    try {
      await addDevice({
        device_type: deviceType,
        condition,
        quantity,
        estimated_value: estimatedValue,
        notes,
      });
      form.reset();
      setPending(false);
      router.push("/dashboard");
    } catch (caught) {
      setError(
        caught instanceof Error ? caught.message : "Could not save this device.",
      );
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="mt-8 space-y-5" noValidate>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="device_type" className="text-sm font-medium">
            Device type
          </label>
          <select
            id="device_type"
            name="device_type"
            required
            defaultValue=""
            className={fieldClass}
          >
            <option value="" disabled>
              Select a type
            </option>
            {DEVICE_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="condition" className="text-sm font-medium">
            Condition
          </label>
          <select
            id="condition"
            name="condition"
            required
            defaultValue=""
            className={fieldClass}
          >
            <option value="" disabled>
              Select a condition
            </option>
            {DEVICE_CONDITIONS.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="quantity" className="text-sm font-medium">
            Quantity
          </label>
          <input
            id="quantity"
            name="quantity"
            type="number"
            inputMode="numeric"
            min={1}
            step={1}
            required
            className={fieldClass}
          />
        </div>
        <div>
          <label htmlFor="estimated_value" className="text-sm font-medium">
            Estimated value (USD)
          </label>
          <input
            id="estimated_value"
            name="estimated_value"
            type="number"
            inputMode="decimal"
            min={0}
            step="0.01"
            required
            className={fieldClass}
          />
          <p className="mt-1.5 text-sm text-muted">
            Total for this quantity, not the price of one device.
          </p>
        </div>
      </div>
      <div>
        <label htmlFor="notes" className="text-sm font-medium">
          Notes <span className="font-normal text-muted">(optional)</span>
        </label>
        <textarea
          id="notes"
          name="notes"
          rows={3}
          className={fieldClass}
          placeholder="Missing cables, cracked screen, still boots…"
        />
      </div>
      {error ? (
        <p role="alert" className="rounded-xl bg-clay/10 px-3 py-2 text-sm text-clay">
          {error}
        </p>
      ) : null}
      <button
        type="submit"
        disabled={pending}
        className="inline-flex rounded-full bg-forest px-5 py-2.5 text-sm font-semibold text-lime hover:bg-moss disabled:opacity-60"
      >
        {pending ? "Saving…" : "Add device"}
      </button>
    </form>
  );
}
