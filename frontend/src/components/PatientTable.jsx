import React from 'react';
import { Link } from 'react-router-dom';
import { Eye, Pencil, Trash2 } from 'lucide-react';
import StatusBadge from './StatusBadge';

export default function PatientTable({
  patients = [],
  onEdit,
  onDelete,
  compact = false,
}) {
  if (!patients.length) {
    return (
      <div className="text-center py-10 text-sm text-slate-500">
        No patient records match your current criteria.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500 bg-slate-50/70">
            <th className="py-3 px-4">Patient ID</th>
            <th className="py-3 px-4">Patient Name</th>
            <th className="py-3 px-4">Age</th>
            <th className="py-3 px-4">Gender</th>
            <th className="py-3 px-4">Partner Name</th>
            <th className="py-3 px-4">Assessment Status</th>
            <th className="py-3 px-4 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 text-sm">
          {patients.map((patient) => (
            <tr key={patient.id} className="hover:bg-slate-50/80 transition-colors">
              <td className="py-3.5 px-4 font-mono text-xs font-semibold text-teal-700">
                {patient.patient_code}
              </td>
              <td className="py-3.5 px-4 font-medium text-slate-900">{patient.full_name}</td>
              <td className="py-3.5 px-4 text-slate-600">{patient.age}</td>
              <td className="py-3.5 px-4 text-slate-600">{patient.gender}</td>
              <td className="py-3.5 px-4 text-slate-600">{patient.partner_name || '—'}</td>
              <td className="py-3.5 px-4">
                <StatusBadge status={patient.assessment_status} />
              </td>
              <td className="py-3.5 px-4 text-right">
                <div className="inline-flex items-center gap-2">
                  <Link
                    to={`/patients/${patient.id}`}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-sky-700 bg-sky-50 hover:bg-sky-100 border border-sky-200 transition-colors"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>View Details</span>
                  </Link>
                  {!compact && onEdit && (
                    <button
                      onClick={() => onEdit(patient)}
                      className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100 border border-slate-200"
                      title="Edit patient"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                  )}
                  {!compact && onDelete && (
                    <button
                      onClick={() => onDelete(patient)}
                      className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 border border-rose-200"
                      title="Delete patient"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
