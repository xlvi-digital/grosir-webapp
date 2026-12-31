import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useReducedMotion } from '../hooks/useReducedMotion';

interface PinnedHorizontalSectionProps {
  judul: string;
  subjudul: string;
  aksiKanan?: ReactNode;
  children: ReactNode;
  className?: string;
}

/**
 * Section geser samping yang tertahan (pinned) saat di-scroll ke bawah.
 * - Menggunakan position: sticky + translate3d (aman tanpa merusak scroll alami).
 * - Menghitung jarak scroll dari (lebar seluruh kartu - lebar area tampil).
 * - Dihitung ulang otomatis saat resize, rotasi layar, font selesai, atau gambar termuat.
 * - Jika pengguna mengaktifkan "kurangi gerakan", otomatis berubah menjadi geser jari biasa.
 */
export function PinnedHorizontalSection({
  judul,
  subjudul,
  aksiKanan,
  children,
  className = '',
}: PinnedHorizontalSectionProps) {
  const reducedMotion = useReducedMotion();
  const outerRef = useRef<HTMLElement | null>(null);
  const stickyRef = useRef<HTMLDivElement | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const fallbackRef = useRef<HTMLDivElement | null>(null);

  const [maxShift, setMaxShift] = useState(0);
  const [stickyHeight, setStickyHeight] = useState(520);
  const [stickyTop, setStickyTop] = useState(0);
  const [progress, setProgress] = useState(0);

  const aktifPin = !reducedMotion && maxShift > 4;

  const hitungUkuran = useCallback(() => {
    const viewport = viewportRef.current;
    const track = trackRef.current;
    const sticky = stickyRef.current;
    if (!viewport || !track) return;

    const isDesktop = window.innerWidth >= 768;
    const topPx = isDesktop ? 64 : 0; // tinggi header laptop/tablet 64px; HP memakai bottom nav
    setStickyTop(topPx);

    const h = sticky ? sticky.offsetHeight : Math.max(360, window.innerHeight - topPx);
    setStickyHeight(h);

    const jarak = Math.max(0, Math.ceil(track.scrollWidth - viewport.clientWidth));
    setMaxShift(jarak);
  }, []);

  // Pantau perubahan ukuran layar, rotasi HP, font, dan gambar di dalam track
  useEffect(() => {
    if (reducedMotion) {
      setMaxShift(0);
      setProgress(0);
      return;
    }

    const track = trackRef.current;
    const viewport = viewportRef.current;
    if (!track || !viewport) return;

    hitungUkuran();

    const ro = new ResizeObserver(() => {
      hitungUkuran();
    });
    ro.observe(viewport);
    ro.observe(track);
    if (stickyRef.current) ro.observe(stickyRef.current);

    const onResize = () => hitungUkuran();
    const onOrientation = () => window.setTimeout(hitungUkuran, 150);
    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', onOrientation);

    // Hitung ulang setelah semua gambar di dalam track selesai dimuat
    const imgs = Array.from(track.querySelectorAll('img'));
    const onImgLoad = () => hitungUkuran();
    imgs.forEach((img) => {
      if (!img.complete) {
        img.addEventListener('load', onImgLoad);
        img.addEventListener('error', onImgLoad);
      }
    });

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => hitungUkuran()).catch(() => {});
    }

    return () => {
      ro.disconnect();
      window.removeEventListener('resize', onResize);
      window.removeEventListener('orientationchange', onOrientation);
      imgs.forEach((img) => {
        img.removeEventListener('load', onImgLoad);
        img.removeEventListener('error', onImgLoad);
      });
    };
  }, [hitungUkuran, reducedMotion]);

  // Sinkronkan posisi geser horizontal dengan posisi scroll vertikal
  useEffect(() => {
    if (!aktifPin) {
      if (trackRef.current) {
        trackRef.current.style.transform = 'translate3d(0, 0, 0)';
      }
      setProgress(0);
      return;
    }

    let rafId = 0;
    const update = () => {
      rafId = 0;
      const outer = outerRef.current;
      const track = trackRef.current;
      if (!outer || !track) return;

      const rect = outer.getBoundingClientRect();
      const scrolled = stickyTop - rect.top;
      const clamped = Math.max(0, Math.min(maxShift, scrolled));
      const pct = maxShift > 0 ? clamped / maxShift : 0;

      track.style.transform = `translate3d(${-clamped}px, 0, 0)`;
      setProgress(pct);
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
    };
  }, [aktifPin, maxShift, stickyTop]);

  const geserTombol = (arah: 'kiri' | 'kanan') => {
    if (reducedMotion || !aktifPin) {
      const el = fallbackRef.current;
      if (!el) return;
      const step = Math.max(240, el.clientWidth * 0.72);
      el.scrollBy({
        left: arah === 'kanan' ? step : -step,
        behavior: reducedMotion ? 'auto' : 'smooth',
      });
      return;
    }

    const outer = outerRef.current;
    if (!outer) return;
    const step = Math.max(260, (viewportRef.current?.clientWidth || 360) * 0.65);
    const outerTopDoc = window.scrollY + outer.getBoundingClientRect().top - stickyTop;
    const currentOffset = Math.max(0, Math.min(maxShift, window.scrollY - outerTopDoc));
    const nextOffset = Math.max(
      0,
      Math.min(maxShift, currentOffset + (arah === 'kanan' ? step : -step))
    );
    window.scrollTo({
      top: outerTopDoc + nextOffset,
      behavior: 'smooth',
    });
  };

  // Mode ramah "kurangi gerakan": geser jari biasa tanpa pin
  if (reducedMotion) {
    return (
      <section className={`py-8 sm:py-12 ${className}`}>
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="min-w-0">
              <h2 className="font-display text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
                {judul}
              </h2>
              <p className="mt-1 text-sm text-stone-600">{subjudul}</p>
            </div>
            <div className="flex items-center gap-2">
              {aksiKanan}
              <div className="hidden items-center gap-2 sm:flex">
                <button
                  type="button"
                  onClick={() => geserTombol('kiri')}
                  aria-label={`${judul} sebelumnya`}
                  className="flex h-11 w-11 items-center justify-center rounded-xl border border-stone-200 bg-white text-stone-700 hover:border-hutan-700"
                >
                  <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => geserTombol('kanan')}
                  aria-label={`${judul} berikutnya`}
                  className="flex h-11 w-11 items-center justify-center rounded-xl border border-stone-200 bg-white text-stone-700 hover:border-hutan-700"
                >
                  <ChevronRight className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          <div
            ref={fallbackRef}
            className="no-scrollbar mt-5 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2"
          >
            {children}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      ref={outerRef}
      style={{
        height: aktifPin ? `${stickyHeight + maxShift}px` : 'auto',
      }}
      className={`relative ${className}`}
    >
      <div
        ref={stickyRef}
        style={{ top: `${stickyTop}px` }}
        className={`flex flex-col justify-center overflow-x-clip ${
          aktifPin
            ? 'sticky h-[100svh] pb-20 pt-4 md:h-[calc(100svh-64px)] md:pb-8 md:pt-6'
            : 'py-8 sm:py-12'
        }`}
      >
        <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="min-w-0">
              <h2 className="font-display text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
                {judul}
              </h2>
              <p className="mt-1 text-sm text-stone-600">{subjudul}</p>
            </div>

            <div className="flex items-center gap-2">
              {aksiKanan}
              {aktifPin && (
                <div className="hidden items-center gap-2 sm:flex">
                  <button
                    type="button"
                    onClick={() => geserTombol('kiri')}
                    disabled={progress <= 0.01}
                    aria-label={`${judul} sebelumnya`}
                    className="flex h-11 w-11 items-center justify-center rounded-xl border border-stone-200 bg-white text-stone-700 transition-colors hover:border-hutan-700 disabled:opacity-40"
                  >
                    <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => geserTombol('kanan')}
                    disabled={progress >= 0.99}
                    aria-label={`${judul} berikutnya`}
                    className="flex h-11 w-11 items-center justify-center rounded-xl border border-stone-200 bg-white text-stone-700 transition-colors hover:border-hutan-700 disabled:opacity-40"
                  >
                    <ChevronRight className="h-5 w-5" aria-hidden="true" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Jalur kartu horizontal yang sejajar dengan batas kiri-kanan halaman */}
        <div
          ref={viewportRef}
          className="mt-4 w-full overflow-x-clip sm:mt-6"
        >
          <div
            ref={trackRef}
            className="flex w-max items-stretch gap-3.5 px-4 will-change-transform sm:gap-4 sm:px-6 lg:px-[max(2rem,calc((100vw-72rem)/2+2rem))]"
          >
            {children}
          </div>
        </div>

        {/* Garis petunjuk kemajuan geser samping */}
        {aktifPin && (
          <div className="mx-auto mt-4 flex w-full max-w-6xl items-center justify-between gap-4 px-4 sm:mt-5 sm:px-6 lg:px-8">
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-stone-200/80">
              <div
                style={{ width: `${Math.max(8, Math.round(progress * 100))}%` }}
                className="h-full rounded-full bg-hutan-800"
              />
            </div>
            <span className="tabular-nums shrink-0 text-sm font-medium text-stone-600">
              {progress >= 0.98 ? 'Lanjut ke bawah' : 'Scroll untuk geser'}
            </span>
          </div>
        )}
      </div>
    </section>
  );
}
