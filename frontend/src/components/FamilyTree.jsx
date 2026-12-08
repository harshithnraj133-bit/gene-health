import React from 'react';
import { Pencil, Trash2, User } from 'lucide-react';

const STATUS_CARD_STYLES = {
  affected: {
    border: 'border-red-400 bg-red-50/70',
    dot: 'bg-red-500',
    badge: 'bg-red-100 text-red-800',
    label: 'Affected',
  },
  confirmed_carrier: {
    border: 'border-orange-400 bg-orange-50/70',
    dot: 'bg-orange-500',
    badge: 'bg-orange-100 text-orange-800',
    label: 'Confirmed Carrier',
  },
  no_known_condition: {
    border: 'border-emerald-400 bg-emerald-50/70',
    dot: 'bg-emerald-500',
    badge: 'bg-emerald-100 text-emerald-800',
    label: 'No Known Condition',
  },
  unknown: {
    border: 'border-slate-300 bg-slate-50',
    dot: 'bg-slate-400',
    badge: 'bg-slate-200 text-slate-700',
    label: 'Unknown Status',
  },
};

function MemberNode({ member, onEdit, onDelete }) {
  const style = STATUS_CARD_STYLES[member.genetic_status] || STATUS_CARD_STYLES.unknown;

  return (
    <div
      className={`relative rounded-xl border-2 p-3 shadow-sm transition-shadow hover:shadow-md min-w-[195px] max-w-[235px] ${style.border}`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${style.dot}`} />
          <div>
            <p className="text-xs font-bold text-slate-900 leading-tight">{member.name}</p>
            <p className="text-[11px] font-medium text-slate-600">{member.relationship_type}</p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          {onEdit && (
            <button
              onClick={() => onEdit(member)}
              className="p-1 rounded-md text-slate-500 hover:bg-white/80 hover:text-slate-800"
              title="Edit family member"
            >
              <Pencil className="w-3 h-3" />
            </button>
          )}
          {onDelete && (
            <button
              onClick={() => onDelete(member)}
              className="p-1 rounded-md text-rose-500 hover:bg-white/80 hover:text-rose-700"
              title="Remove family member"
            >
              <Trash2 className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>

      <div className="mt-2 pt-2 border-t border-slate-200/70 space-y-1">
        <p className="text-[11px] text-slate-700">
          <span className="font-semibold">Condition:</span> {member.known_condition || 'None reported'}
        </p>
        <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold ${style.badge}`}>
          {style.label}
        </span>
      </div>
    </div>
  );
}

export default function FamilyTree({ members = [], onEditMember, onDeleteMember }) {
  const gen1Maternal = members.filter((m) => m.generation === 1 && m.lineage === 'maternal');
  const gen1Paternal = members.filter((m) => m.generation === 1 && m.lineage === 'paternal');
  const gen2Maternal = members.filter((m) => m.generation === 2 && m.lineage === 'maternal');
  const gen2Paternal = members.filter((m) => m.generation === 2 && m.lineage === 'paternal');
  const gen3 = members.filter((m) => m.generation === 3);

  return (
    <div className="space-y-6">
      {/* Legend */}
      <div className="flex flex-wrap items-center gap-4 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs">
        <span className="font-semibold text-slate-700">Genetic Status Indicators:</span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-red-500" /> Affected
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-orange-500" /> Confirmed Carrier
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-emerald-500" /> No Known Condition
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-slate-400" /> Unknown Status
        </span>
      </div>

      {/* Three-Generation Tree Grid */}
      <div className="overflow-x-auto pb-2">
        <div className="min-w-[820px] space-y-2">
          {/* Generation 1: Grandparents (Maternal vs Paternal) */}
          <div className="text-center text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Generation 1 — Grandparents
          </div>
          <div className="grid grid-cols-2 gap-8">
            <div className="rounded-2xl border border-teal-200/80 bg-teal-50/30 p-4">
              <p className="text-xs font-bold text-teal-800 uppercase tracking-wider mb-3 text-center">
                Maternal Lineage
              </p>
              <div className="flex flex-wrap justify-center gap-3">
                {gen1Maternal.length ? (
                  gen1Maternal.map((m) => (
                    <MemberNode
                      key={m.id}
                      member={m}
                      onEdit={onEditMember}
                      onDelete={onDeleteMember}
                    />
                  ))
                ) : (
                  <p className="text-xs text-slate-400 py-3">No maternal grandparents recorded</p>
                )}
              </div>
            </div>

            <div className="rounded-2xl border border-sky-200/80 bg-sky-50/30 p-4">
              <p className="text-xs font-bold text-sky-800 uppercase tracking-wider mb-3 text-center">
                Paternal Lineage
              </p>
              <div className="flex flex-wrap justify-center gap-3">
                {gen1Paternal.length ? (
                  gen1Paternal.map((m) => (
                    <MemberNode
                      key={m.id}
                      member={m}
                      onEdit={onEditMember}
                      onDelete={onDeleteMember}
                    />
                  ))
                ) : (
                  <p className="text-xs text-slate-400 py-3">No paternal grandparents recorded</p>
                )}
              </div>
            </div>
          </div>

          {/* Connecting lines Gen 1 -> Gen 2 */}
          <div className="grid grid-cols-2 gap-8 px-12">
            <div className="flex justify-center">
              <div className="w-0.5 h-6 bg-slate-300" />
            </div>
            <div className="flex justify-center">
              <div className="w-0.5 h-6 bg-slate-300" />
            </div>
          </div>

          {/* Generation 2: Parents */}
          <div className="text-center text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Generation 2 — Parents (Maternal & Paternal)
          </div>
          <div className="grid grid-cols-2 gap-8">
            <div className="flex flex-wrap justify-center gap-3">
              {gen2Maternal.length ? (
                gen2Maternal.map((m) => (
                  <MemberNode
                    key={m.id}
                    member={m}
                    onEdit={onEditMember}
                    onDelete={onDeleteMember}
                  />
                ))
              ) : (
                <div className="rounded-xl border border-dashed border-slate-300 px-6 py-4 text-xs text-slate-400">
                  Maternal parent not added
                </div>
              )}
            </div>

            <div className="flex flex-wrap justify-center gap-3">
              {gen2Paternal.length ? (
                gen2Paternal.map((m) => (
                  <MemberNode
                    key={m.id}
                    member={m}
                    onEdit={onEditMember}
                    onDelete={onDeleteMember}
                  />
                ))
              ) : (
                <div className="rounded-xl border border-dashed border-slate-300 px-6 py-4 text-xs text-slate-400">
                  Paternal parent not added
                </div>
              )}
            </div>
          </div>

          {/* Connecting bracket Gen 2 -> Gen 3 */}
          <div className="flex flex-col items-center">
            <div className="w-1/2 h-4 border-l-2 border-r-2 border-b-2 border-slate-300 rounded-b-lg" />
            <div className="w-0.5 h-5 bg-slate-300" />
          </div>

          {/* Generation 3: Patient & Partner */}
          <div className="text-center text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Generation 3 — Patient & Partner (Pre-Conception Pair)
          </div>
          <div className="flex flex-wrap items-center justify-center gap-4 pt-1">
            {gen3.length ? (
              gen3.map((m) => (
                <MemberNode
                  key={m.id}
                  member={m}
                  onEdit={onEditMember}
                  onDelete={onDeleteMember}
                />
              ))
            ) : (
              <div className="flex items-center gap-2 text-xs text-slate-400 py-4">
                <User className="w-4 h-4" /> Add Patient and Partner nodes to complete Generation 3.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
