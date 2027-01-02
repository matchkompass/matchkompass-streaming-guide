import type { Billing } from "@/lib/wizard";

interface BillingSwitchProps {
  value: Billing;
  onChange: (billing: Billing) => void;
}

const BillingSwitch = ({ value, onChange }: BillingSwitchProps) => (
  <div role="radiogroup" aria-label="Laufzeit" className="inline-flex rounded-full border border-gray-200 bg-white p-1 shadow-sm">
    {([["monthly", "Monatlich kündbar"], ["yearly", "12 Monate Laufzeit"]] as const).map(([billing, label]) => (
      <label key={billing} className={`flex min-h-11 cursor-pointer items-center rounded-full px-3 text-sm font-medium transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-green-700 has-[:focus-visible]:ring-offset-2 sm:px-4 ${value === billing ? "bg-green-100 text-green-900 ring-1 ring-inset ring-green-700" : "text-gray-700 hover:text-green-800"}`}>
        <input type="radio" name="laufzeit" checked={value === billing} onChange={() => onChange(billing)} className="sr-only" />
        {label}
      </label>
    ))}
  </div>
);

export default BillingSwitch;
