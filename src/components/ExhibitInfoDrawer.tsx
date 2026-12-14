import React from 'react';
import { ArrowLeft, Bookmark, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { Exhibit, getDepartmentById } from '../data/catalog';

interface ExhibitInfoDrawerProps {
  exhibit: Exhibit;
  isFavorite: boolean;
  onToggleFavorite: (id: string) => void;
  onBackToHall: () => void;
  onPrevExhibit: () => void;
  onNextExhibit: () => void;
}

export const ExhibitInfoDrawer: React.FC<ExhibitInfoDrawerProps> = ({
  exhibit,
  isFavorite,
  onToggleFavorite,
  onBackToHall,
  onPrevExhibit,
  onNextExhibit,
}) => {
  const dept = getDepartmentById(exhibit.departmentId);

  return (
    <aside
      aria-label="Eksponat ma'lumotlari"
      className="fixed z-30 right-4 top-20 bottom-28 w-[calc(100vw-2rem)] sm:w-96 bg-white/95 border border-slate-300 rounded-xl shadow-xl flex flex-col overflow-hidden pointer-events-auto"
    >
      {/* Header bar */}
      <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-2 bg-slate-50">
        <button
          type="button"
          onClick={onBackToHall}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 hover:text-slate-950 transition-colors whitespace-nowrap"
        >
          <ArrowLeft size={15} />
          Zalga qaytish
        </button>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onPrevExhibit}
            aria-label="Oldingi eksponat"
            className="p-1.5 rounded-md border border-slate-200 bg-white text-slate-600 hover:text-slate-900"
          >
            <ChevronLeft size={15} />
          </button>
          <button
            type="button"
            onClick={onNextExhibit}
            aria-label="Keyingi eksponat"
            className="p-1.5 rounded-md border border-slate-200 bg-white text-slate-600 hover:text-slate-900"
          >
            <ChevronRight size={15} />
          </button>
          <button
            type="button"
            onClick={onBackToHall}
            aria-label="Panelni yopish"
            className="p-1.5 rounded-md border border-slate-200 bg-white text-slate-600 hover:text-slate-900"
          >
            <X size={15} />
          </button>
        </div>
      </div>

      {/* Scrollable Museum Accession Content */}
      <div className="p-5 overflow-y-auto space-y-5 flex-1">
        <div>
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span className="font-mono-tabular">{exhibit.accessionNumber}</span>
            <span aria-hidden="true">·</span>
            <span>{dept.shortName}</span>
          </div>
          <h2 className="font-display text-3xl font-semibold text-slate-900 leading-tight mt-1">
            {exhibit.title}
          </h2>
          <p className="text-xs text-slate-600 mt-1">{exhibit.subtitle}</p>
        </div>

        <div className="flex items-center justify-between gap-3 py-2 border-y border-slate-200 text-xs text-slate-600">
          <div>
            <span className="text-slate-400">Davr: </span>
            <span className="font-medium text-slate-800">{exhibit.eraOrYear}</span>
          </div>
          <button
            type="button"
            onClick={() => onToggleFavorite(exhibit.id)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              isFavorite
                ? 'bg-blue-900 text-white border-blue-900'
                : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
            }`}
          >
            <Bookmark size={13} fill={isFavorite ? 'currentColor' : 'none'} />
            {isFavorite ? 'Saqlangan' : 'Saqlash'}
          </button>
        </div>

        <p className="text-sm text-slate-700 leading-relaxed">{exhibit.description}</p>

        {/* Technical Specs */}
        <dl className="divide-y divide-slate-200 border-y border-slate-200">
          <div className="py-2.5 flex justify-between gap-3 text-xs">
            <dt className="text-slate-500">Manba / Muallif</dt>
            <dd className="font-medium text-slate-900 text-right">{exhibit.origin}</dd>
          </div>
          {exhibit.specs.map((spec) => (
            <div key={spec.label} className="py-2.5 flex justify-between gap-3 text-xs">
              <dt className="text-slate-500">{spec.label}</dt>
              <dd className="font-medium text-slate-900 text-right tabular-nums">{spec.value}</dd>
            </div>
          ))}
        </dl>

        {/* Interesting Facts */}
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2.5">
            Qiziqarli faktlar
          </h3>
          <ul className="space-y-2.5">
            {exhibit.facts.map((fact, idx) => (
              <li key={idx} className="text-xs text-slate-700 leading-relaxed flex gap-2.5">
                <span className="font-mono-tabular text-blue-900 font-semibold shrink-0">
                  0{idx + 1}
                </span>
                <span>{fact}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Footer gesture hint */}
      <div className="px-5 py-2.5 bg-slate-50 border-t border-slate-200 text-[11px] text-slate-500">
        360° aylantirish uchun torting · Yaqinlashtirish uchun skroll yoki ikki barmoq bilan chimding
      </div>
    </aside>
  );
};
