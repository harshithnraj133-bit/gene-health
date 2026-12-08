import React from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  Bot,
  Dna,
  FileCheck2,
  GitFork,
  ShieldCheck,
  Stethoscope,
  UserCheck,
} from 'lucide-react';

export default function Landing() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Top Bar */}
      <header className="bg-navy-900 text-white border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-teal-500/20 border border-teal-400/40 flex items-center justify-center text-teal-400">
              <Dna className="w-5 h-5" />
            </div>
            <div>
              <span className="font-bold text-lg tracking-tight">GeneBridge AI</span>
              <span className="ml-2 text-xs px-2 py-0.5 rounded-full bg-teal-500/20 text-teal-300 border border-teal-400/30">
                Academic Prototype
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/login"
              className="px-4 py-2 rounded-xl text-sm font-medium text-slate-200 hover:text-white hover:bg-navy-800"
            >
              Sign In
            </Link>
            <Link
              to="/register"
              className="px-4 py-2 rounded-xl text-sm font-semibold bg-teal-600 hover:bg-teal-500 text-white"
            >
              Create Account
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="bg-gradient-to-br from-navy-900 via-navy-800 to-slate-900 text-white py-16 px-6">
        <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-10 items-center">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-teal-300">
              Pre-Conception Hereditary Risk &amp; Clinical Decision Support
            </p>
            <h1 className="mt-3 text-4xl font-bold leading-tight">
              Evidence-Grounded Ancestral Genetic Risk Assessment for Patients &amp; Clinicians
            </h1>
            <p className="mt-4 text-slate-300 text-base leading-relaxed">
              GeneBridge AI combines validated Mendelian inheritance models (Autosomal Recessive,
              Autosomal Dominant, and X-Linked Recessive), three-generation React Flow pedigree
              visualization, ChromaDB medical retrieval, and consent-controlled portals.
            </p>

            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                to="/login"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-semibold text-sm shadow-lg"
              >
                <Stethoscope className="w-4 h-4" />
                <span>Clinician Portal Login</span>
              </Link>
              <Link
                to="/login?role=patient"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-semibold text-sm"
              >
                <UserCheck className="w-4 h-4" />
                <span>Patient Portal Login</span>
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {[
              {
                icon: Activity,
                title: 'Validated Mendelian Engine',
                desc: '6 hereditary conditions across AR, AD, and X-Linked models with strict Unknown guardrails.',
              },
              {
                icon: GitFork,
                title: '3-Gen Pedigree Flow',
                desc: 'Interactive React Flow maternal & paternal family trees without inferring carrier status.',
              },
              {
                icon: Bot,
                title: 'ChromaDB RAG Assistant',
                desc: 'Grounded in NIH MedlinePlus Genetics citations with de-identified context.',
              },
              {
                icon: ShieldCheck,
                title: 'Consent & AES-256-GCM',
                desc: 'Patient-controlled doctor access, role-based security, and immutable audit logs.',
              },
            ].map(({ icon: Icon, title, desc }) => (
              <div
                key={title}
                className="rounded-2xl bg-white/5 border border-white/10 p-5 backdrop-blur"
              >
                <Icon className="w-6 h-6 text-teal-400" />
                <h3 className="mt-3 font-bold text-sm text-white">{title}</h3>
                <p className="mt-1.5 text-xs text-slate-300 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Disclaimer Footer */}
      <section className="max-w-6xl mx-auto px-6 py-10">
        <div className="rounded-2xl bg-amber-50 border border-amber-200 p-5 flex items-start gap-3 text-sm text-amber-900">
          <FileCheck2 className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
          <div>
            <strong>Educational Decision-Support Prototype:</strong> GeneBridge AI uses synthetic
            patient records and public-domain medical references only. It is not a clinically
            validated diagnostic system, and all outputs require qualified clinical review.
          </div>
        </div>
      </section>
    </div>
  );
}
