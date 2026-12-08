import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AlertCircle, Dna, Stethoscope, UserCheck } from 'lucide-react';
import { authAPI, patientPortalAPI } from '../services/api';

export default function Register() {
  const [searchParams] = useSearchParams();
  const [role, setRole] = useState(
    searchParams.get('role') === 'patient' ? 'patient' : 'doctor'
  );
  const [form, setForm] = useState({
    full_name: '',
    email: '',
    password: '',
    specialty: 'Clinical Genetics & Pre-Conception Care',
    medical_license_id: '',
    clinic_name: 'GeneBridge Academic Genetics Center',
    age: 29,
    gender: 'Female',
    primary_condition_interest: 'beta_thalassemia',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (role === 'patient') {
        const res = await patientPortalAPI.register({
          full_name: form.full_name,
          email: form.email,
          password: form.password,
          age: Number(form.age),
          gender: form.gender,
          primary_condition_interest: form.primary_condition_interest,
        });
        localStorage.setItem('genebridge_token', res.data.access_token);
        localStorage.setItem('genebridge_role', 'patient');
        localStorage.setItem('genebridge_patient_account', JSON.stringify(res.data.account));
        localStorage.removeItem('genebridge_doctor');
        navigate('/patient-portal');
      } else {
        const res = await authAPI.register(form);
        localStorage.setItem('genebridge_token', res.data.access_token);
        localStorage.setItem('genebridge_role', 'doctor');
        localStorage.setItem('genebridge_doctor', JSON.stringify(res.data.doctor));
        localStorage.removeItem('genebridge_patient_account');
        navigate('/');
      }
    } catch (err) {
      setError(err.response?.data?.detail || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-navy-900 via-navy-800 to-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-lg bg-white rounded-3xl shadow-2xl p-8">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-xl bg-teal-50 border border-teal-200 flex items-center justify-center text-teal-600">
            <Dna className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">Account Registration</h1>
            <p className="text-xs text-slate-500">Create a synthetic GeneBridge AI portal account</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-slate-100 mb-5">
          <button
            type="button"
            onClick={() => setRole('doctor')}
            className={`py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 ${
              role === 'doctor' ? 'bg-navy-900 text-white' : 'text-slate-600'
            }`}
          >
            <Stethoscope className="w-3.5 h-3.5" /> Doctor Account
          </button>
          <button
            type="button"
            onClick={() => setRole('patient')}
            className={`py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 ${
              role === 'patient' ? 'bg-teal-600 text-white' : 'text-slate-600'
            }`}
          >
            <UserCheck className="w-3.5 h-3.5" /> Patient Account
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
            <input
              required
              value={form.full_name}
              onChange={(e) => setForm({ ...form, full_name: e.target.value })}
              placeholder={role === 'patient' ? 'Jordan Taylor (Synthetic)' : 'Dr. Alex Rivera'}
              className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Email</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="user@example.org"
              className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Password (min 6 chars)
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl"
            />
          </div>

          {role === 'doctor' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Demo License ID
                </label>
                <input
                  value={form.medical_license_id}
                  onChange={(e) => setForm({ ...form, medical_license_id: e.target.value })}
                  placeholder="DEMO-MED-102"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Specialty</label>
                <input
                  value={form.specialty}
                  onChange={(e) => setForm({ ...form, specialty: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl"
                />
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Age</label>
                <input
                  type="number"
                  min={18}
                  max={100}
                  value={form.age}
                  onChange={(e) => setForm({ ...form, age: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Gender</label>
                <select
                  value={form.gender}
                  onChange={(e) => setForm({ ...form, gender: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl"
                >
                  <option>Female</option>
                  <option>Male</option>
                  <option>Other</option>
                </select>
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold transition-colors disabled:opacity-60"
          >
            {loading ? 'Creating Account...' : 'Register & Enter Portal'}
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-slate-500">
          Already have an account?{' '}
          <Link to={`/login?role=${role}`} className="text-teal-600 font-semibold hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
