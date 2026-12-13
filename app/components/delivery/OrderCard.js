"use client";

import { useEffect, useState } from "react";
import {
  AlertTriangle,
  Bike,
  Check,
  Clock,
  Euro,
  Loader2,
  MapPin,
  Phone,
  XCircle,
} from "lucide-react";
import { CAN_CANCEL, NEXT_ACTION, STATUS_STYLES } from "./deliveryStatus";
import PrintMenu from "./PrintMenu";
import DeliveryMediumCombobox from "./DeliveryMediumCombobox";

const money = (value) => `€${Number(value || 0).toFixed(2)}`;
const FEE_PRESETS = [0, 3, 5, 8];

function timeAgo(createdAt, now) {
  const minutes = Math.max(
    0,
    Math.floor((now - new Date(createdAt).getTime()) / 60000),
  );
  if (minutes < 1) return { text: "Just now", minutes };
  if (minutes < 60) return { text: `${minutes} min ago`, minutes };
  const hours = Math.floor(minutes / 60);
  return { text: `${hours} h ${minutes % 60} min ago`, minutes };
}

export default function OrderCard({
  order,
  now,
  busy,
  onChangeStatus,
  onUpdateFee,
  onPrint,
  mediums = [],
}) {
  const style = STATUS_STYLES[order.status] || STATUS_STYLES.PENDING;
  const next = NEXT_ACTION[order.status];
  const canCancel = CAN_CANCEL.includes(order.status);
  const isNew = order.status === "PENDING";
  const isPreparing = order.status === "PREPARING";
  const canEditFee = isNew || isPreparing;

  const [medium, setMedium] = useState(order.deliveryMedium || "");
  const [isEditingFee, setIsEditingFee] = useState(false);

  const savedFee = Math.round(Number(order.deliveryFee ?? 0) * 100) / 100;
  const [feeInput, setFeeInput] = useState(() =>
    savedFee > 0 ? String(savedFee) : "",
  );

  // Sync from server poll ONLY when user is not actively typing in the input
  useEffect(() => {
    if (!isEditingFee) {
      setFeeInput(savedFee > 0 ? String(savedFee) : "");
    }
  }, [savedFee, isEditingFee]);

  const mediumMissing = isPreparing && medium.trim() === "";

  const itemsSum =
    order.items?.reduce(
      (sum, i) => sum + Number(i.unitPrice || 0) * Number(i.quantity || 0),
      0,
    ) || 0;
  const foodTotal =
    Number(order.menuTotal) > 0 ? Number(order.menuTotal) : itemsSum;

  const parsedFee =
    feeInput.trim() === ""
      ? 0
      : Math.round(Math.max(0, Number(feeInput.replace(",", ".")) || 0) * 100) /
        100;

  const isFeeDirty = canEditFee && parsedFee !== savedFee;

  const displayFee = canEditFee ? parsedFee : savedFee;
  const displayTotal = canEditFee
    ? Math.round((foodTotal + parsedFee) * 100) / 100
    : Number(order.totalPrice || foodTotal + savedFee);

  const commitFee = async (targetFee) => {
    const cleanFee =
      Math.round(Math.max(0, Number(targetFee) || 0) * 100) / 100;
    if (!onUpdateFee || cleanFee === savedFee) return;
    await onUpdateFee(order, cleanFee);
  };

  // Build an up-to-date order snapshot for printing, and persist if dirty
  const handlePrintWithLiveFee = async (ord, type) => {
    let latestOrder = {
      ...ord,
      menuTotal: foodTotal,
      deliveryFee: displayFee,
      totalPrice: displayTotal,
    };
    if (isFeeDirty && onUpdateFee) {
      const updated = await onUpdateFee(order, parsedFee);
      if (updated) latestOrder = updated;
    }
    onPrint(latestOrder, type);
  };

  const handleAdvance = () => {
    if (!next) return;
    const extra = {};

    if (canEditFee) {
      extra.deliveryFee = parsedFee;
    }
    if (next.to === "OUT_FOR_DELIVERY") {
      extra.deliveryMedium = medium.trim();
    }

    onChangeStatus(order, next.to, extra);
  };

  const waited = timeAgo(order.createdAt, now);
  const waitColor = isNew
    ? waited.minutes >= 10
      ? "text-rose-600"
      : waited.minutes >= 5
        ? "text-amber-700"
        : "text-slate-500"
    : "text-slate-500";

  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    [order.deliveryAddress, order.postalCode].filter(Boolean).join(", "),
  )}`;

  return (
    <article
      className={`rounded-2xl border bg-white p-4 shadow-xs ${
        isNew ? "border-amber-400 ring-2 ring-amber-300/60" : "border-slate-200"
      }`}
    >
      {/* Order number, time and status */}
      <header className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-bold text-slate-900 text-base leading-tight">
            #{order.orderNumber}
          </p>
          <p
            className={`mt-0.5 flex items-center gap-1 text-xs font-medium ${waitColor}`}
          >
            <Clock size={12} aria-hidden="true" />
            {waited.text}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <span
            className={`rounded-md border px-2 py-0.5 text-[11px] font-bold ${style.badge}`}
          >
            {style.label}
          </span>
          {onPrint && (
            <PrintMenu order={order} onPrint={handlePrintWithLiveFee} />
          )}
        </div>
      </header>

      {/* Customer */}
      <div className="mt-3 space-y-1.5 text-sm">
        <p className="font-semibold text-slate-900">{order.customerName}</p>
        <a
          href={`tel:${String(order.customerPhone).replace(/\s+/g, "")}`}
          className="flex items-center gap-2 text-amber-700 font-medium hover:underline"
        >
          <Phone size={14} aria-hidden="true" />
          {order.customerPhone}
        </a>
        <a
          href={mapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-start gap-2 text-slate-700 hover:text-amber-700"
        >
          <MapPin size={14} className="mt-0.5 shrink-0" aria-hidden="true" />
          <span>
            {order.deliveryAddress}
            {order.postalCode ? `, ${order.postalCode}` : ""}
            <span className="ml-1 text-xs text-amber-700 underline">
              Open in Maps
            </span>
          </span>
        </a>
      </div>

      {/* Items */}
      <ul className="mt-3 space-y-1.5 border-t border-slate-100 pt-3 text-sm">
        {order.items?.map((item) => (
          <li key={item.id} className="flex items-start gap-2">
            <span className="grid h-6 min-w-6 shrink-0 place-items-center rounded-md bg-slate-900 px-1 text-xs font-bold text-white">
              {item.quantity}
            </span>
            <span className="min-w-0">
              <span className="block font-semibold text-slate-900 leading-tight">
                {item.dishNameEn}
              </span>
              {item.dishNameFi && item.dishNameFi !== item.dishNameEn && (
                <span className="block text-xs text-slate-500">
                  {item.dishNameFi}
                </span>
              )}
            </span>
          </li>
        ))}
      </ul>

      {/* Customer note */}
      {order.notes && (
        <p className="mt-3 flex items-start gap-2 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-900">
          <AlertTriangle
            size={15}
            className="mt-0.5 shrink-0"
            aria-hidden="true"
          />
          <span className="whitespace-pre-line">{order.notes}</span>
        </p>
      )}

      {order.status === "CANCELLED" && order.cancelReason && (
        <p className="mt-3 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-800">
          Cancelled: {order.cancelReason}
        </p>
      )}

      {/* Manual Delivery Fee Input (Editable & Auto-Saved in PENDING & PREPARING) */}
      {canEditFee && (
        <div className="mt-3 border-t border-slate-100 pt-3">
          <div className="flex items-center justify-between">
            <label
              htmlFor={`fee-${order.id}`}
              className="text-xs font-semibold text-slate-700"
            >
              Delivery fee (€)
            </label>
            <span className="text-[11px] text-slate-400">
              {isFeeDirty ? "Unsaved — press Save or Enter" : "Blank = Free"}
            </span>
          </div>

          <div className="mt-1.5 flex items-center gap-1.5">
            <div className="relative flex-1">
              <Euro
                size={14}
                className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                id={`fee-${order.id}`}
                type="number"
                inputMode="decimal"
                min="0"
                step="0.50"
                placeholder="0.00 (Free)"
                value={feeInput}
                disabled={busy}
                onFocus={() => setIsEditingFee(true)}
                onChange={(e) => setFeeInput(e.target.value)}
                onBlur={() => {
                  setIsEditingFee(false);
                  if (isFeeDirty) commitFee(parsedFee);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    e.currentTarget.blur();
                  }
                }}
                className="w-full rounded-lg border border-slate-300 bg-slate-50 py-1.5 pl-7 pr-2 text-sm font-semibold text-slate-900 placeholder:font-normal placeholder:text-slate-400 focus:border-amber-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20"
              />
            </div>

            {isFeeDirty && (
              <button
                type="button"
                disabled={busy}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  setIsEditingFee(false);
                  commitFee(parsedFee);
                }}
                title="Save delivery fee"
                className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
              >
                <Check size={13} aria-hidden="true" />
                Save
              </button>
            )}
          </div>

          {/* Quick-tap fee presets: clicking saves immediately */}
          <div className="mt-1.5 flex flex-wrap gap-1">
            {FEE_PRESETS.map((preset) => {
              const isSelected = parsedFee === preset;
              return (
                <button
                  key={preset}
                  type="button"
                  disabled={busy}
                  onClick={() => {
                    setIsEditingFee(false);
                    setFeeInput(preset === 0 ? "" : String(preset));
                    commitFee(preset);
                  }}
                  className={`rounded-lg border px-2.5 py-1 text-xs font-bold transition-colors ${
                    isSelected
                      ? "border-amber-600 bg-amber-600 text-white"
                      : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  {preset === 0 ? "Free (€0)" : `€${preset}`}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Subtotal & Grand Total */}
      <div className="mt-3 space-y-1 border-t border-slate-100 pt-3">
        <div className="flex items-center justify-between text-xs text-slate-500">
          <span>
            Food: {money(foodTotal)} + Delivery:{" "}
            {displayFee > 0 ? (
              <span className="font-semibold text-slate-700">
                {money(displayFee)}
              </span>
            ) : (
              <span className="font-semibold text-emerald-700">Free</span>
            )}
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-500">
            {order.paymentMethod === "CASH_ON_DELIVERY"
              ? "Pay on delivery"
              : order.paymentMethod}
          </span>
          <span className="text-lg font-bold text-slate-900">
            {money(displayTotal)}
          </span>
        </div>
      </div>

      {/* Who delivers */}
      {isPreparing && (
        <div className="mt-3 border-t border-slate-100 pt-3">
          <DeliveryMediumCombobox
            label="Delivery by (rider or delivery service)"
            value={medium}
            onChange={setMedium}
            options={mediums}
            disabled={busy}
          />
        </div>
      )}
      {!isPreparing && order.deliveryMedium && (
        <p className="mt-3 flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-700">
          <Bike
            size={15}
            className="shrink-0 text-amber-700"
            aria-hidden="true"
          />
          <span>
            Delivery by{" "}
            <span className="font-semibold text-slate-900">
              {order.deliveryMedium}
            </span>
          </span>
        </p>
      )}

      {/* Actions */}
      {(next || canCancel) && (
        <div className="mt-3 flex items-center gap-2">
          {next && (
            <button
              type="button"
              onClick={handleAdvance}
              disabled={
                busy || (next.to === "OUT_FOR_DELIVERY" && mediumMissing)
              }
              title={
                next.to === "OUT_FOR_DELIVERY" && mediumMissing
                  ? "Choose who delivers this order first"
                  : undefined
              }
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-amber-600 px-4 py-3 text-sm font-bold text-white transition-colors hover:bg-amber-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {busy && (
                <Loader2
                  size={16}
                  className="animate-spin"
                  aria-hidden="true"
                />
              )}
              {next.label}
            </button>
          )}
          {canCancel && (
            <button
              type="button"
              onClick={() => onChangeStatus(order, "CANCELLED")}
              disabled={busy}
              aria-label={`Cancel order ${order.orderNumber}`}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-3 text-sm font-semibold text-rose-700 transition-colors hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <XCircle size={16} aria-hidden="true" />
              <span className="hidden sm:inline">
                {isNew ? "Reject" : "Cancel"}
              </span>
            </button>
          )}
        </div>
      )}
    </article>
  );
}
