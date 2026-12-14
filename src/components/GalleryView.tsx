import React, { useMemo, useState } from 'react';
import { ArrowRight, Bookmark, Box, Search, X } from 'lucide-react';
import {
  DEPARTMENTS,
  DepartmentId,
  EXHIBITS,
  Exhibit,
  getDepartmentById,
} from '../data/catalog';
import { ExhibitSchematic } from './ExhibitSchematic';

interface GalleryViewProps {
  favorites: string[];
  onToggleFavorite: (id: string) => void;
  onInspectIn3D: (exhibit: Exhibit) => void;
  initialFilterFavorites?: boolean;
}

export const GalleryView: React.FC<GalleryViewProps> = ({
  favorites,
  onToggleFavorite,
  onInspectIn3D,
  initialFilterFavorites = false,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<DepartmentId | 'all' | 'favorites'>(
    initialFilterFavorites ? 'favorites' : 'all',
  );
  const [detailModalExhibit, setDetailModalExhibit] = useState<Exhibit | null>(null);

  React.useEffect(() => {
    setSelectedCategory(initialFilterFavorites ? 'favorites' : 'all');
  }, [initialFilterFavorites]);

  const filteredExhibits = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return EXHIBITS.filter((item) => {
      if (selectedCategory === 'favorites' && !favorites.includes(item.id)) {
        return false;
      }
      if (
        selectedCategory !== 'all' &&
        selectedCategory !== 'favorites' &&
        item.departmentId !== selectedCategory
      ) {
        return false;
      }
      if (!q) return true;
      const dept = getDepartmentById(item.departmentId);
      return (
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.accessionNumber.toLowerCase().includes(q) ||
        dept.name.toLowerCase().includes(q)
      );
    });
  }, [searchQuery, selectedCategory, favorites]);

  return (
    <section className="min-h-screen bg-[#f4f6f9] pt-24 pb-20 px-4 sm:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Editorial Catalog Header */}
        <div className="border-b border-slate-300 pb-8 mb-8">
          <p className="text-xs tracking-widest uppercase text-slate-500 font-medium mb-2">
            Raqamli Arxiv · {EXHIBITS.length} ta eksponat · {DEPARTMENTS.length} ta bo‘lim
          </p>
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div>
              <h1 className="font-display text-4xl sm:text-5xl font-semibold text-slate-900 tracking-tight">
                Eksponatlar Galereyasi
              </h1>
              <p className="text-slate-600 mt-2 max-w-2xl leading-relaxed">
                Muzey kolleksiyasidagi barcha ilmiy va texnologik obyektlarni bo‘limlar bo‘yicha
                saralang, sevimlilarga saqlang va istalganini real vaqt 3D zalida ko‘ring.
              </p>
            </div>

            {/* Working Live Search Input */}
            <div className="relative w-full lg:w-88 shrink-0">
              <Search
                size={17}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Eksponat nomi yoki kodini qidiring..."
                aria-label="Eksponatlarni qidirish"
                className="w-full pl-10 pr-9 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-900"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Qidiruvni tozalash"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700"
                >
                  <X size={15} />
                </button>
              )}
            </div>
          </div>

          {/* Category Filter Segmented Bar */}
          <div className="mt-6 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              className={`px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                selectedCategory === 'all'
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
              }`}
            >
              Barchasi ({EXHIBITS.length})
            </button>
            {DEPARTMENTS.map((dept) => (
              <button
                key={dept.id}
                type="button"
                onClick={() => setSelectedCategory(dept.id)}
                className={`px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                  selectedCategory === dept.id
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                }`}
              >
                {dept.indexLabel}. {dept.shortName}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setSelectedCategory('favorites')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                selectedCategory === 'favorites'
                  ? 'bg-blue-900 text-white border-blue-900'
                  : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
              }`}
            >
              <Bookmark size={14} />
              Sevimlilar ({favorites.length})
            </button>
          </div>
        </div>

        {/* Empty State */}
        {filteredExhibits.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl py-16 px-6 text-center">
            <p className="font-display text-2xl text-slate-900 font-medium">
              {selectedCategory === 'favorites'
                ? 'Hozircha sevimli eksponatlar tanlanmagan'
                : 'Qidiruv bo‘yicha eksponat topilmadi'}
            </p>
            <p className="text-sm text-slate-500 mt-2 max-w-md mx-auto">
              {selectedCategory === 'favorites'
                ? '3D zalda yoki galereyada eksponat kartasidagi saqlash tugmasini bosing.'
                : 'Boshqa kalit so‘z kiriting yoki barcha bo‘limlar filtrini tanlang.'}
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('all');
              }}
              className="mt-5 px-4 py-2 text-xs font-medium bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors"
            >
              Barcha eksponatlarni ko‘rsatish
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredExhibits.map((exhibit) => {
              const dept = getDepartmentById(exhibit.departmentId);
              const isFav = favorites.includes(exhibit.id);
              return (
                <article
                  key={exhibit.id}
                  className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col transition-shadow hover:shadow-md"
                >
                  {/* Blueprint Schematic Thumbnail */}
                  <div className="relative h-44 border-b border-slate-200 overflow-hidden">
                    <ExhibitSchematic schematicId={exhibit.schematicId} accentHex={dept.accentHex} />
                    <button
                      type="button"
                      onClick={() => onToggleFavorite(exhibit.id)}
                      aria-label={isFav ? 'Sevimlilardan olib tashlash' : 'Sevimlilarga saqlash'}
                      className={`absolute top-3 right-3 p-2 rounded-lg border transition-colors ${
                        isFav
                          ? 'bg-blue-900 text-white border-blue-900'
                          : 'bg-white text-slate-600 border-slate-300 hover:text-slate-900'
                      }`}
                    >
                      <Bookmark size={15} fill={isFav ? 'currentColor' : 'none'} />
                    </button>
                  </div>

                  {/* Card Content */}
                  <div className="p-5 flex-1 flex flex-col">
                    <div className="flex items-center gap-2 text-xs text-slate-500 font-mono-tabular mb-1.5">
                      <span>{exhibit.accessionNumber}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-sans truncate">{dept.shortName}</span>
                    </div>

                    <h2 className="font-display text-2xl font-semibold text-slate-900 leading-snug">
                      {exhibit.title}
                    </h2>
                    <p className="text-xs text-slate-500 mt-1">{exhibit.eraOrYear}</p>
                    <p className="text-sm text-slate-600 mt-3 line-clamp-3 leading-relaxed flex-1">
                      {exhibit.description}
                    </p>

                    <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => setDetailModalExhibit(exhibit)}
                        className="text-xs font-medium text-slate-700 hover:text-slate-950 underline underline-offset-4 whitespace-nowrap"
                      >
                        Batafsil ma’lumot
                      </button>
                      <button
                        type="button"
                        onClick={() => onInspectIn3D(exhibit)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-slate-900 text-white rounded-lg hover:bg-blue-900 transition-colors whitespace-nowrap shrink-0"
                      >
                        <Box size={14} />
                        3D da ko‘rish
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Exhibit Quick Detail Modal */}
      {detailModalExhibit && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-exhibit-title"
        >
          <div className="bg-white border border-slate-200 rounded-xl max-w-2xl w-full max-h-[88vh] overflow-y-auto shadow-2xl">
            <div className="p-6 border-b border-slate-200 flex items-start justify-between gap-4">
              <div>
                <p className="text-xs text-slate-500 font-mono-tabular">
                  {detailModalExhibit.accessionNumber} ·{' '}
                  {getDepartmentById(detailModalExhibit.departmentId).name}
                </p>
                <h2
                  id="modal-exhibit-title"
                  className="font-display text-3xl font-semibold text-slate-900 mt-1"
                >
                  {detailModalExhibit.title}
                </h2>
                <p className="text-sm text-slate-600 mt-0.5">{detailModalExhibit.subtitle}</p>
              </div>
              <button
                type="button"
                onClick={() => setDetailModalExhibit(null)}
                aria-label="Oynani yopish"
                className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-6 space-y-6">
              <div className="h-48 rounded-lg overflow-hidden border border-slate-200">
                <ExhibitSchematic
                  schematicId={detailModalExhibit.schematicId}
                  accentHex={getDepartmentById(detailModalExhibit.departmentId).accentHex}
                />
              </div>

              <p className="text-sm text-slate-700 leading-relaxed">
                {detailModalExhibit.description}
              </p>

              {/* Specs */}
              <dl className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-y border-slate-200 py-4">
                {detailModalExhibit.specs.map((spec) => (
                  <div key={spec.label}>
                    <dt className="text-xs text-slate-500">{spec.label}</dt>
                    <dd className="text-sm font-semibold text-slate-900 mt-0.5 tabular-nums">
                      {spec.value}
                    </dd>
                  </div>
                ))}
              </dl>

              {/* Fun Facts */}
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">
                  Qiziqarli faktlar
                </h3>
                <ul className="space-y-2.5">
                  {detailModalExhibit.facts.map((fact, idx) => (
                    <li key={idx} className="text-sm text-slate-700 leading-relaxed flex gap-2.5">
                      <span className="font-mono-tabular text-xs text-blue-900 font-semibold mt-0.5">
                        0{idx + 1}
                      </span>
                      <span>{fact}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="p-5 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => onToggleFavorite(detailModalExhibit.id)}
                className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-lg border transition-colors ${
                  favorites.includes(detailModalExhibit.id)
                    ? 'bg-blue-900 text-white border-blue-900'
                    : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                }`}
              >
                <Bookmark
                  size={14}
                  fill={favorites.includes(detailModalExhibit.id) ? 'currentColor' : 'none'}
                />
                {favorites.includes(detailModalExhibit.id)
                  ? 'Sevimlilarda saqlangan'
                  : 'Sevimlilarga saqlash'}
              </button>

              <button
                type="button"
                onClick={() => {
                  const target = detailModalExhibit;
                  setDetailModalExhibit(null);
                  onInspectIn3D(target);
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-medium bg-slate-900 text-white rounded-lg hover:bg-blue-900 transition-colors"
              >
                3D Muzeyda ochish
                <ArrowRight size={15} />
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
