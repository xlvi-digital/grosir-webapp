export function SkeletonProdukGrid({ jumlah = 4 }: { jumlah?: number }) {
  return (
    <div
      className="grid grid-cols-1 gap-4 min-[390px]:grid-cols-2 min-[390px]:gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4"
      aria-busy="true"
      aria-label="Memuat daftar produk"
    >
      {Array.from({ length: jumlah }).map((_, idx) => (
        <div
          key={idx}
          className="overflow-hidden rounded-2xl border border-stone-200/70 bg-white"
        >
          <div className="skeleton-box aspect-[4/3] w-full" />
          <div className="space-y-2.5 p-3.5 sm:p-4">
            <div className="skeleton-box h-3 w-20 rounded" />
            <div className="skeleton-box h-4 w-4/5 rounded" />
            <div className="skeleton-box h-3 w-2/3 rounded" />
            <div className="flex items-center justify-between pt-2">
              <div className="space-y-1.5">
                <div className="skeleton-box h-4 w-24 rounded" />
                <div className="skeleton-box h-3 w-16 rounded" />
              </div>
              <div className="skeleton-box h-10 w-10 rounded-xl" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function SkeletonPesananList({ jumlah = 2 }: { jumlah?: number }) {
  return (
    <div className="space-y-3.5" aria-busy="true" aria-label="Memuat riwayat pesanan">
      {Array.from({ length: jumlah }).map((_, idx) => (
        <div
          key={idx}
          className="space-y-3 rounded-2xl border border-stone-200/70 bg-white p-4 sm:p-5"
        >
          <div className="flex items-center justify-between gap-4">
            <div className="skeleton-box h-4 w-32 rounded" />
            <div className="skeleton-box h-3.5 w-24 rounded" />
          </div>
          <div className="skeleton-box h-3 w-48 rounded" />
          <div className="space-y-2 border-t border-stone-100 pt-3">
            <div className="skeleton-box h-3.5 w-full rounded" />
            <div className="skeleton-box h-3.5 w-4/5 rounded" />
          </div>
          <div className="flex items-center justify-between border-t border-stone-100 pt-3">
            <div className="skeleton-box h-5 w-28 rounded" />
            <div className="skeleton-box h-9 w-28 rounded-xl" />
          </div>
        </div>
      ))}
    </div>
  );
}
