import React from 'react';

const getCellStyle = (genotype = '', phenotype = '') => {
  const p = phenotype.toLowerCase();
  if (p.includes('affected')) {
    return 'bg-rose-50 border-rose-200 text-rose-900';
  }
  if (p.includes('carrier')) {
    return 'bg-amber-50 border-amber-200 text-amber-900';
  }
  if (p.includes('unaffected')) {
    return 'bg-emerald-50 border-emerald-200 text-emerald-900';
  }
  if (genotype === 'aa' || genotype === 'DD' || genotype === 'Dd') {
    return 'bg-rose-50 border-rose-200 text-rose-900';
  }
  if (genotype === 'Aa') {
    return 'bg-amber-50 border-amber-200 text-amber-900';
  }
  return 'bg-emerald-50 border-emerald-200 text-emerald-900';
};

export default function PunnettSquare({
  punnettSquare = [],
  maternalAlleles = [],
  paternalAlleles = [],
  motherGenotype = '',
  fatherGenotype = '',
}) {
  if (!punnettSquare || punnettSquare.length !== 2) {
    return null;
  }

  return (
    <div className="bg-slate-50 rounded-2xl border border-slate-200 p-5">
      <div className="flex items-center justify-between mb-4">
        <h4 className="text-sm font-bold text-slate-800">Visual Punnett Square</h4>
        <span className="text-xs text-slate-500">
          Mother ({motherGenotype}) × Father ({fatherGenotype})
        </span>
      </div>

      <div className="grid grid-cols-3 gap-2.5 max-w-xl mx-auto">
        <div className="flex items-center justify-center rounded-xl bg-navy-900 text-white text-xs font-semibold p-3 text-center">
          Mother \ Father
        </div>
        {paternalAlleles.map((allele, idx) => (
          <div
            key={`p-${idx}`}
            className="flex flex-col items-center justify-center rounded-xl bg-sky-100 border border-sky-200 text-sky-900 p-3"
          >
            <span className="text-[11px] uppercase font-semibold text-sky-700">Father Allele</span>
            <span className="text-lg font-bold">{allele}</span>
          </div>
        ))}

        {punnettSquare.map((row, rIdx) => (
          <React.Fragment key={`row-${rIdx}`}>
            <div className="flex flex-col items-center justify-center rounded-xl bg-teal-100 border border-teal-200 text-teal-900 p-3">
              <span className="text-[11px] uppercase font-semibold text-teal-700">Mother Allele</span>
              <span className="text-lg font-bold">{maternalAlleles[rIdx]}</span>
            </div>
            {row.map((cell, cIdx) => (
              <div
                key={`cell-${rIdx}-${cIdx}`}
                className={`rounded-xl border p-3.5 text-center transition-transform hover:scale-[1.02] ${getCellStyle(
                  cell.genotype,
                  cell.phenotype
                )}`}
              >
                <div className="text-lg font-bold tracking-tight">{cell.genotype}</div>
                <div className="text-xs font-semibold mt-1">{cell.phenotype}</div>
                <div className="text-[11px] opacity-80 mt-0.5">{cell.probability_percent}%</div>
              </div>
            ))}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
}
