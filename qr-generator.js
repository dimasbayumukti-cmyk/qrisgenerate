
/**
 * Menggambar QR code dari teks ke dalam elemen HTML.
 * @param {HTMLElement} wadah  elemen tempat QR ditampilkan
 * @param {string} teks        isi QR (kode QRIS dinamis)
 */
function buatGambarQR(wadah, teks) {
  if (typeof QRCode !== 'function') {
    throw new Error('Library QRCode gagal dimuat. Periksa koneksi internet.');
  }
  wadah.innerHTML = '';
  new QRCode(wadah, {
    text: teks,
    width: 280,
    height: 280,
    correctLevel: QRCode.CorrectLevel.M
  });
}

/**
 * Download QR sebagai PNG, lengkap dengan nominal & nama merchant di bawahnya.
 * @param {HTMLElement} wadah   elemen yang berisi QR hasil buatGambarQR()
 * @param {string} judul        teks besar (misal "Rp 10.000")
 * @param {string} subjudul     teks kecil (misal nama merchant)
 * @param {string} namaFile     nama file PNG
 */
function downloadGambarQR(wadah, judul, subjudul, namaFile) {
  var qr = wadah.querySelector('canvas');
  if (!qr) return;

  var jarak = 32, tinggiTeks = 90;
  var c = document.createElement('canvas');
  c.width = qr.width + jarak * 2;
  c.height = qr.height + jarak * 2 + tinggiTeks;

  var ctx = c.getContext('2d');
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.drawImage(qr, jarak, jarak);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#111';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText(judul, c.width / 2, qr.height + jarak + 40);
  ctx.fillStyle = '#555';
  ctx.font = '16px sans-serif';
  ctx.fillText(subjudul, c.width / 2, qr.height + jarak + 70);

  var a = document.createElement('a');
  a.download = namaFile || 'qris.png';
  a.href = c.toDataURL('image/png');
  a.click();
}
