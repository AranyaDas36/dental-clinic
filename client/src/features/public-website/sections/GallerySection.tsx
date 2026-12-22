import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { PublicMediaItem } from '@/api/public';
import { photoSources } from '@/lib/media';

interface GallerySectionProps {
  settings: {
    heading: string;
    description: string;
    mediaIds: string[];
  };
  media: Record<string, PublicMediaItem>;
  layoutVariant?: string;
}

interface GalleryItemData {
  id: string;
  item: PublicMediaItem;
}

const INITIAL_PHOTO_COUNT = 6;

export function GallerySection({ settings, media }: GallerySectionProps) {
  const [failedMediaIds, setFailedMediaIds] = useState<string[]>([]);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [showAll, setShowAll] = useState(false);
  const filmRef = useRef<HTMLDivElement>(null);

  const items = settings.mediaIds
    .map((id) => ({ id, item: media[id] }))
    .filter(
      (entry): entry is GalleryItemData =>
        Boolean(entry.item?.url) && !failedMediaIds.includes(entry.id),
    );
  const visibleItems = showAll ? items : items.slice(0, INITIAL_PHOTO_COUNT);

  function markImageFailed(id: string) {
    setFailedMediaIds((previous) => (previous.includes(id) ? previous : [...previous, id]));
  }

  function scrollFilm(direction: 1 | -1) {
    const film = filmRef.current;
    film?.scrollBy({ left: direction * film.clientWidth * 0.7, behavior: 'smooth' });
  }

  return (
    <section id="gallery" className="on-field">
      <div className="wrap band !pb-0">
        <div className="section-head split">
          <div>
            <p className="mb-3 text-lg font-bold">Our clinic</p>
            <h2>A look inside our clinic</h2>
          </div>
          <div className="space-y-6">
            <p className="lead">
              Modern equipment, a clean environment, and a team that puts your comfort first.
            </p>
            {visibleItems.length > 1 && (
              <div className="film-nav">
                <button
                  type="button"
                  aria-label="Scroll photos back"
                  onClick={() => scrollFilm(-1)}
                >
                  <ArrowIcon className="h-6 w-6 rotate-180" />
                </button>
                <button
                  type="button"
                  aria-label="Scroll photos forward"
                  onClick={() => scrollFilm(1)}
                >
                  <ArrowIcon className="h-6 w-6" />
                </button>
              </div>
            )}
          </div>
        </div>
        {visibleItems.length === 0 && (
          <div>
            <h3 className="text-3xl">Clinic photos coming soon</h3>
            <p className="lead mt-3">
              We look forward to sharing a closer look at our clinic with you.
            </p>
          </div>
        )}
      </div>

      {visibleItems.length > 0 && (
        <div ref={filmRef} className="film">
          {visibleItems.map(({ id, item }, index) => {
            const caption = item.caption.trim();
            const altText = item.altText.trim() || caption || 'Clinic photograph';
            return (
              <button
                key={id}
                type="button"
                aria-label={`View photo: ${caption || altText}`}
                onClick={() => setActiveIndex(index)}
              >
                <img
                  {...photoSources(item.url, 700)}
                  alt={altText}
                  loading="lazy"
                  decoding="async"
                  onError={() => markImageFailed(id)}
                />
                {caption && <span className="caption">{caption}</span>}
              </button>
            );
          })}
        </div>
      )}
      <div className="wrap pb-[var(--section-space)] pt-6">
        {items.length > INITIAL_PHOTO_COUNT && (
          <button type="button" onClick={() => setShowAll((current) => !current)} className="btn">
            {showAll ? 'Show fewer photos' : 'View all photos'}
          </button>
        )}
      </div>

      {activeIndex !== null && items[activeIndex] && (
        <Lightbox
          items={items}
          activeIndex={activeIndex}
          onChange={setActiveIndex}
          onClose={() => setActiveIndex(null)}
          onError={markImageFailed}
        />
      )}
    </section>
  );
}

interface LightboxProps {
  items: GalleryItemData[];
  activeIndex: number;
  onChange: (index: number) => void;
  onClose: () => void;
  onError: (id: string) => void;
}

function Lightbox({ items, activeIndex, onChange, onClose, onError }: LightboxProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const touchStartX = useRef<number | null>(null);
  const activeIndexRef = useRef(activeIndex);
  const itemsLengthRef = useRef(items.length);
  const onChangeRef = useRef(onChange);
  const onCloseRef = useRef(onClose);
  const current = items[activeIndex];

  activeIndexRef.current = activeIndex;
  itemsLengthRef.current = items.length;
  onChangeRef.current = onChange;
  onCloseRef.current = onClose;

  function goTo(offset: number) {
    onChange((activeIndex + offset + items.length) % items.length);
  }

  useEffect(() => {
    const previouslyFocused =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onCloseRef.current();
      } else if (itemsLengthRef.current > 1 && event.key === 'ArrowRight') {
        event.preventDefault();
        onChangeRef.current((activeIndexRef.current + 1) % itemsLengthRef.current);
      } else if (itemsLengthRef.current > 1 && event.key === 'ArrowLeft') {
        event.preventDefault();
        onChangeRef.current(
          (activeIndexRef.current - 1 + itemsLengthRef.current) % itemsLengthRef.current,
        );
      } else if (event.key === 'Tab') {
        const focusable = dialogRef.current?.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])',
        );
        if (!focusable?.length) return;
        const first = focusable.item(0);
        const last = focusable.item(focusable.length - 1);
        if (!first || !last) return;
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
      previouslyFocused?.focus();
    };
  }, []);

  if (!current) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-md"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      onTouchStart={(event) => {
        touchStartX.current = event.touches[0]?.clientX ?? null;
      }}
      onTouchEnd={(event) => {
        const startX = touchStartX.current;
        const endX = event.changedTouches[0]?.clientX;
        touchStartX.current = null;
        if (startX === null || endX === undefined || items.length < 2) return;
        const delta = endX - startX;
        if (Math.abs(delta) > 48) goTo(delta < 0 ? 1 : -1);
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Clinic photo viewer"
        ref={dialogRef}
        className="relative flex max-h-full w-full max-w-6xl flex-col items-center"
      >
        <button
          ref={closeButtonRef}
          type="button"
          aria-label="Close photo viewer"
          onClick={onClose}
          className="absolute -top-12 right-0 z-10 rounded-full bg-white/10 p-2 text-white transition hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:top-3 sm:right-3"
        >
          <CloseIcon className="h-6 w-6" />
        </button>

        <div className="relative flex min-h-0 w-full flex-1 items-center justify-center">
          {items.length > 1 && (
            <button
              type="button"
              aria-label="Previous photo"
              onClick={() => goTo(-1)}
              className="absolute left-2 z-10 rounded-full bg-white/10 p-3 text-white backdrop-blur-sm transition hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:left-4"
            >
              <ArrowIcon className="h-6 w-6 rotate-180" />
            </button>
          )}
          <img
            {...photoSources(current.item.url, 1200)}
            alt={current.item.altText.trim() || current.item.caption.trim() || 'Clinic photograph'}
            loading="eager"
            decoding="async"
            onError={() => {
              onError(current.id);
              onClose();
            }}
            className="max-h-[78vh] max-w-full rounded-2xl object-contain shadow-2xl"
          />
          {items.length > 1 && (
            <button
              type="button"
              aria-label="Next photo"
              onClick={() => goTo(1)}
              className="absolute right-2 z-10 rounded-full bg-white/10 p-3 text-white backdrop-blur-sm transition hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:right-4"
            >
              <ArrowIcon className="h-6 w-6" />
            </button>
          )}
        </div>

        <div className="mt-4 min-h-8 text-center text-sm text-white/90">
          {current.item.caption.trim() && <p>{current.item.caption}</p>}
          <p className="mt-1 text-xs text-white/60">
            {activeIndex + 1} / {items.length}
          </p>
        </div>
      </div>
    </div>,
    document.body,
  );
}

function CloseIcon({ className }: { className: string }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="1.75"
    >
      <path strokeLinecap="round" d="m6 6 12 12M18 6 6 18" />
    </svg>
  );
}

function ArrowIcon({ className }: { className: string }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="1.75"
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14m-6-6 6 6-6 6" />
    </svg>
  );
}
