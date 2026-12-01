/**
 * qr-scanner.js
 * Membaca isi QR code dari file foto menggunakan library jsQR.
 *
 * Pemakaian:
 *   QRScanner.scanFile(file).then(function (text) { ... });
 */
(function (global) {
  'use strict';

  function loadImage(file) {
    return new Promise(function (resolve, reject) {
      var url = URL.createObjectURL(file);
      var img = new Image();
      img.onload = function () { URL.revokeObjectURL(url); resolve(img); };
      img.onerror = function () { URL.revokeObjectURL(url); reject(new Error('File bukan gambar yang valid.')); };
      img.src = url;
    });
  }

  // Coba decode pada ukuran tertentu (foto besar sering lebih mudah dibaca setelah diperkecil)
  function tryDecode(img, maxSize) {
    var w = img.naturalWidth, h = img.naturalHeight;
    var scale = Math.min(1, maxSize / Math.max(w, h));
    w = Math.max(1, Math.round(w * scale));
    h = Math.max(1, Math.round(h * scale));

    var canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    var ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(img, 0, 0, w, h);

    var data = ctx.getImageData(0, 0, w, h);
    var code = global.jsQR(data.data, w, h, { inversionAttempts: 'attemptBoth' });
    return code ? code.data : null;
  }

  function scanFile(file) {
    if (typeof global.jsQR !== 'function') {
      return Promise.reject(new Error('Library jsQR gagal dimuat. Periksa koneksi internet.'));
    }
    return loadImage(file).then(function (img) {
      var sizes = [800, 1200, 500, 1600, Infinity];
      for (var i = 0; i < sizes.length; i++) {
        var result = tryDecode(img, sizes[i]);
        if (result) return result;
      }
      throw new Error('QR tidak terdeteksi. Gunakan foto yang lebih jelas dan tidak terpotong.');
    });
  }

  global.QRScanner = { scanFile: scanFile };
})(window);
