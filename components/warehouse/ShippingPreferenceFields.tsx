'use client';
import { useId } from 'react';
export default function ShippingPreferenceFields({
  value = 'SELECTED',
  note = '',
  onChange,
  onNoteChange,
}: {
  value?: string;
  note?: string;
  onChange: (value: string) => void;
  onNoteChange: (value: string) => void;
}) {
  const fieldId = useId();
  return (
    <div className="space-y-4 rounded-xl bg-muted/40 p-4 sm:p-5">
      <div className="grid gap-2">
        <label htmlFor={fieldId} className="block text-sm font-medium">
          Shipping preference
        </label>
        <select
          id={fieldId}
          className="w-full rounded-xl border border-input bg-background px-3.5 py-3"
          value={value}
          onChange={(e) => onChange(e.target.value)}
        >
          <option value="SELECTED">Use my selected shipping method</option>
          <option value="MIXED">
            I would like to split goods between air and sea
          </option>
          <option value="EXTERNAL">I would like to use another shipper</option>
        </select>
      </div>
      {value !== 'SELECTED' && (
        <>
          <div className="grid gap-2">
            <label
              htmlFor={`${fieldId}-note`}
              className="block text-sm font-medium"
            >
              {value === 'MIXED'
                ? 'Which goods would you like sent by each route?'
                : 'Nominated shipper and handover details'}
            </label>
            <textarea
              id={`${fieldId}-note`}
              required
              className="w-full rounded-xl border border-input bg-background px-3.5 py-3"
              value={note}
              onChange={(e) => onNoteChange(e.target.value)}
              maxLength={2000}
              rows={3}
            />
          </div>
          <p className="text-xs leading-relaxed text-muted-foreground">
            {value === 'MIXED'
              ? 'Your selected method remains the basis of the initial estimate. We confirm the split, final measurements and any balance or refund with you before dispatch.'
              : 'We will confirm consolidation, checking and forwarding fees for your agreement before handing over your goods. Selecting another shipper does not make these services free.'}
          </p>
        </>
      )}
    </div>
  );
}
