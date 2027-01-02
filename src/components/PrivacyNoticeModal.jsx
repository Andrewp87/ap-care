import React from "react";

// ============================================================================
// AP Care — Part 3.9: Privacy Notice Template Modal
// Contains explicitly marked [PLACEHOLDER] fields only — legal wording must be
// completed and approved by the nursery / data controller before using with
// real children's data.
// ============================================================================

export default function PrivacyNoticeModal({ onClose }) {
  return (
    <div
      className="fixed inset-0 bg-black/45 flex items-center justify-center p-4 z-50 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Privacy Notice"
    >
      <div className="w-full max-w-2xl rounded-2xl bg-white p-6 shadow-xl space-y-4 my-8 max-h-[90vh] overflow-y-auto text-sm text-stone-800">
        <div className="flex items-start justify-between gap-3 border-b border-stone-200 pb-3">
          <div>
            <h2 className="text-lg font-semibold text-stone-900">Privacy Notice</h2>
            <p className="text-xs text-stone-500">
              UK GDPR &amp; Data Protection Act 2018 — Template with marked placeholders
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] px-3 rounded-lg border border-stone-300 text-xs font-medium text-stone-700 hover:bg-stone-50"
          >
            Close
          </button>
        </div>

        <div className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs text-amber-950">
          <strong>Draft placeholders only:</strong> Replace every <code>[PLACEHOLDER: ...]</code>{" "}
          entry below with legally reviewed wording approved by your nursery and Data Protection Lead
          before recording real children&apos;s data.
        </div>

        <section className="space-y-1">
          <h3 className="text-sm font-semibold text-stone-900">1. Who we are (Data Controller)</h3>
          <p className="text-xs text-stone-700">
            Organisation name: <strong>[PLACEHOLDER: Nursery / Provider legal name]</strong>
          </p>
          <p className="text-xs text-stone-700">
            Registered address: <strong>[PLACEHOLDER: Setting address]</strong>
          </p>
          <p className="text-xs text-stone-700">
            Data Protection Lead / DPO contact: <strong>[PLACEHOLDER: Name, email address, and telephone number]</strong>
          </p>
          <p className="text-xs text-stone-700">
            ICO registration number: <strong>[PLACEHOLDER: ICO reference number]</strong>
          </p>
        </section>

        <section className="space-y-1">
          <h3 className="text-sm font-semibold text-stone-900">2. What personal data is held</h3>
          <p className="text-xs text-stone-700">
            <strong>[PLACEHOLDER: List categories of data held for children, parents/carers, authorised collectors, visitors, and staff — e.g. attendance, allergies, medicines, accidents, sleep logs, learning observations, SEND plans, safeguarding records, billing, and Single Central Record vetting checks.]</strong>
          </p>
        </section>

        <section className="space-y-1">
          <h3 className="text-sm font-semibold text-stone-900">3. Lawful basis for processing</h3>
          <p className="text-xs text-stone-700">
            <strong>[PLACEHOLDER: Insert reviewed UK GDPR Article 6 and Article 9 lawful bases for each purpose, including EYFS statutory duties, safeguarding, childcare contract, and explicit consent where applicable.]</strong>
          </p>
        </section>

        <section className="space-y-1">
          <h3 className="text-sm font-semibold text-stone-900">4. Who data is shared with &amp; processors</h3>
          <p className="text-xs text-stone-700">
            <strong>[PLACEHOLDER: Confirm software processor details (AP Care Ltd / hosting regions in UK/EU), Ofsted, Local Authority Designated Officer (LADO) / Children&apos;s Social Care, health visitors, and emergency services where required.]</strong>
          </p>
        </section>

        <section className="space-y-1">
          <h3 className="text-sm font-semibold text-stone-900">5. How long records are kept</h3>
          <p className="text-xs text-stone-700">
            <strong>[PLACEHOLDER: Insert setting retention schedule approved by your DPO and insurer — including statutory retention periods for attendance, accidents, medication, safeguarding, and staff SCR records.]</strong>
          </p>
        </section>

        <section className="space-y-1">
          <h3 className="text-sm font-semibold text-stone-900">6. Your data protection rights</h3>
          <p className="text-xs text-stone-700">
            <strong>[PLACEHOLDER: Explain how parents and staff can exercise access, rectification, erasure/restriction rights, and withdraw consent where applicable.]</strong>
          </p>
        </section>

        <section className="space-y-1.5 rounded-xl border border-stone-200 bg-stone-50 p-3">
          <h3 className="text-sm font-semibold text-stone-900">7. Data protection complaints process</h3>
          <p className="text-xs text-stone-700">
            If you have a concern or complaint about how personal data is handled:
          </p>
          <ol className="list-decimal pl-5 space-y-1 text-xs text-stone-700">
            <li>
              <strong>Contact our Data Protection Lead first:</strong>{" "}
              <strong>[PLACEHOLDER: Dedicated data protection complaints email, telephone number, and postal address]</strong>.
            </li>
            <li>
              <strong>Acknowledgement &amp; investigation:</strong> We will acknowledge your complaint within{" "}
              <strong>[PLACEHOLDER: e.g. 5 working days]</strong> and provide a written response within{" "}
              <strong>[PLACEHOLDER: e.g. 30 calendar days / 1 month]</strong> without undue delay.
            </li>
            <li>
              <strong>Escalate to the ICO:</strong> If you remain unhappy with our response, you have the right to lodge a complaint with the UK Information Commissioner&apos;s Office (ICO) at{" "}
              <a
                href="https://ico.org.uk/make-a-complaint/"
                target="_blank"
                rel="noreferrer"
                className="underline text-[#0B5D44]"
              >
                ico.org.uk/make-a-complaint
              </a>{" "}
              or by calling 0303 123 1113.
            </li>
          </ol>
        </section>

        <section className="space-y-1">
          <h3 className="text-sm font-semibold text-stone-900">8. Version &amp; review date</h3>
          <p className="text-xs text-stone-700">
            Last reviewed: <strong>[PLACEHOLDER: Approval date and owner signature]</strong>
          </p>
        </section>

        <div className="flex justify-end pt-2 border-t border-stone-200">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-4 rounded-lg bg-[#0B5D44] text-white text-sm font-medium"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
