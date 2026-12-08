import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, Dna, KeyRound, Lock, Mail, Sparkles } from 'lucide-react';
import { authAPI } from '../services/api';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const [showForgot, setShowForgot] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotMessage, setForgotMessage] = useState('');

  const navigate = useNavigate();

  const performLogin = async (loginEmail, loginPassword) => {
    setError('');
    setLoading(true);
    try {
      const res = await authAPI.login({ email: loginEmail, password: loginPassword });
      localStorage.setItem('genebridge_token', res.data.access_token);
      localStorage.setItem('genebridge_doctor', JSON.stringify(res.data.doctor));
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.detail || 'Login failed. Please verify your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    performLogin(email, password);
  };

  const handleDemoLogin = () => {
    setEmail('dr.sharma@genebridge.demo');
    setPassword('GeneBridge2026!');
    performLogin('dr.sharma@genebridge.demo', 'GeneBridge2026!');
  };

  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await authAPI.forgotPassword(forgotEmail || email);
      setForgotMessage(res.data.message);
    } catch {
      setForgotMessage('Unable to reach backend service.');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-navy-900 via-navy-800 to-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-4xl grid md:grid-cols-2 bg-white rounded-3xl shadow-2xl overflow-hidden">
        {/* Left Clinical Branding Panel */}
        <div className="bg-navy-900 text-white p-8 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-teal-500/20 border border-teal-400/40 flex items-center justify-center text-teal-400">
                <Dna className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-xl font-bold tracking-tight">GeneBridge AI</h1>
                <p className="text-xs text-teal-300">Ancestral Genetic Risk & CDS</p>
              </div>
            </div>

            <h2 className="mt-8 text-2xl font-bold leading-snug">
              AI-Powered Pre-Conception & Ancestral Genetic Decision Support
            </h2>
            <p className="mt-3 text-sm text-slate-300 leading-relaxed">
              Manage couples&apos; genetic records, visualize three-generation maternal and paternal
              family trees, run validated Mendelian risk calculations, and generate clinical
              summary reports.
            </p>
          </div>

          <div className="mt-8 rounded-2xl bg-navy-800 border border-slate-700 p-4 space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-teal-300">
              Seeded Demo Doctor Account
            </p>
            <p className="text-xs text-slate-200">
              Email: <span className="font-mono text-teal-200">dr.sharma@genebridge.demo</span>
            </p>
            <p className="text-xs text-slate-200">
              Password: <span className="font-mono text-teal-200">GeneBridge2026!</span>
            </p>
            <p className="text-[11px] text-slate-400 pt-1">
              Academic prototype authentication only. Do not enter real patient identifiers.
            </p>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="p-8 flex flex-col justify-center">
          {!showForgot ? (
            <>
              <h3 className="text-xl font-bold text-slate-900">Doctor Sign In</h3>
              <p className="text-sm text-slate-500 mt-1">
                Access the clinician portal to review patient assessments.
              </p>

              {error && (
                <div className="mt-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="button"
                onClick={handleDemoLogin}
                disabled={loading}
                className="mt-5 w-full py-2.5 px-4 rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200 text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
              >
                <Sparkles className="w-4 h-4 text-teal-600" />
                <span>One-Click Demo Doctor Login</span>
              </button>

              <div className="my-5 flex items-center gap-3 text-xs text-slate-400">
                <div className="flex-1 h-px bg-slate-200" />
                <span>or sign in with email</span>
                <div className="flex-1 h-px bg-slate-200" />
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Clinician Email
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="dr.sharma@genebridge.demo"
                      className="w-full pl-9 pr-3 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full pl-9 pr-3 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      setForgotMessage('');
                      setShowForgot(true);
                    }}
                    className="text-teal-600 hover:underline font-medium"
                  >
                    Forgot password?
                  </button>
                  <Link to="/register" className="text-sky-600 hover:underline font-medium">
                    Register clinician account
                  </Link>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-2.5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-sm font-semibold transition-colors disabled:opacity-60"
                >
                  {loading ? 'Signing in...' : 'Sign In'}
                </button>
              </form>
            </>
          ) : (
            <div>
              <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                <KeyRound className="w-5 h-5 text-teal-600" /> Reset Password (MVP)
              </h3>
              <p className="text-sm text-slate-500 mt-1">
                Enter your clinician email to inspect the academic prototype reset policy.
              </p>
              <form onSubmit={handleForgotSubmit} className="mt-5 space-y-4">
                <input
                  type="email"
                  required
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  placeholder="Enter clinician email"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500"
                />
                {forgotMessage && (
                  <div className="p-3 rounded-xl bg-sky-50 border border-sky-200 text-xs text-sky-900">
                    {forgotMessage}
                  </div>
                )}
                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="flex-1 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold"
                  >
                    Request Reset
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowForgot(false)}
                    className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-600 hover:bg-slate-50"
                  >
                    Back
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
