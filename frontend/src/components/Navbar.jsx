import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, Calendar, Menu, Search, UserCheck } from 'lucide-react';
import { patientsAPI } from '../services/api';

export default function Navbar({ onOpenSidebar, doctor }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [showAlerts, setShowAlerts] = useState(false);
  const [reviewAlerts, setReviewAlerts] = useState([]);
  const navigate = useNavigate();

  const todayFormatted = new Date().toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  useEffect(() => {
    patientsAPI
      .list()
      .then((res) => {
        const flagged = (res.data || []).filter(
          (p) => p.assessment_status === 'Requires Review' || p.assessment_status === 'Pending Testing'
        );
        setReviewAlerts(flagged);
      })
      .catch(() => {});
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      navigate(`/patients?q=${encodeURIComponent(searchTerm.trim())}`);
    } else {
      navigate('/patients');
    }
  };

  return (
    <header className="sticky top-0 z-20 bg-white/95 backdrop-blur border-b border-slate-200 px-4 lg:px-8 py-3">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 flex-1 max-w-md">
          <button
            onClick={onOpenSidebar}
            className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
            aria-label="Open menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          <form onSubmit={handleSearchSubmit} className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search patients by ID, name, or partner..."
              className="w-full pl-9 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500"
            />
          </form>
        </div>

        <div className="flex items-center gap-3 sm:gap-5">
          <div className="hidden md:flex items-center gap-2 text-xs font-medium text-slate-500 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200">
            <Calendar className="w-3.5 h-3.5 text-teal-600" />
            <span>{todayFormatted}</span>
          </div>

          {/* Notifications Dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowAlerts((prev) => !prev)}
              className="relative p-2 rounded-xl text-slate-600 hover:bg-slate-100 border border-transparent hover:border-slate-200"
              aria-label="Notifications"
            >
              <Bell className="w-5 h-5" />
              {reviewAlerts.length > 0 && (
                <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-amber-500" />
              )}
            </button>

            {showAlerts && (
              <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-lg border border-slate-200 p-4 z-50">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Cases Requiring Review ({reviewAlerts.length})
                  </h4>
                  <button
                    onClick={() => setShowAlerts(false)}
                    className="text-xs text-teal-600 hover:underline"
                  >
                    Close
                  </button>
                </div>
                {reviewAlerts.length === 0 ? (
                  <p className="text-xs text-slate-500 py-2">All patient records are up to date.</p>
                ) : (
                  <div className="space-y-2 max-h-60 overflow-y-auto">
                    {reviewAlerts.map((p) => (
                      <button
                        key={p.id}
                        onClick={() => {
                          setShowAlerts(false);
                          navigate(`/patients/${p.id}`);
                        }}
                        className="w-full text-left p-2.5 rounded-xl bg-amber-50/70 hover:bg-amber-100/70 border border-amber-200/70 transition-colors"
                      >
                        <p className="text-xs font-semibold text-slate-800">
                          {p.full_name} ({p.patient_code})
                        </p>
                        <p className="text-[11px] text-amber-800 mt-0.5">
                          {p.unknown_genetic_status || p.assessment_status}
                        </p>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Doctor Profile Chip */}
          <button
            onClick={() => navigate('/settings')}
            className="flex items-center gap-2.5 pl-2 pr-3 py-1.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 transition-colors"
          >
            <div className="w-7 h-7 rounded-lg bg-navy-900 text-teal-300 flex items-center justify-center">
              <UserCheck className="w-4 h-4" />
            </div>
            <div className="hidden sm:block text-left">
              <p className="text-xs font-semibold text-slate-800 leading-tight">
                {doctor?.full_name || 'Clinician'}
              </p>
              <p className="text-[11px] text-slate-500 leading-tight">
                {doctor?.is_demo ? 'Demo Doctor' : doctor?.specialty || 'Genetics'}
              </p>
            </div>
          </button>
        </div>
      </div>
    </header>
  );
}
