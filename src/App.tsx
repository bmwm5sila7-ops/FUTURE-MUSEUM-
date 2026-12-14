import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Cpu,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  DEPARTMENTS,
  DepartmentId,
  Exhibit,
  getDepartmentById,
  getExhibitById,
  getExhibitsByDepartment,
} from './data/catalog';
import { MuseumAudioEngine } from './modules/audio';
import { CameraMode, MuseumSceneManager } from './modules/sceneManager';
import { ExhibitInfoDrawer } from './components/ExhibitInfoDrawer';
import { GalleryView } from './components/GalleryView';
import { TouchPad } from './components/TouchPad';

type ActiveView = 'home' | 'museum' | 'gallery';

const FAVORITES_STORAGE_KEY = 'future_museum_favorites_v1';
const LITE_MODE_STORAGE_KEY = 'future_museum_lite_mode_v1';

export default function App() {
  const [view, setView] = useState<ActiveView>('home');
  const [galleryFavoritesOnly, setGalleryFavoritesOnly] = useState(false);

  const [activeDepartment, setActiveDepartment] = useState<DepartmentId>('space');
  const [selectedExhibitId, setSelectedExhibitId] = useState<string | null>(null);
  const [hoveredExhibitId, setHoveredExhibitId] = useState<string | null>(null);
  const [cameraMode, setCameraMode] = useState<CameraMode>('walk');
  const [contextLost, setContextLost] = useState(false);

  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [animationsEnabled, setAnimationsEnabled] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const [liteMode, setLiteMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem(LITE_MODE_STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });

  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(FAVORITES_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const sceneManagerRef = useRef<MuseumSceneManager | null>(null);
  const audioRef = useRef<MuseumAudioEngine | null>(null);
  const pendingSelectExhibitRef = useRef<string | null>(null);

  // Persist favorites
  useEffect(() => {
    try {
      localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favorites));
    } catch {
      // ignore storage quota errors
    }
  }, [favorites]);

  // Persist liteMode
  useEffect(() => {
    try {
      localStorage.setItem(LITE_MODE_STORAGE_KEY, String(liteMode));
    } catch {
      // ignore
    }
  }, [liteMode]);

  // Initialize procedural audio engine once
  useEffect(() => {
    const audio = new MuseumAudioEngine();
    audioRef.current = audio;
    return () => {
      audio.dispose();
      audioRef.current = null;
    };
  }, []);

  // Fullscreen listener
  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  // Keyboard shortcut 'H' to toggle bottom control dock in 3D mode
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      if (view === 'museum' && (e.key === 'h' || e.key === 'H')) {
        setDockCollapsed((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [view]);

  // Mount & manage WebGL Three.js Scene when entering 'museum' view
  useEffect(() => {
    if (view !== 'museum') return;
    const mount = canvasMountRef.current;
    if (!mount) return;

    const manager = new MuseumSceneManager(
      mount,
      {
        onSelectExhibit: (id) => {
          setSelectedExhibitId(id);
          if (id) audioRef.current?.playSelectChime();
        },
        onHoverExhibit: (id) => setHoveredExhibitId(id),
        onModeChange: (mode) => setCameraMode(mode),
        onContextLost: (lost) => setContextLost(lost),
      },
      activeDepartment,
      liteMode,
    );

    manager.setAnimationsEnabled(animationsEnabled);
    sceneManagerRef.current = manager;

    if (pendingSelectExhibitRef.current) {
      const targetId = pendingSelectExhibitRef.current;
      pendingSelectExhibitRef.current = null;
      manager.selectExhibit(targetId);
    }

    return () => {
      manager.dispose();
      sceneManagerRef.current = null;
    };
    // Intentionally only mount/unmount when view switches to/from 'museum'
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view]);

  // Sync department changes while already inside 'museum' view
  const handleSelectDepartment = useCallback(
    (deptId: DepartmentId) => {
      audioRef.current?.playClickTick();
      setActiveDepartment(deptId);
      setSelectedExhibitId(null);
      if (view !== 'museum') {
        setView('museum');
      } else {
        sceneManagerRef.current?.loadDepartment(deptId, true);
      }
    },
    [view],
  );

  // Inspect a specific exhibit in 3D (from Gallery or Dock)
  const handleInspectExhibitIn3D = useCallback(
    (exhibit: Exhibit) => {
      audioRef.current?.playClickTick();
      if (exhibit.departmentId !== activeDepartment) {
        setActiveDepartment(exhibit.departmentId);
        if (view === 'museum' && sceneManagerRef.current) {
          sceneManagerRef.current.loadDepartment(exhibit.departmentId, true);
          sceneManagerRef.current.selectExhibit(exhibit.id);
        } else {
          pendingSelectExhibitRef.current = exhibit.id;
          setView('museum');
        }
      } else {
        if (view === 'museum' && sceneManagerRef.current) {
          sceneManagerRef.current.selectExhibit(exhibit.id);
        } else {
          pendingSelectExhibitRef.current = exhibit.id;
          setView('museum');
        }
      }
    },
    [activeDepartment, view],
  );

  const handleToggleFavorite = useCallback((id: string) => {
    audioRef.current?.playClickTick();
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  }, []);

  const handleToggleMute = useCallback(() => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    audioRef.current?.setMuted(nextMuted);
    if (!nextMuted) {
      audioRef.current?.playSelectChime();
    }
  }, [isMuted]);

  const handleToggleAnimations = useCallback(() => {
    const next = !animationsEnabled;
    setAnimationsEnabled(next);
    sceneManagerRef.current?.setAnimationsEnabled(next);
    audioRef.current?.playClickTick();
  }, [animationsEnabled]);

  const handleToggleLiteMode = useCallback(() => {
    const next = !liteMode;
    setLiteMode(next);
    sceneManagerRef.current?.setLiteMode(next);
    audioRef.current?.playClickTick();
  }, [liteMode]);

  const handleToggleFullscreen = useCallback(async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Graceful fallback if embedded iframe blocks fullscreen
    }
  }, []);

  const currentDepartment = useMemo(
    () => getDepartmentById(activeDepartment),
    [activeDepartment],
  );
  const currentWingExhibits = useMemo(
    () => getExhibitsByDepartment(activeDepartment),
    [activeDepartment],
  );
  const selectedExhibit = useMemo(
    () => (selectedExhibitId ? getExhibitById(selectedExhibitId) ?? null : null),
    [selectedExhibitId],
  );
  const hoveredExhibit = useMemo(
    () => (hoveredExhibitId ? getExhibitById(hoveredExhibitId) ?? null : null),
    [hoveredExhibitId],
  );

  const handlePrevNextExhibit = useCallback(
    (direction: -1 | 1) => {
      if (!selectedExhibitId || currentWingExhibits.length === 0) return;
      const idx = currentWingExhibits.findIndex((e) => e.id === selectedExhibitId);
      const nextIdx =
        (idx + direction + currentWingExhibits.length) % currentWingExhibits.length;
      const nextEx = currentWingExhibits[nextIdx];
      sceneManagerRef.current?.selectExhibit(nextEx.id);
    },
    [selectedExhibitId, currentWingExhibits],
  );

  return (
    <div className="min-h-screen w-full bg-[#f4f6f9] text-slate-900 flex flex-col">
      {/* 3-Zone Top Bar Contract */}
      <header className="fixed top-0 left-0 right-0 z-40 h-14 px-4 sm:px-8 bg-white/95 border-b border-slate-200 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Single-element Brand Wordmark */}
        <button
          type="button"
          onClick={() => setView('home')}
          className="font-display text-xl sm:text-2xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 hover:text-blue-900 transition-colors"
        >
          FUTURE MUSEUM
        </button>

        {/* Zone 2: Concise single-line navigation links */}
        <nav
          aria-label="Asosiy navigatsiya"
          className="flex items-center gap-4 sm:gap-7 text-xs sm:text-sm font-medium text-slate-600 overflow-x-auto"
        >
          <button
            type="button"
            onClick={() => setView('home')}
            className={`py-1 whitespace-nowrap shrink-0 border-b-2 transition-colors ${
              view === 'home'
                ? 'border-blue-900 text-slate-950'
                : 'border-transparent hover:text-slate-900'
            }`}
          >
            Bosh sahifa
          </button>
          <button
            type="button"
            onClick={() => setView('museum')}
            className={`py-1 whitespace-nowrap shrink-0 border-b-2 transition-colors ${
              view === 'museum'
                ? 'border-blue-900 text-slate-950'
                : 'border-transparent hover:text-slate-900'
            }`}
          >
            3D Muzey
          </button>
          <button
            type="button"
            onClick={() => {
              setGalleryFavoritesOnly(false);
              setView('gallery');
            }}
            className={`py-1 whitespace-nowrap shrink-0 border-b-2 transition-colors ${
              view === 'gallery' && !galleryFavoritesOnly
                ? 'border-blue-900 text-slate-950'
                : 'border-transparent hover:text-slate-900'
            }`}
          >
            Galereya
          </button>
          <button
            type="button"
            onClick={() => {
              setGalleryFavoritesOnly(true);
              setView('gallery');
            }}
            className={`py-1 whitespace-nowrap shrink-0 border-b-2 transition-colors ${
              view === 'gallery' && galleryFavoritesOnly
                ? 'border-blue-900 text-slate-950'
                : 'border-transparent hover:text-slate-900'
            }`}
          >
            Sevimlilar ({favorites.length})
          </button>
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="shrink-0">
          <button
            type="button"
            onClick={handleToggleFullscreen}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-slate-900 text-white rounded-lg hover:bg-blue-900 transition-colors whitespace-nowrap shrink-0"
          >
            {isFullscreen ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
            <span className="hidden sm:inline">
              {isFullscreen ? 'Oddiy ekran' : 'To‘liq ekran'}
            </span>
          </button>
        </div>
      </header>

      {/* =====================================================================
          VIEW 1: HOME / MUSEUM ENTRANCE PAVILION
      ====================================================================== */}
      {view === 'home' && (
        <main className="flex-1 pt-24 pb-20 px-4 sm:px-8">
          <div className="max-w-7xl mx-auto">
            {/* Editorial Entrance Hero */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch border-b border-slate-300 pb-12">
              <div className="lg:col-span-7 flex flex-col justify-between">
                <div>
                  <p className="text-xs tracking-widest uppercase text-slate-500 font-medium mb-4">
                    Interaktiv 3D Virtual Ekspozitsiya · WebGL 2.0
                  </p>
                  <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold text-slate-900 leading-[1.08] tracking-tight [text-wrap:balance]">
                    Ilm-fan, texnologiya va kelajak merosini jonli 3D fazoda kashf eting
                  </h1>
                  <p className="text-base sm:text-lg text-slate-600 mt-5 max-w-2xl leading-relaxed">
                    Zamonaviy shisha va marmar zallar bo‘ylab erkin sayr qiling, 15 ta noyob
                    eksponatni 360 darajada aylantirib ko‘zdan kechiring hamda ularning ilmiy
                    tarixi bilan tanishing.
                  </p>
                </div>

                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={() => handleSelectDepartment(activeDepartment)}
                    className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium bg-slate-900 text-white rounded-lg hover:bg-blue-900 transition-colors whitespace-nowrap"
                  >
                    Virtual muzeyga kirish
                    <ArrowRight size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setGalleryFavoritesOnly(false);
                      setView('gallery');
                    }}
                    className="px-6 py-3 text-sm font-medium bg-white text-slate-800 border border-slate-300 rounded-lg hover:bg-slate-100 transition-colors whitespace-nowrap"
                  >
                    Eksponatlar galereyasi
                  </button>
                </div>
              </div>

              {/* Architectural Pavilion Blueprint Card */}
              <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between">
                <div className="border-b border-slate-200 pb-4 flex items-center justify-between text-xs text-slate-500">
                  <span>Arxitektura va Boshqaruv</span>
                  <span className="font-mono-tabular">5 ZAL · 15 EKSPONAT</span>
                </div>

                <div className="my-6 space-y-4">
                  <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-3">
                    <span className="text-xs font-medium text-slate-500">Sayr qilish</span>
                    <span className="text-xs text-slate-800 text-right">
                      WASD / Yo‘nalish tugmalari · Sichqoncha bilan atrofga qarash
                    </span>
                  </div>
                  <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-3">
                    <span className="text-xs font-medium text-slate-500">Eksponat ko‘rish</span>
                    <span className="text-xs text-slate-800 text-right">
                      Ustiga bosing → 360° aylantirish va yaqinlashtirish
                    </span>
                  </div>
                  <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-3">
                    <span className="text-xs font-medium text-slate-500">Telefon va planshet</span>
                    <span className="text-xs text-slate-800 text-right">
                      Ekrandagi yurish paneli va barmoq bilan boshqaruv
                    </span>
                  </div>
                  <div className="flex items-start justify-between gap-4">
                    <span className="text-xs font-medium text-slate-500">Optimizatsiya</span>
                    <span className="text-xs text-slate-800 text-right">
                      Zaif qurilmalar uchun Tejamkor grafik rejimi
                    </span>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
                  <span>Kirish: Bepul · Doimiy ochiq</span>
                  <span>Markaziy Pavilyon</span>
                </div>
              </div>
            </section>

            {/* 5 Museum Departments Grid */}
            <section className="mt-12">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
                <div>
                  <p className="text-xs tracking-widest uppercase text-slate-500 font-medium">
                    Muzey Bo‘limlari
                  </p>
                  <h2 className="font-display text-3xl sm:text-4xl font-semibold text-slate-900 mt-1">
                    Zalni tanlab sayohatni boshlang
                  </h2>
                </div>
                <p className="text-xs text-slate-500">
                  Har bir bo‘limda 3 ta interaktiv 3D eksponat joylashgan
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {DEPARTMENTS.map((dept) => {
                  const deptExhibits = getExhibitsByDepartment(dept.id);
                  return (
                    <article
                      key={dept.id}
                      className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between transition-shadow hover:shadow-md"
                    >
                      <div>
                        <div className="flex items-center justify-between text-xs text-slate-500 mb-3">
                          <span className="font-mono-tabular font-medium text-blue-900">
                            Bo‘lim {dept.indexLabel}
                          </span>
                          <span>{deptExhibits.length} ta 3D model</span>
                        </div>

                        <h3 className="font-display text-2xl font-semibold text-slate-900">
                          {dept.name}
                        </h3>
                        <p className="text-xs text-slate-500 mt-1">{dept.subtitle}</p>
                        <p className="text-sm text-slate-600 mt-3 leading-relaxed">
                          {dept.description}
                        </p>

                        <ul className="mt-4 pt-4 border-t border-slate-100 space-y-1.5">
                          {deptExhibits.map((ex) => (
                            <li
                              key={ex.id}
                              className="text-xs text-slate-700 flex items-center justify-between gap-2"
                            >
                              <span className="truncate">{ex.title}</span>
                              <span className="font-mono-tabular text-[11px] text-slate-400 shrink-0">
                                {ex.accessionNumber}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleSelectDepartment(dept.id)}
                        className="mt-6 w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-medium bg-slate-900 text-white rounded-lg hover:bg-blue-900 transition-colors"
                      >
                        {dept.shortName} zaliga kirish
                        <ArrowRight size={14} />
                      </button>
                    </article>
                  );
                })}
              </div>
            </section>
          </div>
        </main>
      )}

      {/* =====================================================================
          VIEW 2: 3D VIRTUAL MUSEUM VIEWPORT
      ====================================================================== */}
      {view === 'museum' && (
        <main className="relative w-full h-screen pt-14 overflow-hidden select-none">
          {/* Dedicated isolated WebGL canvas container */}
          <div ref={canvasMountRef} className="w-full h-full bg-[#e9eff6]" />

          {/* Context Lost graceful fallback */}
          {contextLost && (
            <div className="fixed inset-0 z-50 bg-slate-900/80 flex items-center justify-center p-6">
              <div className="bg-white rounded-xl p-6 max-w-md text-center border border-slate-200">
                <h2 className="font-display text-2xl font-semibold text-slate-900">
                  WebGL grafik konteksti uzildi
                </h2>
                <p className="text-sm text-slate-600 mt-2">
                  Qurilma xotirasini tejash uchun tejamkor rejimni yoqishingiz yoki sahifani
                  yangilashingiz mumkin.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setLiteMode(true);
                    setContextLost(false);
                  }}
                  className="mt-4 px-4 py-2 text-xs font-medium bg-slate-900 text-white rounded-lg"
                >
                  Tejamkor rejimda davom etish
                </button>
              </div>
            </div>
          )}

          {/* Minimal Top-Left Spec Badge (Zero viewport occlusion) */}
          <div className="fixed top-[4.25rem] left-4 z-20 bg-white/95 border border-slate-300 rounded-lg px-3.5 py-2 shadow-sm pointer-events-auto flex items-center gap-3">
            <button
              type="button"
              onClick={() => setView('home')}
              aria-label="Bosh sahifaga qaytish"
              className="p-1 rounded hover:bg-slate-100 text-slate-600 hover:text-slate-900 transition-colors"
            >
              <ArrowLeft size={15} />
            </button>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-900 truncate">
                {currentDepartment.indexLabel}. {currentDepartment.name}
              </p>
              <p className="text-[11px] text-slate-500">
                {cameraMode === 'walk'
                  ? 'Zal bo‘ylab sayr · Eksponat ustiga bosing'
                  : '360° Ko‘rish rejimi · ESC yoki Orqaga'}
              </p>
            </div>
          </div>

          {/* Hover Tooltip above Dock in Walk Mode */}
          {cameraMode === 'walk' && hoveredExhibit && !selectedExhibit && (
            <div className="fixed left-1/2 -translate-x-1/2 bottom-32 z-20 px-4 py-2 bg-slate-900 text-white rounded-lg shadow-lg pointer-events-none text-center">
              <p className="text-xs font-medium">{hoveredExhibit.title}</p>
              <p className="text-[11px] text-slate-300">
                360° ko‘rish va ma’lumot uchun bosing
              </p>
            </div>
          )}

          {/* Mobile / Touch Directional Pad in Walk Mode */}
          {cameraMode === 'walk' && (
            <TouchPad
              onMove={(x, z) => {
                sceneManagerRef.current?.setWalkInput(x, z);
              }}
            />
          )}

          {/* Exhibit Info Drawer when Inspecting */}
          {selectedExhibit && (
            <ExhibitInfoDrawer
              exhibit={selectedExhibit}
              isFavorite={favorites.includes(selectedExhibit.id)}
              onToggleFavorite={handleToggleFavorite}
              onBackToHall={() => sceneManagerRef.current?.exitInspect()}
              onPrevExhibit={() => handlePrevNextExhibit(-1)}
              onNextExhibit={() => handlePrevNextExhibit(1)}
            />
          )}

          {/* Collapsible Unified Bottom Control Dock */}
          <div
            className={`fixed left-1/2 -translate-x-1/2 z-30 w-[min(940px,95vw)] transition-transform duration-200 ease-out ${
              dockCollapsed ? 'translate-y-[calc(100%-26px)] bottom-4' : 'bottom-4'
            }`}
          >
            {/* Collapse/Expand Handle */}
            <div className="flex justify-center">
              <button
                type="button"
                onClick={() => setDockCollapsed((prev) => !prev)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1 text-[11px] font-medium bg-white/95 border border-b-0 border-slate-300 rounded-t-lg text-slate-700 hover:text-slate-950 shadow-sm"
              >
                {dockCollapsed ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                {dockCollapsed ? 'Boshqaruvni ochish' : 'Boshqaruvni yashirish'}
              </button>
            </div>

            {/* Dock Body (Solid/opaque-tint, zero backdrop-blur) */}
            <div className="bg-white/95 border border-slate-300 rounded-xl shadow-xl p-2.5 sm:p-3 space-y-2.5">
              {/* Row 1: 5 Museum Departments */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
                {DEPARTMENTS.map((dept) => {
                  const active = dept.id === activeDepartment;
                  return (
                    <button
                      key={dept.id}
                      type="button"
                      onClick={() => handleSelectDepartment(dept.id)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                        active
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {dept.indexLabel}. {dept.shortName}
                    </button>
                  );
                })}
              </div>

              {/* Row 2: Wing Exhibits + Audio + Animation + Lite Mode */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200">
                <div className="flex items-center gap-1.5 overflow-x-auto">
                  {cameraMode === 'inspect' && (
                    <button
                      type="button"
                      onClick={() => sceneManagerRef.current?.exitInspect()}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium bg-blue-900 text-white rounded-md hover:bg-blue-800 whitespace-nowrap shrink-0"
                    >
                      <ArrowLeft size={13} />
                      Zalga
                    </button>
                  )}
                  {currentWingExhibits.map((ex) => {
                    const isFocused = ex.id === selectedExhibitId;
                    return (
                      <button
                        key={ex.id}
                        type="button"
                        onClick={() => sceneManagerRef.current?.selectExhibit(ex.id)}
                        className={`px-2.5 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 ${
                          isFocused
                            ? 'bg-blue-50 text-blue-900 border-blue-800'
                            : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {ex.title}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={handleToggleMute}
                    aria-label={isMuted ? 'Ovozni yoqish' : 'Ovozni o‘chirish'}
                    className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap ${
                      !isMuted
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {isMuted ? <VolumeX size={14} /> : <Volume2 size={14} />}
                    <span className="hidden md:inline">{isMuted ? 'Ovoz o‘chiq' : 'Ovoz yoqiq'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleToggleAnimations}
                    aria-label={animationsEnabled ? 'Animatsiyani to‘xtatish' : 'Animatsiyani yoqish'}
                    className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap ${
                      animationsEnabled
                        ? 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                        : 'bg-slate-200 text-slate-900 border-slate-300'
                    }`}
                  >
                    {animationsEnabled ? <Pause size={14} /> : <Play size={14} />}
                    <span className="hidden md:inline">
                      {animationsEnabled ? 'Animatsiya' : 'To‘xtatilgan'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={handleToggleLiteMode}
                    title="Zaif qurilmalar uchun grafik sifatini soddalashtirish"
                    className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap ${
                      liteMode
                        ? 'bg-blue-900 text-white border-blue-900'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <Cpu size={14} />
                    <span>{liteMode ? 'Tejamkor' : 'Yuqori sifat'}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </main>
      )}

      {/* =====================================================================
          VIEW 3: GALLERY CATALOG & FAVORITES
      ====================================================================== */}
      {view === 'gallery' && (
        <GalleryView
          favorites={favorites}
          onToggleFavorite={handleToggleFavorite}
          onInspectIn3D={handleInspectExhibitIn3D}
          initialFilterFavorites={galleryFavoritesOnly}
        />
      )}
    </div>
  );
}
