import React, { useMemo } from 'react';
import ReactFlow, { Background, Controls, Handle, MiniMap, Position } from 'reactflow';
import 'reactflow/dist/style.css';
import { Pencil, Trash2 } from 'lucide-react';

const STATUS_CARD_STYLES = {
  affected: {
    border: 'border-red-400 bg-red-50',
    dot: 'bg-red-500',
    badge: 'bg-red-100 text-red-800',
    label: 'Affected',
    miniColor: '#ef4444',
  },
  confirmed_carrier: {
    border: 'border-orange-400 bg-orange-50',
    dot: 'bg-orange-500',
    badge: 'bg-orange-100 text-orange-800',
    label: 'Confirmed Carrier',
    miniColor: '#f97316',
  },
  no_known_condition: {
    border: 'border-emerald-400 bg-emerald-50',
    dot: 'bg-emerald-500',
    badge: 'bg-emerald-100 text-emerald-800',
    label: 'No Known Condition',
    miniColor: '#10b981',
  },
  unknown: {
    border: 'border-slate-300 bg-white',
    dot: 'bg-slate-400',
    badge: 'bg-slate-200 text-slate-700',
    label: 'Unknown Status',
    miniColor: '#94a3b8',
  },
};

function PedigreeMemberNode({ data }) {
  const { member, onEdit, onDelete } = data;
  const style = STATUS_CARD_STYLES[member.genetic_status] || STATUS_CARD_STYLES.unknown;

  return (
    <div
      className={`rounded-xl border-2 p-3 shadow-sm w-[215px] ${style.border}`}
    >
      <Handle type="target" position={Position.Top} className="!bg-slate-400 !w-2 !h-2" />
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${style.dot}`} />
          <div className="min-w-0">
            <p className="text-xs font-bold text-slate-900 truncate">{member.name}</p>
            <p className="text-[11px] font-medium text-slate-600 truncate">
              {member.relationship_type} • {member.lineage}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-0.5 shrink-0">
          {onEdit && (
            <button
              type="button"
              onClick={() => onEdit(member)}
              className="p-1 rounded text-slate-500 hover:bg-white/80 hover:text-slate-900"
              title="Edit family member"
            >
              <Pencil className="w-3 h-3" />
            </button>
          )}
          {onDelete && (
            <button
              type="button"
              onClick={() => onDelete(member)}
              className="p-1 rounded text-rose-500 hover:bg-white/80 hover:text-rose-700"
              title="Remove family member"
            >
              <Trash2 className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>

      <div className="mt-2 pt-2 border-t border-slate-200/80 space-y-1">
        <p className="text-[11px] text-slate-700 truncate">
          <span className="font-semibold">Condition:</span> {member.known_condition || 'None'}
        </p>
        <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold ${style.badge}`}>
          {style.label}
        </span>
      </div>
      <Handle type="source" position={Position.Bottom} className="!bg-slate-400 !w-2 !h-2" />
    </div>
  );
}

const nodeTypes = { pedigreeMember: PedigreeMemberNode };

export default function FamilyTree({ members = [], onEditMember, onDeleteMember }) {
  const { nodes, edges } = useMemo(() => {
    const g1Maternal = members.filter((m) => m.generation === 1 && m.lineage === 'maternal');
    const g1Paternal = members.filter((m) => m.generation === 1 && m.lineage === 'paternal');
    const g2Maternal = members.filter((m) => m.generation === 2 && m.lineage === 'maternal');
    const g2Paternal = members.filter((m) => m.generation === 2 && m.lineage === 'paternal');
    const g3 = members.filter((m) => m.generation === 3);

    const builtNodes = [];
    const builtEdges = [];

    // Lineage header badges (static label nodes)
    builtNodes.push(
      {
        id: 'hdr-mat',
        position: { x: 140, y: 0 },
        data: { label: 'Maternal Lineage (Gen 1 → Gen 2)' },
        style: {
          background: '#f0fdfa',
          border: '1px solid #99f6e4',
          color: '#115e59',
          fontWeight: 700,
          fontSize: 11,
          borderRadius: 10,
          width: 240,
        },
        draggable: false,
        selectable: false,
      },
      {
        id: 'hdr-pat',
        position: { x: 700, y: 0 },
        data: { label: 'Paternal Lineage (Gen 1 → Gen 2)' },
        style: {
          background: '#f0f9ff',
          border: '1px solid #bae6fd',
          color: '#075985',
          fontWeight: 700,
          fontSize: 11,
          borderRadius: 10,
          width: 240,
        },
        draggable: false,
        selectable: false,
      }
    );

    g1Maternal.forEach((m, idx) => {
      builtNodes.push({
        id: `m-${m.id}`,
        type: 'pedigreeMember',
        position: { x: 20 + idx * 240, y: 55 },
        data: { member: m, onEdit: onEditMember, onDelete: onDeleteMember },
      });
    });

    g1Paternal.forEach((m, idx) => {
      builtNodes.push({
        id: `m-${m.id}`,
        type: 'pedigreeMember',
        position: { x: 560 + idx * 240, y: 55 },
        data: { member: m, onEdit: onEditMember, onDelete: onDeleteMember },
      });
    });

    g2Maternal.forEach((m, idx) => {
      builtNodes.push({
        id: `m-${m.id}`,
        type: 'pedigreeMember',
        position: { x: 140 + idx * 240, y: 230 },
        data: { member: m, onEdit: onEditMember, onDelete: onDeleteMember },
      });
      g1Maternal.forEach((gp) => {
        builtEdges.push({
          id: `e-${gp.id}-${m.id}`,
          source: `m-${gp.id}`,
          target: `m-${m.id}`,
          type: 'smoothstep',
          style: { stroke: '#0d9488', strokeWidth: 2 },
        });
      });
    });

    g2Paternal.forEach((m, idx) => {
      builtNodes.push({
        id: `m-${m.id}`,
        type: 'pedigreeMember',
        position: { x: 680 + idx * 240, y: 230 },
        data: { member: m, onEdit: onEditMember, onDelete: onDeleteMember },
      });
      g1Paternal.forEach((gp) => {
        builtEdges.push({
          id: `e-${gp.id}-${m.id}`,
          source: `m-${gp.id}`,
          target: `m-${m.id}`,
          type: 'smoothstep',
          style: { stroke: '#0284c7', strokeWidth: 2 },
        });
      });
    });

    const patientNode = g3.find((m) => m.lineage === 'patient') || g3[0];
    g3.forEach((m, idx) => {
      builtNodes.push({
        id: `m-${m.id}`,
        type: 'pedigreeMember',
        position: { x: 300 + idx * 280, y: 410 },
        data: { member: m, onEdit: onEditMember, onDelete: onDeleteMember },
      });
    });

    if (patientNode) {
      [...g2Maternal, ...g2Paternal].forEach((parent) => {
        builtEdges.push({
          id: `e-${parent.id}-${patientNode.id}`,
          source: `m-${parent.id}`,
          target: `m-${patientNode.id}`,
          type: 'smoothstep',
          style: { stroke: '#64748b', strokeWidth: 2 },
        });
      });
    }

    return { nodes: builtNodes, edges: builtEdges };
  }, [members, onEditMember, onDeleteMember]);

  return (
    <div className="space-y-4">
      {/* Legend + Lineage Summary */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs">
        <div className="flex flex-wrap items-center gap-4">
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
        <div className="flex items-center gap-3 text-[11px] font-semibold">
          <span className="text-teal-700">Maternal Lineage</span>
          <span className="text-slate-300">|</span>
          <span className="text-sky-700">Paternal Lineage</span>
          <span className="text-slate-300">|</span>
          <span className="text-slate-500">Generation 1 — Grandparents → Gen 2 → Gen 3</span>
        </div>
      </div>

      {/* Interactive React Flow Pedigree Canvas */}
      <div className="h-[540px] w-full rounded-2xl border border-slate-200 bg-slate-50/60 overflow-hidden">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          nodeTypes={nodeTypes}
          fitView
          fitViewOptions={{ padding: 0.18 }}
          minZoom={0.45}
          maxZoom={1.5}
        >
          <Background color="#cbd5e1" gap={18} />
          <Controls />
          <MiniMap
            nodeColor={(n) => {
              const st = n.data?.member?.genetic_status;
              return STATUS_CARD_STYLES[st]?.miniColor || '#e2e8f0';
            }}
          />
        </ReactFlow>
      </div>
    </div>
  );
}
