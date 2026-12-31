import { useState } from 'react';
import {
  ChevronDown,
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Truck,
} from 'lucide-react';
import { DAFTAR_FAQ, GAMBAR_ASET } from '../dataContoh';
import { PENGATURAN_TOKO } from '../pengaturan';
import { buatLinkWhatsApp, formatRupiah } from '../utils/harga';
import { GambarAman } from '../components/GambarAman';

export function KontakPage() {
  const [faqTerbuka, setFaqTerbuka] = useState<string | null>(DAFTAR_FAQ[0]?.id ?? null);
  const waUrl = buatLinkWhatsApp(PENGATURAN_TOKO.sapaanWhatsAppCepat);

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <div className="overflow-hidden rounded-3xl border border-stone-200 bg-white">
        <div className="relative h-48 w-full overflow-hidden bg-stone-900 sm:h-64">
          <GambarAman
            src={GAMBAR_ASET.gudang}
            alt={`Gudang ${PENGATURAN_TOKO.namaToko}`}
            containerClassName="h-full w-full"
            className="h-full w-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-stone-950/80 via-stone-950/30 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-5 text-white sm:p-7">
            <h1 className="font-display text-2xl font-bold sm:text-3xl">
              Hubungi {PENGATURAN_TOKO.namaToko}
            </h1>
            <p className="mt-1 max-w-xl text-sm text-white/90">
              {PENGATURAN_TOKO.catatanContoh}
            </p>
          </div>
        </div>

        <div className="grid gap-6 p-5 md:grid-cols-2 sm:p-7">
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-hutan-700" aria-hidden="true" />
              <div>
                <h2 className="text-sm font-bold text-stone-900">Alamat gudang &amp; toko</h2>
                <p className="mt-0.5 text-sm leading-relaxed text-stone-600">
                  {PENGATURAN_TOKO.alamat}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Clock className="mt-0.5 h-5 w-5 shrink-0 text-hutan-700" aria-hidden="true" />
              <div>
                <h2 className="text-sm font-bold text-stone-900">Jam operasional</h2>
                <p className="mt-0.5 text-sm leading-relaxed text-stone-600">
                  {PENGATURAN_TOKO.jamBuka}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Truck className="mt-0.5 h-5 w-5 shrink-0 text-senja-600" aria-hidden="true" />
              <div>
                <h2 className="text-sm font-bold text-stone-900">Area pengantaran</h2>
                <p className="mt-0.5 text-sm leading-relaxed text-stone-600">
                  {PENGATURAN_TOKO.areaAntar}. Ongkir standar{' '}
                  {formatRupiah(PENGATURAN_TOKO.ongkirStandar)}, gratis untuk belanja minimal{' '}
                  {formatRupiah(PENGATURAN_TOKO.minimalGratisOngkir)}.
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-between gap-4 rounded-2xl bg-hutan-50/70 p-5">
            <div className="space-y-3">
              <div className="flex items-center gap-3 text-sm text-stone-700">
                <Phone className="h-4.5 w-4.5 shrink-0 text-hutan-700" aria-hidden="true" />
                <span className="tabular-nums font-medium">{PENGATURAN_TOKO.teleponTampil}</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-stone-700">
                <Mail className="h-4.5 w-4.5 shrink-0 text-hutan-700" aria-hidden="true" />
                <span className="min-w-0 break-all">{PENGATURAN_TOKO.email}</span>
              </div>
            </div>

            <div className="space-y-2.5">
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-hutan-800 px-5 text-sm font-semibold text-white transition-colors hover:bg-hutan-700"
              >
                <MessageCircle className="h-4.5 w-4.5" aria-hidden="true" />
                Chat WhatsApp Sekarang
              </a>
              <p className="text-center text-sm text-stone-600">
                Respon simulasi selama jam operasional toko.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Accordion tanya jawab */}
      <section className="mt-10">
        <h2 className="font-display text-2xl font-bold text-stone-900">
          Pertanyaan yang sering diajukan
        </h2>
        <div className="mt-4 divide-y divide-stone-200 overflow-hidden rounded-3xl border border-stone-200 bg-white">
          {DAFTAR_FAQ.map((faq) => {
            const terbuka = faqTerbuka === faq.id;
            return (
              <div key={faq.id}>
                <button
                  type="button"
                  aria-expanded={terbuka}
                  onClick={() => setFaqTerbuka(terbuka ? null : faq.id)}
                  className="flex min-h-[48px] w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-stone-900 transition-colors hover:bg-stone-50 sm:px-6 sm:text-[15px]"
                >
                  <span>{faq.tanya}</span>
                  <ChevronDown
                    className={`h-4.5 w-4.5 shrink-0 text-stone-500 transition-transform ${
                      terbuka ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>
                {terbuka && (
                  <div className="px-5 pb-4 text-sm leading-relaxed text-stone-600 sm:px-6">
                    {faq.jawab}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
