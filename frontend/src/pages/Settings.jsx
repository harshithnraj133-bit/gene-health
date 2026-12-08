import React, { useEffect, useState } from 'react';
import { CheckCircle2, Cpu, ShieldCheck, UserCog } from 'lucide-react';
import { authAPI } from '../services/api';

export default function Settings({ onDoctorUpdated }) {
  const [form, setForm] = useState({
    full_name: '',
    specialty: '',
    medical_license_id: '',
    clinic_name: '',
    phone: '',
  });
  const [email, setEmail] = useState('');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    authAPI.me().then((res) => {
      const d = res.data;
      setEmail(d.email);
      setForm({
        full_name: d.full_name || '',
        specialty: d.specialty || '',
        medical_license_id: d.medical_license_id || '',
        clinic_name: d.clinic_name || '',
        phone: d.phone || '',
      });
    });
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaved(false);
    const res = await authAPI.updateProfile(form);
    localStorage.setItem('genebridge_doctor', JSON.stringify(res.data));
    if (onDoctorUpdated) onDoctorUpdated(res.data);
    setSaved(true);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Doctor Profile &amp; System Settings</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Manage clinician profile details and review academic prototype architecture notices
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <form onSubmit={handleSave} className="lg:col-span-2 card-medical p-6 space-y-4">
          <div className="flex items-center gap-2 text-navy-900 font-bold text-sm">
            <UserCog className="w-4 h-4 text-teal-600" />
            <span>Clinician Profile</span>
          </div>

          {saved && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" /> Profile updated in SQLite.
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
              <input
                required
                value={form.full_name}
                onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Account Email (read-only)
              </label>
              <input
                disabled
                value={email}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-slate-100 text-slate-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Specialty</label>
              <input
                value={form.specialty}
                onChange={(e) => setForm({ ...form, specialty: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Demo License ID
              </label>
              <input
                value={form.medical_license_id}
                onChange={(e) => setForm({ ...form, medical_license_id: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Clinic Name</label>
              <input
                value={form.clinic_name}
                onChange={(e) => setForm({ ...form, clinic_name: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Phone</label>
              <input
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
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

        <div className="space-y-4">
          <div className="card-medical p-5 space-y-2">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <ShieldCheck className="w-4 h-4 text-teal-600" />
              <span>Security &amp; Prototype Scope</span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Passwords are salted and hashed with PBKDF2-HMAC-SHA256. Routes are protected with
              Bearer JWT tokens. This academic MVP uses synthetic records only and is not
              HIPAA/production certified.
            </p>
          </div>

          <div className="card-medical p-5 space-y-2">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <Cpu className="w-4 h-4 text-sky-600" />
              <span>Future Architecture Modules</span>
            </div>
            <ul className="text-xs text-slate-600 space-y-1.5 list-disc list-inside">
              <li>Huntington Disease (Autosomal Dominant)</li>
              <li>Hemophilia A &amp; DMD (X-Linked Recessive)</li>
              <li>ChromaDB Vector Store + Live LLM RAG</li>
              <li>Encrypted PHI Vault &amp; Audit Trails</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
