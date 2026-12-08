import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bot,
  CheckCircle2,
  Dna,
  FileDown,
  FileUp,
  GitFork,
  LogOut,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import FamilyTree from '../components/FamilyTree';
import StatusBadge from '../components/StatusBadge';
import ChatInterface from '../components/ChatInterface';
import { assistantAPI, patientPortalAPI, reportsAPI } from '../services/api';

const TABS = [
  { id: 'overview', label: 'Overview & Results', icon: UserCheck },
  { id: 'profile', label: 'Profile & Partner', icon: Dna },
  { id: 'family', label: 'Family Tree', icon: GitFork },
  { id: 'consent', label: 'Consent & Uploads', icon: ShieldCheck },
  { id: 'assistant', label: 'Clinical Q&A', icon: Bot },
];

export default function PatientPortal() {
  const [tab, setTab] = useState('overview');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState('');
  const navigate = useNavigate();

  const [profileForm, setProfileForm] = useState({});
  const [familyForm, setFamilyForm] = useState({
    name: '',
    relationship_type: 'Maternal Aunt',
    lineage: 'maternal',
    generation: 2,
    known_condition: 'None reported',
    genetic_status: 'unknown',
    notes: '',
  });
  const [uploadForm, setUploadForm] = useState({
    title: '',
    file_name: 'synthetic_carrier_report.txt',
    file_type: 'txt',
    summary_text: '',
  });
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content:
        'Welcome to your GeneBridge AI Patient Assistant. Ask about inheritance patterns, carrier status, or pre-conception screening. All responses are grounded in public medical references and require review by your clinician.',
      citations: [],
    },
  ]);
  const [chatLoading, setChatLoading] = useState(false);

  const loadDashboard = async () => {
    setLoading(true);
    try {
      const res = await patientPortalAPI.dashboard();
      setData(res.data);
      const p = res.data.patient;
      setProfileForm({
        age: p.age,
        gender: p.gender,
        contact_phone: p.contact_phone || '',
        partner_name: p.partner_name || '',
        partner_age: p.partner_age || '',
        partner_gender: p.partner_gender || 'Male',
        partner_medical_history: p.partner_medical_history || '',
        carrier_status: p.carrier_status || 'unknown',
        partner_carrier_status: p.partner_carrier_status || 'unknown',
        family_history: p.family_history || '',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  const handleLogout = () => {
    localStorage.removeItem('genebridge_token');
    localStorage.removeItem('genebridge_role');
    localStorage.removeItem('genebridge_patient_account');
    navigate('/login?role=patient');
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    await patientPortalAPI.updateProfile({
      ...profileForm,
      age: Number(profileForm.age),
      partner_age: profileForm.partner_age ? Number(profileForm.partner_age) : null,
    });
    await loadDashboard();
    showToast('Personal & partner genetic profile updated.');
  };

  const handleAddFamily = async (e) => {
    e.preventDefault();
    await patientPortalAPI.addFamilyMember({
      ...familyForm,
      generation: Number(familyForm.generation),
    });
    setFamilyForm({
      name: '',
      relationship_type: 'Maternal Aunt',
      lineage: 'maternal',
      generation: 2,
      known_condition: 'None reported',
      genetic_status: 'unknown',
      notes: '',
    });
    await loadDashboard();
    showToast('Family member added to your 3-generation tree.');
  };

  const handleConsentToggle = async (doctorId, nextStatus) => {
    await patientPortalAPI.updateConsent({ doctor_id: doctorId, status: nextStatus });
    await loadDashboard();
    showToast(`Clinician consent ${nextStatus}.`);
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    await patientPortalAPI.uploadReport(uploadForm);
    setUploadForm({
      title: '',
      file_name: 'synthetic_carrier_report.txt',
      file_type: 'txt',
      summary_text: '',
    });
    await loadDashboard();
    showToast('Synthetic report uploaded and encrypted (AES-256-GCM).');
  };

  const handleDownloadPdf = async () => {
    if (!data?.patient) return;
    const res = await reportsAPI.generatePdf({ patient_id: data.patient.id });
    const blob = new Blob([res.data], { type: 'application/pdf' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `GeneBridge_Assessment_${data.patient.patient_code}.pdf`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const handleSendChat = async (question) => {
    setMessages((prev) => [...prev, { role: 'user', content: question }]);
    setChatLoading(true);
    try {
      const res = await assistantAPI.query({
        patient_id: data?.patient?.id,
        question,
      });
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: res.data.answer, citations: res.data.citations },
      ]);
    } finally {
      setChatLoading(false);
    }
  };

  if (loading || !data) {
    return <div className="min-h-screen flex items-center justify-center text-sm text-slate-500">Loading Patient Portal...</div>;
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-navy-900 text-white px-6 py-4">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-teal-500/20 border border-teal-400/40 flex items-center justify-center text-teal-400">
              <Dna className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-bold text-base">GeneBridge AI — Patient Portal</h1>
              <p className="text-xs text-teal-300">
                {data.patient.full_name} ({data.patient.patient_code}) • Synthetic Academic Profile
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleDownloadPdf}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-xs font-semibold"
            >
              <FileDown className="w-4 h-4" /> Download My Report
            </button>
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-medium"
            >
              <LogOut className="w-4 h-4" /> Logout
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {toast && (
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" /> {toast}
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-colors ${
                tab === id
                  ? 'bg-navy-900 text-white'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              <Icon className="w-4 h-4" /> {label}
            </button>
          ))}
        </div>

        {/* Tab 1: Overview & Doctor-Reviewed Results */}
        {tab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="card-medical p-5 space-y-3">
              <h2 className="text-base font-bold text-slate-900">Doctor-Reviewed Assessments</h2>
              {data.assessments.length === 0 ? (
                <p className="text-xs text-slate-500">No genetic assessments logged yet.</p>
              ) : (
                data.assessments.map((a) => (
                  <div key={a.id} className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-sm text-slate-900">{a.condition_name}</span>
                      <StatusBadge status={a.status} />
                    </div>
                    <p className="text-xs text-slate-600">{a.result_summary}</p>
                    {a.affected_probability !== null && (
                      <div className="flex flex-wrap gap-2 text-[11px] font-semibold">
                        <span className="px-2 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200">
                          Affected: {a.affected_probability}%
                        </span>
                        <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200">
                          Carrier: {a.carrier_probability}%
                        </span>
                        <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                          Non-Carrier: {a.unaffected_non_carrier_probability}%
                        </span>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>

            <div className="card-medical p-5 space-y-3">
              <h2 className="text-base font-bold text-slate-900">Clinician Review Notes</h2>
              {data.clinical_notes.length === 0 ? (
                <p className="text-xs text-slate-500">No clinician notes added yet.</p>
              ) : (
                data.clinical_notes.map((n) => (
                  <div key={n.id} className="p-4 rounded-xl bg-teal-50/60 border border-teal-200 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-teal-900 capitalize">
                        {n.screening_stage.replaceAll('_', ' ')}
                      </span>
                      <span className="text-[11px] px-2 py-0.5 rounded-full bg-white border border-teal-200 text-teal-800 font-semibold">
                        {n.review_status}
                      </span>
                    </div>
                    <p className="text-xs text-slate-700 leading-relaxed">{n.note_text}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* Tab 2: Personal & Partner Profile */}
        {tab === 'profile' && (
          <form onSubmit={handleSaveProfile} className="card-medical p-6 space-y-4">
            <h2 className="text-base font-bold text-slate-900">Personal &amp; Partner Genetic Intake</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Your Age</label>
                <input
                  type="number"
                  value={profileForm.age || ''}
                  onChange={(e) => setProfileForm({ ...profileForm, age: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Partner Name</label>
                <input
                  value={profileForm.partner_name || ''}
                  onChange={(e) => setProfileForm({ ...profileForm, partner_name: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Synthetic Phone
                </label>
                <input
                  value={profileForm.contact_phone || ''}
                  onChange={(e) => setProfileForm({ ...profileForm, contact_phone: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
                />
              </div>
              <div className="md:col-span-3">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Family History Notes
                </label>
                <textarea
                  rows={2}
                  value={profileForm.family_history || ''}
                  onChange={(e) => setProfileForm({ ...profileForm, family_history: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
                />
              </div>
            </div>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold"
            >
              Save Profile Changes
            </button>
          </form>
        )}

        {/* Tab 3: Interactive Family Tree */}
        {tab === 'family' && (
          <div className="space-y-6">
            <div className="card-medical p-5">
              <FamilyTree members={data.family_members} />
            </div>
            <form onSubmit={handleAddFamily} className="card-medical p-5 space-y-4">
              <h3 className="text-sm font-bold text-slate-900">Add Family History Member</h3>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                <input
                  required
                  placeholder="Relative Name"
                  value={familyForm.name}
                  onChange={(e) => setFamilyForm({ ...familyForm, name: e.target.value })}
                  className="px-3 py-2 text-sm border border-slate-200 rounded-xl"
                />
                <input
                  required
                  placeholder="Relationship"
                  value={familyForm.relationship_type}
                  onChange={(e) =>
                    setFamilyForm({ ...familyForm, relationship_type: e.target.value })
                  }
                  className="px-3 py-2 text-sm border border-slate-200 rounded-xl"
                />
                <select
                  value={familyForm.lineage}
                  onChange={(e) => setFamilyForm({ ...familyForm, lineage: e.target.value })}
                  className="px-3 py-2 text-sm border border-slate-200 rounded-xl"
                >
                  <option value="maternal">Maternal</option>
                  <option value="paternal">Paternal</option>
                </select>
                <select
                  value={familyForm.genetic_status}
                  onChange={(e) => setFamilyForm({ ...familyForm, genetic_status: e.target.value })}
                  className="px-3 py-2 text-sm border border-slate-200 rounded-xl"
                >
                  <option value="unknown">Unknown Status</option>
                  <option value="no_known_condition">No Known Condition</option>
                  <option value="confirmed_carrier">Confirmed Carrier</option>
                  <option value="affected">Affected</option>
                </select>
              </div>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-teal-600 text-white text-xs font-semibold"
              >
                Add Relative
              </button>
            </form>
          </div>
        )}

        {/* Tab 4: Consent Management & Synthetic Uploads */}
        {tab === 'consent' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="card-medical p-5 space-y-4">
              <h2 className="text-base font-bold text-slate-900">Consent-Based Doctor Access</h2>
              <p className="text-xs text-slate-500">
                Grant or revoke access for clinicians to view your genetic profile, family tree, and reports.
              </p>
              {data.consents.map((c) => (
                <div
                  key={c.doctor_id}
                  className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-sm font-bold text-slate-900">{c.doctor_name}</p>
                    <p className="text-xs text-slate-500">{c.specialty} • {c.clinic_name}</p>
                    <span
                      className={`inline-block mt-1 px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                        c.status === 'granted'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      Status: {c.status}
                    </span>
                  </div>
                  <div className="flex gap-2">
                    {c.status !== 'granted' ? (
                      <button
                        onClick={() => handleConsentToggle(c.doctor_id, 'granted')}
                        className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold"
                      >
                        Grant Access
                      </button>
                    ) : (
                      <button
                        onClick={() => handleConsentToggle(c.doctor_id, 'revoked')}
                        className="px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-semibold"
                      >
                        Revoke Access
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="card-medical p-5 space-y-4">
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <FileUp className="w-4 h-4 text-teal-600" /> Upload Synthetic Lab Report Summary
              </h2>
              <form onSubmit={handleUpload} className="space-y-3">
                <input
                  required
                  placeholder="Report Title (synthetic)"
                  value={uploadForm.title}
                  onChange={(e) => setUploadForm({ ...uploadForm, title: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
                />
                <textarea
                  required
                  rows={3}
                  placeholder="Paste synthetic lab report summary (stored encrypted with AES-256-GCM)..."
                  value={uploadForm.summary_text}
                  onChange={(e) => setUploadForm({ ...uploadForm, summary_text: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-navy-900 text-white text-xs font-semibold"
                >
                  Save Encrypted Summary
                </button>
              </form>
              <div className="space-y-2 pt-2 border-t border-slate-200">
                {data.uploaded_reports.map((u) => (
                  <div key={u.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                    <p className="font-bold text-slate-900">{u.title}</p>
                    <p className="text-slate-600 mt-1">{u.summary_text}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Tab 5: Patient RAG Assistant */}
        {tab === 'assistant' && (
          <ChatInterface
            messages={messages}
            suggestedQuestions={[
              'Explain the possible inheritance risk.',
              'What information is missing?',
              'Explain the difference between carrier and affected status.',
            ]}
            onSendMessage={handleSendChat}
            loading={chatLoading}
          />
        )}
      </main>
    </div>
  );
}
