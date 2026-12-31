/**
 * ============================================================
 * FILE PENGATURAN UTAMA TOKO
 * ============================================================
 * Cukup ubah tulisan di dalam tanda kutip ("...") di file ini
 * untuk mengganti nama toko, nomor WhatsApp, alamat, jam buka,
 * dan biaya ongkos kirim.
 */

export const PENGATURAN_TOKO = {
  /** Nama toko yang tampil di bagian atas dan bawah website */
  namaToko: 'Toko Grosir Contoh',

  /** Slogan singkat di halaman beranda */
  slogan: 'Sembako lengkap harga grosir bertingkat untuk warung, rumah makan, dan kebutuhan rumah.',

  /**
   * Nomor WhatsApp tujuan pesanan.
   * WAJIB diawali kode negara 62 tanpa tanda + atau spasi.
   * Contoh: '6281234567890'
   */
  nomorWhatsApp: '6281234567890',

  /** Nomor telepon untuk tampilan teks di halaman Kontak */
  teleponTampil: '0812-3456-7890 (contoh)',

  /** Email toko (opsional) */
  email: 'halo@tokogrosircontoh.id',

  /** Alamat toko/gudang */
  alamat: 'Jl. Pasar Baru Raya No. 18, Kecamatan Contoh, Kota Contoh 12345',

  /** Area layanan pengantaran */
  areaAntar: 'Area dalam kota (radius maksimal 10 km dari gudang contoh)',

  /** Jam operasional */
  jamBuka: 'Senin – Sabtu, 07.00 – 17.00 WIB (Minggu 08.00 – 13.00 WIB)',

  /** Ongkos kirim standar untuk pilihan "Diantar" (dalam Rupiah) */
  ongkirStandar: 15000,

  /** Minimal total belanja agar mendapat GRATIS ONGKIR (dalam Rupiah) */
  minimalGratisOngkir: 500000,

  /** Kalimat pembuka saat pembeli menekan tombol chat WhatsApp cepat */
  sapaanWhatsAppCepat:
    'Halo, saya ingin bertanya stok dan harga grosir terbaru di Toko Grosir Contoh.',

  /** Keterangan bahwa data di website ini masih contoh */
  catatanContoh:
    'Semua harga, stok, alamat, merek, dan ulasan di website ini adalah data contoh untuk simulasi.',
} as const;
