import React from 'react';

const STATUS_STYLES = {
  Completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  'Requires Review': 'bg-amber-50 text-amber-700 border-amber-200',
  'Pending Testing': 'bg-sky-50 text-sky-700 border-sky-200',
  'Future Model (Not Calculated)': 'bg-slate-100 text-slate-600 border-slate-200',
  affected: 'bg-red-50 text-red-700 border-red-200',
  confirmed_carrier: 'bg-orange-50 text-orange-700 border-orange-200',
  no_known_condition: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  unknown: 'bg-slate-100 text-slate-600 border-slate-300',
};

const LABELS = {
  affected: 'Affected',
  confirmed_carrier: 'Confirmed Carrier',
  no_known_condition: 'No Known Condition',
  unknown: 'Unknown Status',
};

export default function StatusBadge({ status }) {
  const style = STATUS_STYLES[status] || 'bg-slate-100 text-slate-700 border-slate-200';
  const label = LABELS[status] || status || 'Unknown';
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${style}`}
    >
      {label}
    </span>
  );
}
