import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  ClipboardList,
  Plus,
  Users,
} from 'lucide-react';
import StatCard from '../components/StatCard';
import PatientTable from '../components/PatientTable';
import StatusBadge from '../components/StatusBadge';
import { dashboardAPI, patientsAPI } from '../services/api';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [patients, setPatients] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([dashboardAPI.getStats(), patientsAPI.list()])
      .then(([statsRes, patRes]) => {
        setStats(statsRes.data);
        setPatients(patRes.data || []);
      })
      .finally(() => setLoading(false));
  }, []);

  const filteredPatients = patients.filter((p) => {
    const matchesSearch =
      !search.trim() ||
      p.full_name.toLowerCase().includes(search.toLowerCase()) ||
      p.patient_code.toLowerCase().includes(search.toLowerCase()) ||
      (p.partner_name || '').toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'All' || p.assessment_status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const maxStatusCount = Math.max(
    1,
    ...(stats?.status_breakdown || []).map((item) => item.count)
  );

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Clinical Genetics Dashboard</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Pre-conception hereditary risk overview and active patient assessments
          </p>
        </div>
        <Link
          to="/patients?add=1"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold shadow-sm transition-colors self-start"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Patient</span>
        </Link>
      </div>

      {/* Prototype Notice Banner */}
      <div className="rounded-2xl bg-sky-50 border border-sky-200 px-4 py-3 text-xs text-sky-900 flex items-center justify-between gap-3">
        <span>
          <strong>Educational Decision-Support Prototype:</strong> All displayed patient profiles and
          assessments use synthetic demonstration data stored in local SQLite.
        </span>
        <span className="shrink-0 font-semibold text-sky-700">Academic MVP</span>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Total Patients"
          value={loading ? '—' : stats?.total_patients ?? 0}
          subtitle="Active couple records"
          icon={Users}
          accent="teal"
        />
        <StatCard
          title="Total Genetic Assessments"
          value={loading ? '—' : stats?.total_assessments ?? 0}
          subtitle="Mendelian evaluations logged"
          icon={Activity}
          accent="blue"
        />
        <StatCard
          title="Cases Requiring Review"
          value={loading ? '—' : stats?.cases_requiring_review ?? 0}
          subtitle="Missing carrier status or pending"
          icon={AlertTriangle}
          accent="amber"
        />
        <StatCard
          title="Completed Assessments"
          value={loading ? '—' : stats?.recent_assessments_count ?? 0}
          subtitle="Ready for clinician report"
          icon={CheckCircle2}
          accent="indigo"
        />
      </div>

      {/* Chart + Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 card-medical p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">Assessment Overview Chart</h2>
              <p className="text-xs text-slate-500">Live distribution by patient status & assessed condition</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-2">
            {/* Status Bar Chart */}
            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Patient Assessment Status
              </p>
              {(stats?.status_breakdown || []).map((item) => {
                const widthPct = Math.round((item.count / maxStatusCount) * 100);
                const barColor =
                  item.label === 'Completed'
                    ? 'bg-emerald-500'
                    : item.label === 'Requires Review'
                    ? 'bg-amber-500'
                    : 'bg-sky-500';
                return (
                  <div key={item.label}>
                    <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                      <span>{item.label}</span>
                      <span>{item.count}</span>
                    </div>
                    <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${barColor}`}
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Condition Distribution */}
            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Conditions Assessed
              </p>
              {(stats?.condition_breakdown || []).map((item) => (
                <div
                  key={item.label}
                  className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200/70"
                >
                  <span className="text-xs font-semibold text-slate-800">{item.label}</span>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-teal-100 text-teal-800">
                    {item.count} case{item.count === 1 ? '' : 's'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="card-medical p-5">
          <div className="flex items-center gap-2 mb-4">
            <ClipboardList className="w-4 h-4 text-teal-600" />
            <h2 className="text-base font-bold text-slate-900">Recent Activity</h2>
          </div>
          <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
            {(stats?.recent_activity || []).map((act) => (
              <div
                key={act.id}
                className="p-3 rounded-xl bg-slate-50 border border-slate-200/70 space-y-1"
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-xs font-semibold text-slate-800 leading-snug">{act.title}</p>
                  <StatusBadge status={act.status} />
                </div>
                <p className="text-[11px] text-slate-500 leading-relaxed">{act.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Patients Table */}
      <div className="card-medical overflow-hidden">
        <div className="p-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900">Recent Patients</h2>
            <p className="text-xs text-slate-500">Filter by assessment status or search by name / partner</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter table..."
              className="px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/30"
            />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/30"
            >
              <option value="All">All Statuses</option>
              <option value="Completed">Completed</option>
              <option value="Requires Review">Requires Review</option>
              <option value="Pending Testing">Pending Testing</option>
            </select>
          </div>
        </div>
        <PatientTable patients={filteredPatients} compact />
      </div>
    </div>
  );
}
