/**
 * app.js
 * Menghubungkan tampilan dengan:
 *   - qr-scanner.js   → membaca kode dari foto
 *   - qris.js         → mengubah kode (variabel kodeQris, nominal, hasilQris)
 *   - qr-generator.js → membuat & download gambar QR
 */
(function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };

  var dropzone = $('dropzone');
  var fileInput = $('fileInput');
  var preview = $('preview');
  var statusEl = $('status');
  var infoBox = $('info');
  var amountInput = $('amount');
  var generateBtn = $('generateBtn');
  var resultBox = $('result');
  var qrBox = $('qrcode');
  var resultAmount = $('resultAmount');
  var resultMerchant = $('resultMerchant');

  var kodeTerbaca = null;
  var namaMerchant = '';

  function setStatus(pesan, jenis) {
    statusEl.textContent = pesan || '';
    statusEl.className = 'status' + (jenis ? ' ' + jenis : '');
  }

  function formatRupiah(n) {
    return 'Rp ' + Number(n).toLocaleString('id-ID');
  }

  function ambilNominal() {
    return amountInput.value.replace(/\D/g, '');
  }

  function updateTombol() {
    generateBtn.disabled = !(kodeTerbaca && Number(ambilNominal()) > 0);
  }

  // ---------- 1. Upload & scan foto ----------
  dropzone.addEventListener('click', function () { fileInput.click(); });
  fileInput.addEventListener('change', function () {
    if (fileInput.files[0]) prosesFoto(fileInput.files[0]);
  });
  ['dragenter', 'dragover'].forEach(function (ev) {
    dropzone.addEventListener(ev, function (e) { e.preventDefault(); dropzone.classList.add('drag'); });
  });
  ['dragleave', 'drop'].forEach(function (ev) {
    dropzone.addEventListener(ev, function (e) { e.preventDefault(); dropzone.classList.remove('drag'); });
  });
  dropzone.addEventListener('drop', function (e) {
    if (e.dataTransfer.files[0]) prosesFoto(e.dataTransfer.files[0]);
  });

  function prosesFoto(file) {
    kodeTerbaca = null;
    infoBox.hidden = true;
    resultBox.hidden = true;
    updateTombol();

    preview.src = URL.createObjectURL(file);
    preview.hidden = false;
    setStatus('Membaca QR...');

    QRScanner.scanFile(file)
      .then(function (teks) {
        var info = infoQris(teks);          // dari qris.js
        kodeTerbaca = teks.trim();
        namaMerchant = info.merchant;

        $('infoMerchant').textContent = info.merchant;
        $('infoCity').textContent = info.kota;
        $('infoType').textContent = info.jenis;
        $('rawPayload').textContent = kodeTerbaca;
        infoBox.hidden = false;

        setStatus('QRIS berhasil dibaca.', 'ok');
        updateTombol();
        amountInput.focus();
      })
      .catch(function (err) { setStatus(err.message, 'error'); });
  }

  // ---------- 2. Input nominal ----------
  amountInput.addEventListener('input', function () {
    var angka = amountInput.value.replace(/\D/g, '').replace(/^0+/, '');
    amountInput.value = angka ? Number(angka).toLocaleString('id-ID') : '';
    updateTombol();
  });
  amountInput.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && !generateBtn.disabled) generate();
  });

  // ---------- 3. Ubah kode (qris.js) lalu buat gambar (qr-generator.js) ----------
  generateBtn.addEventListener('click', generate);

  function generate() {
    try {
      // Isi variabel di qris.js, lalu jalankan
      kodeQris = kodeTerbaca;
      nominal = ambilNominal();
      ubahQris();                          // hasilnya masuk ke hasilQris

      buatGambarQR(qrBox, hasilQris);      // dari qr-generator.js

      resultAmount.textContent = formatRupiah(nominal);
      resultMerchant.textContent = namaMerchant;
      $('dynamicPayload').textContent = hasilQris;
      resultBox.hidden = false;
      resultBox.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setStatus('QRIS dinamis berhasil dibuat.', 'ok');
    } catch (err) {
      setStatus(err.message, 'error');
    }
  }

  // ---------- Download & ganti nominal ----------
  $('downloadBtn').addEventListener('click', function () {
    downloadGambarQR(qrBox, resultAmount.textContent, namaMerchant, 'qris-' + nominal + '.png');
  });

  $('resetBtn').addEventListener('click', function () {
    resultBox.hidden = true;
    amountInput.value = '';
    updateTombol();
    amountInput.focus();
  });
})();
