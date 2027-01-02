import React, { useMemo, useState } from "react";

// ============================================================================
// Sapling (AP Care) — Part 5.8: Create Invoice Form (Managers / DSL / Owner only)
// - Auto-calculates Net Due = max(0, Gross - Funded Deduction - TFC Credit)
// - Writes to core.invoices with valid status ('Issued', 'Paid', 'Overdue')
// ============================================================================

function formatMoneyGBP(val) {
  const num = Number(val || 0);
  return `£${(Number.isFinite(num) ? num : 0).toFixed(2)}`;
}

function defaultInvoiceNumber() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const suffix = String(Math.floor(100 + Math.random() * 900));
  return `INV-${y}${m}${d}-${suffix}`;
}

export default function CreateInvoiceForm({
  childrenRoster = [],
  profile = null,
  supabaseFetch = null,
  onCreated = null,
  appendAudit = null,
  showToast = null,
  formatError = null,
}) {
  const [open, setOpen] = useState(false);
  const [invoiceNumber, setInvoiceNumber] = useState(() => defaultInvoiceNumber());
  const [familyLabel, setFamilyLabel] = useState("");
  const [billingPeriod, setBillingPeriod] = useState("");
  const [grossFee, setGrossFee] = useState("");
  const [fundedDeduction, setFundedDeduction] = useState("0");
  const [tfcCredit, setTfcCredit] = useState("0");
  const [status, setStatus] = useState("Issued");
  const [busy, setBusy] = useState(false);

  const netDue = useMemo(() => {
    const g = Math.max(0, Number(grossFee || 0) || 0);
    const f = Math.max(0, Number(fundedDeduction || 0) || 0);
    const t = Math.max(0, Number(tfcCredit || 0) || 0);
    return Math.max(0, Math.round((g - f - t) * 100) / 100);
  }, [grossFee, fundedDeduction, tfcCredit]);

  const familySuggestions = useMemo(() => {
    const set = new Set();
    for (const c of childrenRoster || []) {
      const label = `${c.first_name || ""} ${c.last_name || ""}`.trim();
      if (label) set.add(`${label} family`);
    }
    return [...set];
  }, [childrenRoster]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!supabaseFetch || !profile?.setting_id) return;
    const invNo = invoiceNumber.trim();
    const fam = familyLabel.trim();
    if (!invNo || !fam) {
      showToast?.("error", "Please enter an invoice number and family name.");
      return;
    }

    setBusy(true);
    try {
      const payload = {
        setting_id: profile.setting_id,
        invoice_number: invNo,
        family_label: fam,
        billing_period: billingPeriod.trim() || null,
        gross_fee: Math.max(0, Number(grossFee || 0) || 0),
        funded_deduction: Math.max(0, Number(fundedDeduction || 0) || 0),
        tfc_credit: Math.max(0, Number(tfcCredit || 0) || 0),
        net_due: netDue,
        status,
      };
      const created = await supabaseFetch("/rest/v1/invoices", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      const row = Array.isArray(created) ? created[0] : created;
      if (row && typeof onCreated === "function") {
        onCreated(row);
      }
      await appendAudit?.(
        "Billing",
        `Created invoice ${invNo} for ${fam} (Net due ${formatMoneyGBP(netDue)}, status ${status})`
      );
      showToast?.("success", `Invoice ${invNo} created.`);
      setInvoiceNumber(defaultInvoiceNumber());
      setFamilyLabel("");
      setBillingPeriod("");
      setGrossFee("");
      setFundedDeduction("0");
      setTfcCredit("0");
      setStatus("Issued");
      setOpen(false);
    } catch (err) {
      console.error("Create invoice failed:", err);
      showToast?.("error", formatError ? formatError(err) : "Could not create invoice.");
    } finally {
      setBusy(false);
    }
  };

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="min-h-[40px] px-3 rounded-lg bg-[#0B5D44] text-white text-xs font-medium hover:bg-[#094a36]"
      >
        + Create invoice
      </button>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-4 space-y-3"
    >
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-stone-900">Create Family Invoice</h3>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="min-h-[36px] px-2.5 rounded-lg border border-stone-300 bg-white text-xs text-stone-700"
        >
          Cancel
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label htmlFor="inv-num" className="block text-xs font-medium mb-1">
            Invoice number *
          </label>
          <input
            id="inv-num"
            required
            value={invoiceNumber}
            onChange={(e) => setInvoiceNumber(e.target.value)}
            className="w-full min-h-[44px] rounded-lg border border-stone-300 bg-white px-3 text-sm"
          />
        </div>
        <div>
          <label htmlFor="inv-period" className="block text-xs font-medium mb-1">
            Billing period (optional)
          </label>
          <input
            id="inv-period"
            placeholder="e.g. January 2027"
            value={billingPeriod}
            onChange={(e) => setBillingPeriod(e.target.value)}
            className="w-full min-h-[44px] rounded-lg border border-stone-300 bg-white px-3 text-sm"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label htmlFor="inv-family" className="block text-xs font-medium mb-1">
            Family / child name *
          </label>
          <input
            id="inv-family"
            list="inv-family-suggestions"
            required
            placeholder="e.g. Sample family"
            value={familyLabel}
            onChange={(e) => setFamilyLabel(e.target.value)}
            className="w-full min-h-[44px] rounded-lg border border-stone-300 bg-white px-3 text-sm"
          />
          <datalist id="inv-family-suggestions">
            {familySuggestions.map((s) => (
              <option key={s} value={s} />
            ))}
          </datalist>
        </div>
        <div>
          <label htmlFor="inv-status" className="block text-xs font-medium mb-1">
            Status
          </label>
          <select
            id="inv-status"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="w-full min-h-[44px] rounded-lg border border-stone-300 bg-white px-3 text-sm"
          >
            <option value="Issued">Issued</option>
            <option value="Paid">Paid</option>
            <option value="Overdue">Overdue</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label htmlFor="inv-gross" className="block text-xs font-medium mb-1">
            Gross fee (£) *
          </label>
          <input
            id="inv-gross"
            type="number"
            step="0.01"
            min="0"
            required
            value={grossFee}
            onChange={(e) => setGrossFee(e.target.value)}
            placeholder="0.00"
            className="w-full min-h-[44px] rounded-lg border border-stone-300 bg-white px-3 text-sm"
          />
        </div>
        <div>
          <label htmlFor="inv-funded" className="block text-xs font-medium mb-1">
            Funded deduction (£)
          </label>
          <input
            id="inv-funded"
            type="number"
            step="0.01"
            min="0"
            value={fundedDeduction}
            onChange={(e) => setFundedDeduction(e.target.value)}
            className="w-full min-h-[44px] rounded-lg border border-stone-300 bg-white px-3 text-sm"
          />
        </div>
        <div>
          <label htmlFor="inv-tfc" className="block text-xs font-medium mb-1">
            Tax-Free Childcare (£)
          </label>
          <input
            id="inv-tfc"
            type="number"
            step="0.01"
            min="0"
            value={tfcCredit}
            onChange={(e) => setTfcCredit(e.target.value)}
            className="w-full min-h-[44px] rounded-lg border border-stone-300 bg-white px-3 text-sm"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
        <p className="text-sm font-semibold text-stone-900">
          Net due: {formatMoneyGBP(netDue)}
        </p>
        <button
          type="submit"
          disabled={busy}
          className="min-h-[44px] px-4 rounded-lg bg-[#0B5D44] text-white text-sm font-medium hover:bg-[#094a36] disabled:opacity-50"
        >
          {busy ? "Creating..." : "Save invoice"}
        </button>
      </div>
    </form>
  );
}
