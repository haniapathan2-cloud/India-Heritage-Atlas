import { useEffect, useRef, useState } from 'react';
import {
  Accessibility,
  BedDouble,
  Camera,
  CheckCircle2,
  Clock,
  Compass,
  Copy,
  Headphones,
  Heart,
  MapPin,
  Navigation,
  Pause,
  Play,
  Plus,
  Route,
  Shirt,
  Sparkles,
  Ticket,
  Utensils,
  X,
} from 'lucide-react';
import type { DayNumber, Destination, DrawerTab, SlotName, Stay } from '../types';
import { DestinationImage } from './DestinationImage';

interface DestinationDrawerProps {
  site: Destination | null;
  stays: Stay[];
  savedStayId: string | null;
  isFavorite: boolean;
  onToggleFavorite: (siteId: string) => void;
  onToggleSaveStay: (stayId: string) => void;
  onOpenAllStays: () => void;
  onClose: () => void;
  onAddToTrip: (site: Destination, day: DayNumber, slot: SlotName) => void;
  onToast: (message: string) => void;
}

const TABS: Array<{ id: DrawerTab; label: string }> = [
  { id: 'overview', label: 'Overview & Highlights' },
  { id: 'visitor', label: 'Practical Visitor Guide' },
  { id: 'connectivity', label: 'How to Reach & Map' },
  { id: 'stays', label: 'Where to Stay' },
  { id: 'cuisine', label: 'Food & Local Eats' },
  { id: 'audio', label: 'Audio Guide' },
];

export function DestinationDrawer({
  site,
  stays,
  savedStayId,
  isFavorite,
  onToggleFavorite,
  onToggleSaveStay,
  onOpenAllStays,
  onClose,
  onAddToTrip,
  onToast,
}: DestinationDrawerProps) {
  const [activeTab, setActiveTab] = useState<DrawerTab>('overview');
  const [travelMode, setTravelMode] = useState<'driving' | 'transit' | 'walking'>('driving');
  const [selectedDay, setSelectedDay] = useState<DayNumber>(1);
  const [selectedSlot, setSelectedSlot] = useState<SlotName>('Morning');
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioProgress, setAudioProgress] = useState(0);
  const timerRef = useRef<number | null>(null);

  const stopAudio = () => {
    setIsPlaying(false);
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore speech cancellation errors
      }
    }
  };

  useEffect(() => {
    setActiveTab('overview');
    setAudioProgress(0);
    stopAudio();
    return () => stopAudio();
  }, [site?.id]);

  if (!site) return null;

  const gmapsSearchUrl = `https://www.google.com/maps/search/?api=1&query=${site.lat},${site.lng}`;
  const gmapsDirUrl = `https://www.google.com/maps/dir/?api=1&destination=${site.lat},${site.lng}&travelmode=${travelMode}`;

  const handleCopyGps = () => {
    const txt = `${site.name} (${site.lat}, ${site.lng})`;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard
        .writeText(txt)
        .then(() => onToast('GPS coordinates copied'))
        .catch(() => onToast(txt));
    } else {
      onToast(txt);
    }
  };

  const handleToggleAudio = () => {
    if (isPlaying) {
      stopAudio();
      return;
    }

    setIsPlaying(true);
    setAudioProgress(0);

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(`${site.name}. ${site.audioText}`);
        utterance.lang = 'en-IN';
        utterance.rate = 0.96;
        utterance.onend = () => {
          setIsPlaying(false);
          setAudioProgress(100);
          if (timerRef.current !== null) {
            window.clearInterval(timerRef.current);
            timerRef.current = null;
          }
        };
        utterance.onerror = () => {
          // Keep visual progress timer running gracefully
        };
        window.speechSynthesis.speak(utterance);
      } catch {
        // Fallback to silent visual progress timer
      }
    }

    timerRef.current = window.setInterval(() => {
      setAudioProgress((prev) => {
        if (prev >= 100) {
          stopAudio();
          return 100;
        }
        return prev + 1.5;
      });
    }, 240);
  };

  return (
    <div
      className="fixed inset-0 z-50"
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-site-title"
    >
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-[1px] transition-opacity"
        onClick={onClose}
      />
      <aside className="fixed inset-y-0 right-0 w-full max-w-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border-l border-light-outline-variant dark:border-dark-outline-variant flex flex-col overflow-hidden shadow-2xl">
        {/* Drawer Header */}
        <header className="px-6 py-4 border-b border-light-outline-variant dark:border-dark-outline-variant flex items-start justify-between gap-4 bg-light-surface-container-low dark:bg-dark-surface-container">
          <div className="min-w-0">
            <span className="inline-block text-[12px] font-semibold text-light-tertiary dark:text-dark-tertiary mb-1">
              {site.tag} · {site.season}
            </span>
            <h2
              id="drawer-site-title"
              className="font-headline text-[28px] font-bold leading-tight text-light-on-surface dark:text-dark-on-surface"
            >
              {site.name}
            </h2>
            <p className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
              {site.city}, {site.state} · {site.region} India
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onToggleFavorite(site.id)}
              aria-label={isFavorite ? 'Remove from favorites' : 'Save to favorites'}
              aria-pressed={isFavorite}
              className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container hover:border-light-primary dark:hover:border-dark-primary transition-colors cursor-pointer"
            >
              <Heart
                className={`w-[18px] h-[18px] ${
                  isFavorite
                    ? 'text-light-primary dark:text-dark-primary fill-current'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                }`}
                aria-hidden="true"
              />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close destination drawer"
              className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface hover:border-light-primary dark:hover:border-dark-primary transition-colors cursor-pointer"
            >
              <X className="w-[18px] h-[18px]" aria-hidden="true" />
            </button>
          </div>
        </header>

        {/* Tab Strip */}
        <div
          role="tablist"
          aria-label="Destination guide sections"
          className="px-6 pt-2.5 border-b border-light-outline-variant dark:border-dark-outline-variant flex items-center gap-1 overflow-x-auto bg-light-surface-container-lowest dark:bg-dark-surface-container-low"
        >
          {TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-2.5 border-b-2 text-[13px] font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'border-light-primary dark:border-dark-primary text-light-primary dark:text-dark-primary'
                    : 'border-transparent text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-6">
          <DestinationImage
            src={site.img}
            alt={site.name}
            className="w-full h-56 object-cover rounded-md border border-light-outline-variant dark:border-dark-outline-variant"
          />

          {/* Quick Glance Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 py-3.5 px-4 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant">
            <div>
              <span className="block text-[11px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Ideal Duration
              </span>
              <span className="font-mono text-[13px] font-medium text-light-on-surface dark:text-dark-on-surface tabular-nums">
                ~{site.hours} hrs
              </span>
            </div>
            <div>
              <span className="block text-[11px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Crowd Level
              </span>
              <span className="text-[13px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                {site.crowd}
              </span>
            </div>
            <div>
              <span className="block text-[11px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Best Season
              </span>
              <span className="font-mono text-[13px] font-medium text-light-on-surface dark:text-dark-on-surface tabular-nums">
                {site.season}
              </span>
            </div>
            <div>
              <span className="block text-[11px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Weekly Off
              </span>
              <span className="text-[12px] font-semibold text-light-primary dark:text-dark-primary leading-tight block">
                {site.closedOn.split('(')[0].trim()}
              </span>
            </div>
          </div>

          {activeTab === 'overview' && (
            <div className="flex flex-col gap-6">
              <div>
                <h3 className="font-headline text-[22px] font-bold text-light-on-surface dark:text-dark-on-surface mb-2">
                  About This Heritage Site
                </h3>
                <p className="text-[14.5px] leading-relaxed text-light-on-surface dark:text-dark-on-surface">
                  {site.historyDetail}
                </p>
              </div>

              {/* Must-See Highlights */}
              <div className="pt-5 border-t border-light-outline-variant dark:border-dark-outline-variant">
                <div className="flex items-center gap-2 mb-3">
                  <Compass className="w-4 h-4 text-light-primary dark:text-dark-primary" aria-hidden="true" />
                  <h3 className="font-headline text-[22px] font-bold text-light-on-surface dark:text-dark-on-surface">
                    Must-See Highlights Inside
                  </h3>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {site.highlights.map((h) => (
                    <div
                      key={h.name}
                      className="p-3.5 rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low/70 dark:bg-dark-surface-container"
                    >
                      <h4 className="text-[14px] font-semibold text-light-on-surface dark:text-dark-on-surface mb-1">
                        {h.name}
                      </h4>
                      <p className="text-[13px] leading-relaxed text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {h.detail}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Historical Timeline */}
              <div className="pt-5 border-t border-light-outline-variant dark:border-dark-outline-variant">
                <h3 className="font-headline text-[22px] font-bold text-light-on-surface dark:text-dark-on-surface mb-3">
                  Historical Timeline
                </h3>
                <ol className="flex flex-col gap-2.5">
                  {site.timeline.map((item, idx) => (
                    <li
                      key={item}
                      className="flex items-start gap-3 text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant"
                    >
                      <span className="font-mono text-[12px] font-semibold text-light-primary dark:text-dark-primary tabular-nums pt-0.5 shrink-0">
                        0{idx + 1}.
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          )}

          {activeTab === 'visitor' && (
            <div className="flex flex-col gap-5">
              {/* Timings, Fees & Weekly Closure */}
              <dl className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant border-y border-light-outline-variant dark:border-dark-outline-variant">
                <div className="py-3.5 flex items-start gap-3">
                  <Ticket className="w-4 h-4 text-light-primary dark:text-dark-primary mt-0.5 shrink-0" aria-hidden="true" />
                  <div className="flex-1">
                    <dt className="text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Entry Fees &amp; Tickets
                    </dt>
                    <dd className="text-[14px] text-light-on-surface dark:text-dark-on-surface font-mono tabular-nums mt-0.5">
                      {site.fees}
                    </dd>
                  </div>
                </div>
                <div className="py-3.5 flex items-start gap-3">
                  <Clock className="w-4 h-4 text-light-primary dark:text-dark-primary mt-0.5 shrink-0" aria-hidden="true" />
                  <div className="flex-1">
                    <dt className="text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Opening Hours &amp; Best Window
                    </dt>
                    <dd className="text-[14px] text-light-on-surface dark:text-dark-on-surface mt-0.5">
                      {site.timings}
                    </dd>
                    <dd className="text-[13px] text-light-tertiary dark:text-dark-tertiary mt-1">
                      Best time to enter: {site.bestTimeOfDay}
                    </dd>
                    <dd className="text-[13px] text-light-primary dark:text-dark-primary font-semibold mt-0.5">
                      Closure note: {site.closedOn}
                    </dd>
                  </div>
                </div>
                <div className="py-3.5 flex items-start gap-3">
                  <Shirt className="w-4 h-4 text-light-primary dark:text-dark-primary mt-0.5 shrink-0" aria-hidden="true" />
                  <div className="flex-1">
                    <dt className="text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Dress Code &amp; Etiquette
                    </dt>
                    <dd className="text-[14px] text-light-on-surface dark:text-dark-on-surface mt-0.5">
                      {site.dressCode}
                    </dd>
                    <dd className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                      {site.etiquette}
                    </dd>
                  </div>
                </div>
                <div className="py-3.5 flex items-start gap-3">
                  <Camera className="w-4 h-4 text-light-primary dark:text-dark-primary mt-0.5 shrink-0" aria-hidden="true" />
                  <div className="flex-1">
                    <dt className="text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Photography Rules
                    </dt>
                    <dd className="text-[14px] text-light-on-surface dark:text-dark-on-surface mt-0.5">
                      {site.photography}
                    </dd>
                  </div>
                </div>
                <div className="py-3.5 flex items-start gap-3">
                  <Accessibility className="w-4 h-4 text-light-primary dark:text-dark-primary mt-0.5 shrink-0" aria-hidden="true" />
                  <div className="flex-1">
                    <dt className="text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Accessibility &amp; Family Mobility
                    </dt>
                    <dd className="text-[14px] text-light-on-surface dark:text-dark-on-surface mt-0.5">
                      {site.accessibility}
                    </dd>
                  </div>
                </div>
              </dl>

              {/* Booking Tip */}
              <div className="p-4 rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container">
                <h3 className="text-[13px] font-semibold text-light-tertiary dark:text-dark-tertiary mb-1">
                  Booking &amp; Queue Advice
                </h3>
                <p className="text-[14px] leading-relaxed text-light-on-surface dark:text-dark-on-surface">
                  {site.bookingTip}
                </p>
              </div>

              {/* Practical On-the-Ground Entry Tips */}
              <div>
                <h3 className="font-headline text-[22px] font-bold text-light-on-surface dark:text-dark-on-surface mb-3">
                  Step-by-Step Practical Tips
                </h3>
                <ul className="flex flex-col gap-2.5">
                  {site.entryTips.map((tip) => (
                    <li
                      key={tip}
                      className="flex items-start gap-2.5 text-[14px] leading-relaxed text-light-on-surface dark:text-dark-on-surface"
                    >
                      <CheckCircle2
                        className="w-4 h-4 text-success mt-1 shrink-0"
                        aria-hidden="true"
                      />
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {activeTab === 'connectivity' && (
            <div className="flex flex-col gap-4">
              <div className="rounded-md overflow-hidden border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container">
                <iframe
                  title={`Map location for ${site.name}`}
                  src={`https://maps.google.com/maps?q=${site.lat},${site.lng}&z=14&output=embed`}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="w-full h-56 border-0"
                />
                <div className="px-3.5 py-2.5 bg-light-surface-container-low dark:bg-dark-surface-container-high border-t border-light-outline-variant dark:border-dark-outline-variant flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-[13px] font-medium text-light-on-surface dark:text-dark-on-surface tabular-nums">
                    {site.coords}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyGps}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-[12px] font-semibold hover:border-light-primary dark:hover:border-dark-primary transition-colors cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Copy GPS</span>
                  </button>
                </div>
              </div>

              <div className="p-4 rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[13px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                    Google Maps Navigation
                  </span>
                  <select
                    aria-label="Travel mode for Google Maps directions"
                    value={travelMode}
                    onChange={(e) => setTravelMode(e.target.value as 'driving' | 'transit' | 'walking')}
                    className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-[12px] font-semibold py-1.5 px-2.5"
                  >
                    <option value="driving">Driving / Cab</option>
                    <option value="transit">Train / Transit</option>
                    <option value="walking">Walking</option>
                  </select>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <a
                    href={gmapsDirUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[13px] font-semibold hover:bg-light-primary-container transition-colors whitespace-nowrap"
                  >
                    <Navigation className="w-4 h-4" aria-hidden="true" />
                    <span>Get Directions</span>
                  </a>
                  <a
                    href={gmapsSearchUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface text-[13px] font-semibold hover:border-light-primary dark:hover:border-dark-primary transition-colors whitespace-nowrap"
                  >
                    <MapPin className="w-4 h-4 text-light-tertiary dark:text-dark-tertiary" aria-hidden="true" />
                    <span>Open in Google Maps</span>
                  </a>
                </div>
              </div>

              {/* Last-Mile How to Reach */}
              <div className="p-4 rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container">
                <div className="flex items-center gap-2 mb-1.5">
                  <Route className="w-4 h-4 text-light-primary dark:text-dark-primary" aria-hidden="true" />
                  <h3 className="text-[14px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                    How to Reach &amp; Last-Mile Guide
                  </h3>
                </div>
                <p className="text-[14px] leading-relaxed text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {site.howToReach}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3.5 rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container">
                  <span className="text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant block mb-0.5">
                    Nearest Airport
                  </span>
                  <span className="text-[14px] text-light-on-surface dark:text-dark-on-surface">
                    {site.airport}
                  </span>
                </div>
                <div className="p-3.5 rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container">
                  <span className="text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant block mb-0.5">
                    Nearest Railhead
                  </span>
                  <span className="text-[14px] text-light-on-surface dark:text-dark-on-surface">
                    {site.rail}
                  </span>
                </div>
              </div>

              {/* Nearby Sites to Combine */}
              <div className="pt-2">
                <h3 className="text-[13px] font-semibold text-light-on-surface dark:text-dark-on-surface mb-2">
                  Nearby Spots Worth Combining
                </h3>
                <ul className="flex flex-col gap-1.5 text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {site.nearby.map((place) => (
                    <li key={place} className="flex items-start gap-2">
                      <span aria-hidden="true" className="text-light-primary dark:text-dark-primary">
                        ·
                      </span>
                      <span>{place}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {activeTab === 'stays' && (() => {
            const matchedStays = stays.filter((s) => s.siteIds.includes(site.id));
            const displayStays = matchedStays.length > 0
              ? matchedStays
              : stays.filter((s) => s.region === site.region);
            return (
              <div className="flex flex-col gap-5">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="w-10 h-10 rounded-full bg-light-surface-container-highest dark:bg-dark-surface-container-high text-light-primary dark:text-dark-primary inline-flex items-center justify-center shrink-0">
                      <BedDouble className="w-5 h-5" aria-hidden="true" />
                    </span>
                    <div>
                      <h3 className="font-headline text-[22px] font-bold text-light-on-surface dark:text-dark-on-surface leading-tight">
                        Right Places to Stay
                      </h3>
                      <p className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        Verified neighborhoods near {site.city}, {site.state}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenAllStays();
                    }}
                    className="px-3 py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant text-[12px] font-semibold text-light-on-surface dark:text-dark-on-surface hover:border-light-primary dark:hover:border-dark-primary transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    Browse All Stays
                  </button>
                </div>

                {site.stayAreaTip && (
                  <div className="p-4 rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container">
                    <h4 className="text-[12px] font-semibold text-light-tertiary dark:text-dark-tertiary mb-1">
                      Best Area to Book
                    </h4>
                    <p className="text-[14px] leading-relaxed text-light-on-surface dark:text-dark-on-surface">
                      {site.stayAreaTip}
                    </p>
                  </div>
                )}

                <div className="flex flex-col gap-3">
                  {displayStays.map((stay) => {
                    const isSaved = savedStayId === stay.id;
                    return (
                      <article
                        key={stay.id}
                        className="p-4 rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container flex flex-col gap-3"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5 text-[12px]">
                              <span className="font-semibold text-light-primary dark:text-dark-primary">
                                {stay.tier}
                              </span>
                              <span aria-hidden="true" className="text-light-outline dark:text-dark-outline">·</span>
                              <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                                {stay.bestFor}
                              </span>
                            </div>
                            <h4 className="text-[16px] font-semibold text-light-on-surface dark:text-dark-on-surface mt-0.5">
                              {stay.name}
                            </h4>
                            <p className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
                              {stay.area} · {stay.distance}
                            </p>
                          </div>
                          <span className="font-mono text-[13px] font-medium text-light-on-surface dark:text-dark-on-surface tabular-nums shrink-0">
                            ★ {stay.rating}
                          </span>
                        </div>

                        <p className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          {stay.amenities.join(' · ')}
                        </p>

                        <div className="pt-3 border-t border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-2">
                          <span className="font-mono text-[14px] font-medium text-light-on-surface dark:text-dark-on-surface tabular-nums">
                            ₹{stay.price.toLocaleString('en-IN')}/night
                          </span>
                          <button
                            type="button"
                            onClick={() => onToggleSaveStay(stay.id)}
                            className={`px-3.5 py-1.5 rounded text-[12px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                              isSaved
                                ? 'bg-success text-on-success'
                                : 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:bg-light-primary-container'
                            }`}
                          >
                            {isSaved ? 'Saved to Trip' : 'Save Stay to Trip'}
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>
            );
          })()}

          {activeTab === 'cuisine' && (
            <div className="flex flex-col gap-5">
              <div className="flex items-center gap-3">
                <span className="w-10 h-10 rounded-full bg-light-surface-container-highest dark:bg-dark-surface-container-high text-light-primary dark:text-dark-primary inline-flex items-center justify-center shrink-0">
                  <Utensils className="w-5 h-5" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-headline text-[22px] font-bold text-light-on-surface dark:text-dark-on-surface leading-tight">
                    Regional Dishes to Try
                  </h3>
                  <p className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Authentic local flavors around {site.city}
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-3">
                {site.dishes.map((dish) => (
                  <div
                    key={dish.name}
                    className="p-4 rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low/70 dark:bg-dark-surface-container"
                  >
                    <h4 className="text-[15px] font-semibold text-light-on-surface dark:text-dark-on-surface mb-1">
                      {dish.name}
                    </h4>
                    <p className="text-[13.5px] leading-relaxed text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {dish.detail}
                    </p>
                  </div>
                ))}
              </div>

              <div className="p-4 rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container">
                <h4 className="text-[13px] font-semibold text-light-tertiary dark:text-dark-tertiary mb-1">
                  Where to Eat &amp; Hygiene Note
                </h4>
                <p className="text-[14px] leading-relaxed text-light-on-surface dark:text-dark-on-surface">
                  {site.foodSpots}
                </p>
              </div>
            </div>
          )}

          {activeTab === 'audio' && (
            <div className="flex flex-col gap-5">
              <div className="p-5 rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container flex flex-col gap-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <span className="w-10 h-10 rounded-full bg-light-tertiary dark:bg-dark-tertiary text-light-on-tertiary dark:text-dark-on-tertiary inline-flex items-center justify-center shrink-0">
                      <Headphones className="w-5 h-5" aria-hidden="true" />
                    </span>
                    <div>
                      <h3 className="font-headline text-[22px] font-bold text-light-on-surface dark:text-dark-on-surface">
                        Curator Audio Story
                      </h3>
                      <p className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        Offline browser narration preview
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleToggleAudio}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[13px] font-semibold hover:bg-light-primary-container transition-colors cursor-pointer shrink-0 whitespace-nowrap"
                  >
                    {isPlaying ? (
                      <>
                        <Pause className="w-4 h-4" aria-hidden="true" />
                        <span>Pause</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-4 h-4" aria-hidden="true" />
                        <span>Listen</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="w-full h-2 rounded-full bg-light-surface-container-highest dark:bg-dark-surface-container-high overflow-hidden">
                  <div
                    className="h-full bg-light-primary dark:bg-dark-primary transition-all duration-200"
                    style={{ width: `${audioProgress}%` }}
                  />
                </div>

                <p className="leading-relaxed italic font-display text-[20px] text-light-on-surface dark:text-dark-on-surface">
                  “{site.audioText}”
                </p>
              </div>

              <div className="p-4 rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container flex items-start gap-3">
                <Sparkles
                  className="w-5 h-5 text-accent shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <div>
                  <h4 className="text-[13px] font-semibold text-light-on-surface dark:text-dark-on-surface mb-1">
                    Did You Know?
                  </h4>
                  <p className="text-[14px] leading-relaxed text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {site.funFact}
                  </p>
                </div>
              </div>
            </div>
          )}

          <p className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant pt-3 border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60">
            Field-checked guidance summary — ticket rates, safari slots, and weekly timings can change seasonally, so verify on the official ASI or state tourism portal before travel.
          </p>
        </div>

        {/* Sticky Add to Trip Footer */}
        <footer className="px-6 py-4 border-t border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <select
              aria-label="Select itinerary day"
              value={selectedDay}
              onChange={(e) => setSelectedDay(Number(e.target.value) as DayNumber)}
              className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-[13px] font-semibold py-2 px-2.5"
            >
              <option value={1}>Day 1</option>
              <option value={2}>Day 2</option>
              <option value={3}>Day 3</option>
            </select>
            <select
              aria-label="Select time slot"
              value={selectedSlot}
              onChange={(e) => setSelectedSlot(e.target.value as SlotName)}
              className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-[13px] font-semibold py-2 px-2.5"
            >
              <option value="Morning">Morning</option>
              <option value="Afternoon">Afternoon</option>
              <option value="Evening">Evening</option>
            </select>
          </div>
          <button
            type="button"
            onClick={() => onAddToTrip(site, selectedDay, selectedSlot)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[14px] font-semibold hover:bg-light-primary-container transition-colors cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Add to Trip Planner</span>
          </button>
        </footer>
      </aside>
    </div>
  );
}
