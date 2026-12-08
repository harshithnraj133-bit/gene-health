import React, { useEffect, useState } from 'react';
import { AlertTriangle, FileDown, FileText } from 'lucide-react';
import StatusBadge from '../components/StatusBadge';
import { geneticsAPI, patientsAPI, reportsAPI } from '../services/api';

export default function Reports() {
  const [patients, setPatients] = useState([]);
  const [selectedPatientId, setSelectedPatientId] = useState('');
  const [assessments, setAssessments] = useState([]);
  const [selectedAssessmentId, setSelectedAssessmentId] = useState('');
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    patientsAPI.list().then((res) => {
      const list = res.data || [];
      setPatients(list);
      if (list.length > 0) setSelectedPatientId(String(list[0].id));
    });
  }, []);

  useEffect(() => {
    if (!selectedPatientId) return;
    geneticsAPI.listAssessments(selectedPatientId).then((res) => {
      const list = res.data || [];
      setAssessments(list);
      setSelectedAssessmentId(list.length > 0 ? String(list[0].id) : '');
    });
  }, [selectedPatientId]);

  const handleGeneratePdf = async () => {
    if (!selectedPatientId) return;
    setDownloading(true);
    try {
      const payload = {
        patient_id: Number(selectedPatientId),
        assessment_id: selectedAssessmentId ? Number(selectedAssessmentId) : null,
      };
      const res = await reportsAPI.generatePdf(payload);
      const patient = patients.find((p) => String(p.id) === selectedPatientId);
      const blob = new Blob([res.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `GeneBridge_Assessment_${patient?.patient_code || selectedPatientId}.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);
    } finally {
      setDownloading(false);
    }
  };

  const selectedPatient = patients.find((p) => String(p.id) === selectedPatientId);
  const selectedAssessment = assessments.find((a) => String(a.id) === selectedAssessmentId);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Assessment Reports (PDF)</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
          Generate downloadable ReportLab clinical decision-support PDF summaries
        </p>
      </div>

      <div className="rounded-2xl bg-champagne-500/10 border border-champagne-400/35 p-4 flex items-center gap-3 text-xs text-amber-900 dark:text-champagne-300">
        <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />
        <span>
          All generated PDFs prominently display:{' '}
          <strong>&quot;Educational decision-support prototype. Not a diagnostic report.&quot;</strong>
        </span>
      </div>

      <div className="card-medical p-6 space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Select Patient
            </label>
            <select
              value={selectedPatientId}
              onChange={(e) => setSelectedPatientId(e.target.value)}
              className="w-full px-3 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl"
            >
              {patients.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.patient_code} — {p.full_name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Select Saved Assessment
            </label>
            <select
              value={selectedAssessmentId}
              onChange={(e) => setSelectedAssessmentId(e.target.value)}
              className="w-full px-3 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl"
            >
              {assessments.length === 0 ? (
                <option value="">Latest Intake Summary (No Calculation Saved)</option>
              ) : (
                assessments.map((a) => (
                  <option key={a.id} value={a.id}>
                    #{a.id} — {a.condition_name} ({a.status})
                  </option>
                ))
              )}
            </select>
          </div>

          <button
            onClick={handleGeneratePdf}
            disabled={downloading || !selectedPatientId}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-iris-500 to-iris-600 hover:from-iris-400 hover:to-iris-500 text-white text-sm font-semibold shadow-md"
          >
            <FileDown className="w-4 h-4" />
            <span>{downloading ? 'Building PDF...' : 'Download PDF Report'}</span>
          </button>
        </div>

        {/* Report Preview Summary */}
        {selectedPatient && (
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-teal-600" />
                <h3 className="text-sm font-bold text-slate-900">
                  Report Contents Preview — {selectedPatient.patient_code}
                </h3>
              </div>
              <StatusBadge status={selectedPatient.assessment_status} />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-slate-700">
              <p>
                <strong>Patient:</strong> {selectedPatient.full_name} ({selectedPatient.age} yrs,{' '}
                {selectedPatient.gender})
              </p>
              <p>
                <strong>Partner:</strong> {selectedPatient.partner_name || 'N/A'}
              </p>
              <p>
                <strong>Condition Assessed:</strong>{' '}
                {selectedAssessment?.condition_name || selectedPatient.primary_condition_interest}
              </p>
              <p>
                <strong>Parental Genotypes:</strong>{' '}
                {selectedAssessment
                  ? `Mother ${selectedAssessment.mother_genotype} / Father ${selectedAssessment.father_genotype}`
                  : 'Pending'}
              </p>
            </div>
            {selectedAssessment && (
              <p className="text-xs text-slate-600 bg-white p-3 rounded-xl border border-slate-200">
                {selectedAssessment.result_summary}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
