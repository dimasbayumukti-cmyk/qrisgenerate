/**
 * qris.js
 * TUGAS: hanya mengubah kode QRIS statis menjadi kode QRIS dinamis (teks -> teks).
 * File ini TIDAK membuat gambar QR. Pembuatan gambar ada di qr-generator.js.
 *
 * Cara kerja:
 *   1. Isi variabel kodeQris dan nominal
 *   2. Jalankan ubahQris()
 *   3. Hasilnya tersimpan di variabel hasilQris
 *
 * Bisa juga dijalankan langsung lewat terminal:  node qris.js
 */

// =====================================================================
//  VARIABEL — ubah nilai di sini
// =====================================================================

var kodeQris = '00020101021126710019ID.CO.BANKJATIM.WWW01189360011400000888740215ID20230008857770303UKE51440014ID.CO.QRIS.WWW0215ID20232699107250303UKE5204939953033605802ID5913082 PUSK PURI6009MOJOKERTO61056136362070703A016304402B';
var nominal  = 10000;
var hasilQris = '';   // akan terisi setelah ubahQris() dijalankan


// =====================================================================
//  FUNGSI UTAMA
// =====================================================================

/**
 * Mengubah kodeQris (statis) menjadi dinamis dengan nominal,
 * lalu menyimpan hasilnya ke variabel hasilQris.
 */
function ubahQris() {
  var kode = String(kodeQris).trim();
  cekQris(kode);

  // Bersihkan nominal: buang titik/koma/huruf, buang nol di depan
  var nilai = String(nominal).replace(/\D/g, '').replace(/^0+/, '');
  if (!nilai) throw new Error('Nominal harus lebih dari 0.');
  if (nilai.length > 13) throw new Error('Nominal terlalu besar.');

  // Pecah kode menjadi potongan-potongan tag
  var tags = pecahKode(kode);

  // Buang tag 54 (nominal lama, jika ada) dan tag 63 (CRC lama)
  tags = tags.filter(function (t) {
    return t.tag !== '54' && t.tag !== '63';
  });

  // PERUBAHAN 1: tag 01 -> "12" (dinamis)
  tags.forEach(function (t) {
    if (t.tag === '01') t.isi = '12';
  });

  // PERUBAHAN 2: sisipkan tag 54 berisi nominal, sebelum tag 58
  sisipkanTag(tags, { tag: '54', isi: nilai });

  // PERUBAHAN 3: hitung ulang CRC (tag 63)
  var badan = gabungKode(tags) + '6304';
  hasilQris = badan + hitungCRC(badan);

  return hasilQris;
}


// =====================================================================
//  FUNGSI PEMBANTU
// =====================================================================

/** Memecah kode QRIS jadi daftar { tag, isi }. Format: [tag 2][panjang 2][isi] */
function pecahKode(kode) {
  var hasil = [];
  var i = 0;
  while (i < kode.length) {
    var tag = kode.substr(i, 2);
    var panjang = parseInt(kode.substr(i + 2, 2), 10);
    var isi = kode.substr(i + 4, panjang);
    if (!/^\d{2}$/.test(tag) || isNaN(panjang) || isi.length !== panjang) {
      throw new Error('Format kode QRIS rusak di posisi ' + i + '.');
    }
    hasil.push({ tag: tag, isi: isi });
    i += 4 + panjang;
  }
  return hasil;
}

/** Menggabungkan kembali daftar { tag, isi } menjadi kode QRIS */
function gabungKode(tags) {
  return tags.map(function (t) {
    var panjang = String(t.isi.length).padStart(2, '0');
    return t.tag + panjang + t.isi;
  }).join('');
}

/** Menyisipkan tag sesuai urutan nomor tag (54 masuk sebelum 58) */
function sisipkanTag(tags, tagBaru) {
  var nomor = parseInt(tagBaru.tag, 10);
  for (var i = 0; i < tags.length; i++) {
    if (parseInt(tags[i].tag, 10) > nomor) {
      tags.splice(i, 0, tagBaru);
      return;
    }
  }
  tags.push(tagBaru);
}

/** CRC16-CCITT (standar QRIS / EMVCo), hasil 4 karakter hex */
function hitungCRC(teks) {
  var crc = 0xFFFF;
  for (var i = 0; i < teks.length; i++) {
    crc ^= teks.charCodeAt(i) << 8;
    for (var j = 0; j < 8; j++) {
      crc = (crc & 0x8000) ? ((crc << 1) ^ 0x1021) : (crc << 1);
      crc &= 0xFFFF;
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

/** Memastikan kode adalah QRIS yang valid (awalan & CRC cocok) */
function cekQris(kode) {
  if (kode.indexOf('000201') !== 0) {
    throw new Error('Ini bukan kode QRIS (harus diawali 000201).');
  }
  var crcAsli = kode.slice(-4).toUpperCase();
  var crcHitung = hitungCRC(kode.slice(0, -4));
  if (kode.slice(-8, -4) !== '6304' || crcAsli !== crcHitung) {
    throw new Error('CRC QRIS tidak cocok, QR rusak atau salah baca.');
  }
  return true;
}

/** Mengambil info merchant dari kode QRIS (untuk ditampilkan di web) */
function infoQris(kode) {
  kode = String(kode).trim();
  cekQris(kode);
  var info = {};
  pecahKode(kode).forEach(function (t) { info[t.tag] = t.isi; });
  return {
    merchant: info['59'] || '-',
    kota: info['60'] || '-',
    jenis: info['01'] === '11' ? 'Statis' : (info['01'] === '12' ? 'Dinamis' : '-')
  };
}


// =====================================================================
//  Jika dijalankan lewat terminal (node qris.js), langsung proses variabel
// =====================================================================
if (typeof window === 'undefined' && typeof require !== 'undefined' && require.main === module) {
  ubahQris();
  console.log('Kode statis :', kodeQris);
  console.log('Nominal     :', nominal);
  console.log('Kode dinamis:', hasilQris);
}
