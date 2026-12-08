import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Activity, ArrowLeft, FileDown, GitFork, User, Users } from 'lucide-react';
import StatusBadge from '../components/StatusBadge';
import { geneticsAPI, patientsAPI, reportsAPI } from '../services/api';

export default function PatientDetails() {
  const { id } = useParams();
  const [patient, setPatient] = useState(null);
  const [assessments, setAssessments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    Promise.all([patientsAPI.get(id), geneticsAPI.listAssessments(id)])
      .then(([pRes, aRes]) => {
        setPatient(pRes.data);
        setAssessments(aRes.data || []);
      })
      .finally(() => setLoading(false));
  }, [id]);

  const handleDownloadPdf = async () => {
    if (!patient) return;
    setDownloading(true);
    try {
      const res = await reportsAPI.generatePdf({ patient_id: patient.id });
      const blob = new Blob([res.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `GeneBridge_Assessment_${patient.patient_code}.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);
    } finally {
      setDownloading(false);
    }
  };

  if (loading) {
    return <div className="p-8 text-sm text-slate-500">Loading patient profile...</div>;
  }

  if (!patient) {
    return <div className="p-8 text-sm text-rose-600">Patient record not found.</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            to="/patients"
            className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-slate-900">{patient.full_name}</h1>
              <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-lg bg-teal-50 text-teal-700 border border-teal-200">
                {patient.patient_code}
              </span>
              <StatusBadge status={patient.assessment_status} />
            </div>
            <p className="text-sm text-slate-500 mt-0.5">
              Synthetic Pre-Conception Patient &amp; Partner Profile
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            to={`/family-tree?patient=${patient.id}`}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-sm font-medium text-slate-700"
          >
            <GitFork className="w-4 h-4 text-teal-600" />
            <span>Family Tree</span>
          </Link>
          <Link
            to={`/genetic-analysis?patient=${patient.id}`}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold"
          >
            <Activity className="w-4 h-4" />
            <span>Run Risk Analysis</span>
          </Link>
          <button
            onClick={handleDownloadPdf}
            disabled={downloading}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-sm font-semibold"
          >
            <FileDown className="w-4 h-4" />
            <span>{downloading ? 'Generating...' : 'Download PDF'}</span>
          </button>
        </div>
      </div>

      {/* Patient & Partner Info */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="card-medical p-5 space-y-3">
          <div className="flex items-center gap-2 text-teal-700 font-bold text-sm">
            <User className="w-4 h-4" /> Patient Information
          </div>
          <dl className="grid grid-cols-2 gap-y-2.5 text-sm">
            <dt className="text-slate-500">Age / Gender</dt>
            <dd className="font-medium text-slate-900">{patient.age} yrs / {patient.gender}</dd>
            <dt className="text-slate-500">Contact (Synthetic)</dt>
            <dd className="font-medium text-slate-900">{patient.contact_phone || 'N/A'}</dd>
            <dt className="text-slate-500">Email</dt>
            <dd className="font-medium text-slate-900">{patient.contact_email || 'N/A'}</dd>
            <dt className="text-slate-500">Carrier Status</dt>
            <dd className="font-semibold text-slate-900 capitalize">{patient.carrier_status}</dd>
          </dl>
        </div>

        <div className="card-medical p-5 space-y-3">
          <div className="flex items-center gap-2 text-sky-700 font-bold text-sm">
            <Users className="w-4 h-4" /> Partner Information
          </div>
          <dl className="grid grid-cols-2 gap-y-2.5 text-sm">
            <dt className="text-slate-500">Partner Name</dt>
            <dd className="font-medium text-slate-900">{patient.partner_name || 'Not recorded'}</dd>
            <dt className="text-slate-500">Age / Gender</dt>
            <dd className="font-medium text-slate-900">
              {patient.partner_age ? `${patient.partner_age} yrs` : 'N/A'} / {patient.partner_gender || 'N/A'}
            </dd>
            <dt className="text-slate-500">Partner Carrier Status</dt>
            <dd className="font-semibold text-slate-900 capitalize">{patient.partner_carrier_status}</dd>
            <dt className="text-slate-500">Medical History</dt>
            <dd className="text-slate-700">{patient.partner_medical_history || 'None documented'}</dd>
          </dl>
        </div>
      </div>

      {/* Genetic Summary */}
      <div className="card-medical p-5 space-y-3">
        <h2 className="text-base font-bold text-slate-900">Genetic &amp; Family History Notes</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
            <p className="text-xs font-semibold uppercase text-slate-500">Known Conditions</p>
            <p className="mt-1 text-slate-800">{patient.known_genetic_conditions || 'None'}</p>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
            <p className="text-xs font-semibold uppercase text-slate-500">Test Results</p>
            <p className="mt-1 text-slate-800">{patient.genetic_test_results || 'Pending'}</p>
          </div>
          <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200">
            <p className="text-xs font-semibold uppercase text-amber-800">Missing / Unknown Genetic Status</p>
            <p className="mt-1 text-amber-900">{patient.unknown_genetic_status || 'None flagged'}</p>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
            <p className="text-xs font-semibold uppercase text-slate-500">Family History Summary</p>
            <p className="mt-1 text-slate-800">{patient.family_history || 'None documented'}</p>
          </div>
        </div>
      </div>

      {/* Assessment History */}
      <div className="card-medical p-5">
        <h2 className="text-base font-bold text-slate-900 mb-3">Saved Genetic Assessments</h2>
        {assessments.length === 0 ? (
          <p className="text-sm text-slate-500">No genetic assessments calculated yet.</p>
        ) : (
          <div className="space-y-3">
            {assessments.map((a) => (
              <div
                key={a.id}
                className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900 text-sm">{a.condition_name}</span>
                    <span className="text-xs text-slate-500">({a.inheritance_pattern})</span>
                    <StatusBadge status={a.status} />
                  </div>
                  <p className="text-xs text-slate-600 mt-1">{a.result_summary}</p>
                </div>
                {a.affected_probability !== null && (
                  <div className="flex gap-2 shrink-0 text-xs font-semibold">
                    <span className="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 border border-rose-200">
                      Affected: {a.affected_probability}%
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-amber-50 text-amber-700 border border-amber-200">
                      Carrier: {a.carrier_probability}%
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200">
                      Non-carrier: {a.unaffected_non_carrier_probability}%
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
