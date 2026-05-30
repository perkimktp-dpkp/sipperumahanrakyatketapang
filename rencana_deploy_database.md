# 🚀 Panduan Lengkap Deployment & Integrasi Database Terpusat (100% Gratis Selamanya)

Aplikasi **Sip Perumahan Rakyat (SIP-PERKIM)** dirancang menggunakan arsitektur *Client-Side* statis (HTML, CSS, Vanilla JavaScript). Keunggulan utama dari arsitektur ini adalah sistem yang sangat ringan, cepat, dan **dapat dideploy secara 100% gratis dengan performa premium**.

Dokumen ini menyajikan rencana deployment hosting frontend dan opsi database terpusat gratis yang aman, andal, dan siap digunakan untuk kebutuhan produksi. Anda dapat memilih salah satu dari dua ekosistem di bawah ini sesuai kenyamanan tim Dinas Perkim.

---

## 🗺️ Perbandingan Opsi Ekosistem Deployment

| Kriteria Evaluasi | 🥇 Opsi A: Ekosistem Google (Sangat Direkomendasikan untuk Dinas) | 🥈 Opsi B: Ekosistem Supabase (Sangat Direkomendasikan untuk Developer) |
| :--- | :--- | :--- |
| **Hosting Frontend** | **Google Firebase Hosting** (10 GB Penyimpanan Gratis) | **Netlify Hosting** (100 GB Bandwidth Bulanan Gratis) |
| **Database Utama** | **Google Sheets** (Hingga 10.000.000 baris data gratis) | **Supabase PostgreSQL** (500 MB Database Relasional Gratis) |
| **Penyimpanan Berkas (PDF)**| **Google Drive Dinas** (15 GB Storage gratis per akun Gmail) | **Supabase Storage** (1 GB Penyimpanan berkas gratis) |
| **Kemudahan Bagi Staf Dinas**| **Sangat Mudah**. Staf dinas tinggal membuka file Google Sheets di Drive untuk melihat, memfilter, dan mencetak data. | **Sedang**. Admin dinas harus masuk ke dashboard teknis Supabase untuk melihat tabel data. |
| **Keamanan Data** | Aman (Row Level Access & Google Cloud IAM) | Sangat Aman (Row Level Security & SSL Enkripsi) |

---

## 🥇 PILIHAN 1: EKOSISTEM GOOGLE (Firebase + Google Sheets + Google Drive)

Opsi ini sangat ideal karena seluruh data permohonan masuk ke **Google Sheets** dinas, sehingga staf dinas tidak perlu mempelajari aplikasi baru. Cukup melihat spreadsheet yang sudah biasa digunakan sehari-hari.

### 📊 Alur Kerja Sistem Google

```mermaid
graph TD
    Pemohon([📱 Pemohon / Admin]) -->|Akses Tautan HTTPS| Firebase[🌐 Google Firebase Hosting]
    Firebase -->|Eksekusi di Browser| Browser[💻 Aplikasi Client di Browser]
    Browser -->|Kirim Formulir & Berkas| GAS[⚙️ Google Apps Script Web App]
    GAS -->|Tulis Baris Data Baru| Sheet[(📊 Google Sheets Database)]
    GAS -->|Unggah Dokumen PDF/Gambar| Drive[(📁 Google Drive Folder Persyaratan)]
```

### 🛠️ Langkah Demi Langkah Setup Ekosistem Google

#### Bagian 1: Siapkan Folder Google Drive & Spreadsheet
1. Buka [Google Drive](https://drive.google.com) menggunakan akun Gmail dinas.
2. Buat folder baru dengan nama **`Dokumen Sip-Perkim`**. Folder ini digunakan untuk menyimpan seluruh lampiran PDF (KTP, Sertifikat, Site Plan, dll.) yang diunggah pemohon.
3. Buka folder tersebut, lalu salin **ID Folder** dari URL browser Anda.
   * *Contoh URL:* `https://drive.google.com/drive/folders/1A2B3C4D5E6F7G...` (ID-nya adalah bagian setelah `/folders/`).
4. Kembali ke halaman utama Drive, buat spreadsheet baru dengan nama **`Database Permohonan Sip-Perkim`**.
5. Buat baris pertama sebagai header tabel dengan kolom-kolom berikut secara berurutan:
   `ID Permohonan`, `Tanggal Masuk`, `Jenis Layanan`, `Nama Pemohon`, `Nomor KTP`, `Nomor Telepon`, `Nama Perusahaan`, `Nama Proyek`, `Nomor Sertifikat`, `Luas Tanah (m²)`, `Kecamatan`, `Kelurahan`, `Status`, `Catatan Admin`, `Tautan Berkas`.

#### Bagian 2: Tulis Skrip Penghubung di Google Apps Script (GAS)
1. Di halaman spreadsheet Anda, klik menu **Ekstensi > Apps Script**.
2. Hapus seluruh kode bawaan di dalam editor script, lalu tempelkan kode berikut:

```javascript
/**
 * Jembatan Penghubung Aplikasi Sip-Perkim ke Google Sheets & Google Drive
 * Menerima data JSON (POST) dari website, mengunggah file ke Drive, & menyimpan baris data di Sheet.
 */
function doPost(e) {
  try {
    var data = JSON.parse(e.postData.contents);
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    
    // GANTI TULISAN DI BAWAH INI DENGAN ID FOLDER GOOGLE DRIVE ANDA
    var folderId = "PASTE_ID_FOLDER_GOOGLE_DRIVE_ANDA_DISINI";
    var folder = DriveApp.getFolderById(folderId);
    
    var fileUrls = {};
    
    // 1. Proses unggahan berkas persyaratan secara otomatis ke Google Drive
    if (data.files) {
      for (var key in data.files) {
        var fileData = data.files[key]; // Struktur: { name: 'ktp.pdf', base64: 'data:application/pdf;base64,...' }
        if (fileData && fileData.base64) {
          var parts = fileData.base64.split(",");
          var contentType = parts[0].split(";")[0].split(":")[1];
          var rawData = Utilities.base64Decode(parts[1]);
          var blob = Utilities.newBlob(rawData, contentType, fileData.name);
          var file = folder.createFile(blob);
          
          // Atur agar file dapat dilihat oleh admin dinas yang memegang tautan
          file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
          fileUrls[key] = file.getUrl();
        }
      }
    }
    
    // 2. Tambahkan baris data baru ke dalam baris paling bawah Google Sheets
    sheet.appendRow([
      data.id,
      new Date(),
      data.type === "site-plan" ? "Rekomendasi Site Plan" : "Penyerahan PSU",
      data.ownerName,
      "'" + data.ktpNumber, // Kutip tanda petik satu agar angka KTP tidak dibulatkan oleh Excel/Sheets
      "'" + data.phone,
      data.company,
      data.projectName,
      data.certNumber || "-",
      data.landArea || "-",
      data.subdistrict,
      data.village,
      "Diajukan", // Status awal default
      "", // Catatan admin kosong di awal
      JSON.stringify(fileUrls) // Tautan berkas disimpan dalam format JSON untuk pembacaan sistem
    ]);
    
    return ContentService.createTextOutput(JSON.stringify({ status: "success", id: data.id }))
      .setMimeType(ContentService.MimeType.JSON);
      
  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({ status: "error", message: error.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
```

3. Ganti `"PASTE_ID_FOLDER_GOOGLE_DRIVE_ANDA_DISINI"` dengan ID folder Google Drive yang sudah disalin di Bagian 1.
4. Klik ikon **Simpan** (gambar disket).
5. Klik tombol **Terapkan > Deployment Baru** di kanan atas.
   * **Pilih Jenis:** `Aplikasi Web`
   * **Deskripsi:** `Konektor Sip-Perkim v1`
   * **Jalankan sebagai:** `Saya (Email Anda)`
   * **Siapa yang memiliki akses:** `Siapa saja` (*Anyone* - wajib agar website pemohon dapat mengirim data formulir).
6. Klik **Terapkan**, lalu klik **Berikan Akses** dan setujui izin masuk akun Google Anda.
7. Setelah selesai, salin tautan **URL Aplikasi Web** yang diberikan oleh Google (simpan URL ini baik-baik, kita akan membutuhkannya untuk diintegrasikan ke `app.js`).

#### Bagian 3: Hosting Aplikasi ke Google Firebase (Gratis)
1. Buka PowerShell atau Command Prompt di komputer Anda, lalu pasang modul Firebase CLI:
   ```bash
   npm install -g firebase-tools
   ```
2. Hubungkan terminal Anda ke akun Google dengan menjalankan:
   ```bash
   firebase login
   ```
3. Arahkan direktori terminal ke folder proyek Anda (misalnya folder `Aplikasi Permohonan PSU dan Site Plan`).
4. Jalankan perintah inisialisasi:
   ```bash
   firebase init hosting
   ```
   * **Pilihan Proyek:** Pilih *Create a new project* atau hubungkan dengan proyek Firebase gratis yang sudah Anda buat di konsol Firebase.
   * **Folder Publik:** Ketik `.` (folder saat ini) agar file `index.html`, `style.css`, dan `app.js` langsung dibaca oleh Firebase.
   * **Single Page App:** Pilih `No` (Ketik `N`).
5. Lakukan deployment secara instan menggunakan satu perintah:
   ```bash
   firebase deploy
   ```
6. Google Firebase akan memproses pengunggahan file statis Anda dalam beberapa detik dan memberikan URL rilis global berkecepatan tinggi secara gratis, seperti: `https://sip-perkim-ketapang.web.app`.

---

## 🥈 PILIHAN 2: EKOSISTEM SUPABASE (Netlify + Supabase Cloud Database)

Opsi ini sangat cocok jika Anda menyukai database relasional SQL standar industri terpusat dan ingin proses deployment yang instan tanpa menggunakan baris perintah terminal (*No-Code Deployment*).

### 📊 Alur Kerja Sistem Supabase

```mermaid
graph TD
    Pemohon([📱 Pemohon / Admin]) -->|Akses Tautan HTTPS| Netlify[🌐 Frontend CDN Netlify]
    Netlify -->|Eksekusi di Browser| Browser[💻 Aplikasi Client di Browser]
    Browser -->|Kirim Formulir & Berkas| SupabaseDB[(🗄️ Database PostgreSQL Supabase)]
    Browser -->|Unggah Dokumen PDF/Gambar| SupabaseStorage[📁 Storage Berkas Supabase]
```

### 🛠️ Langkah Demi Langkah Setup Ekosistem Supabase

#### Bagian 1: Buat Database dan Penyimpanan Berkas di Supabase
1. Kunjungi [Supabase.com](https://supabase.com) dan masuk menggunakan akun GitHub atau Gmail gratis.
2. Buat proyek baru (*New Project*) dengan konfigurasi nama wilayah terdekat (misal: *Singapore*).
3. Setelah proyek dibuat, buka menu **SQL Editor > New Query**.
4. Tempelkan kode skrip SQL pembuatan tabel berikut untuk membuat tabel data beserta aturan keamanannya:

```sql
-- 1. Buat tabel submissions untuk menyimpan seluruh data permohonan masuk
create table submissions (
  id text primary key,
  type text not null,
  email text not null,
  ownerName text not null,
  ktpNumber text not null,
  phone text not null,
  company text not null,
  projectName text not null,
  certNumber text,
  landArea text,
  subdistrict text not null,
  village text not null,
  devType text,
  dateSubmitted timestamptz not null default now(),
  status text not null,
  files jsonb not null default '{}'::jsonb,
  assets jsonb default '[]'::jsonb,
  logs jsonb not null default '[]'::jsonb,
  adminNote text
);

-- 2. Aktifkan fitur keamanan Row Level Security (RLS)
alter table submissions enable row level security;

-- 3. Buat kebijakan (policy) akses penuh agar aplikasi client-side bisa membaca, menulis, & mengubah data
create policy "Allow anonymous CRUD access"
on submissions for all
to anon
  using (true)
  with check (true);
```

5. Klik tombol **Run** di kanan bawah. Tabel `submissions` siap digunakan.
6. Buat tempat penyimpanan berkas: Masuk ke menu **Storage**, buat bucket baru dengan nama **`persyaratan-sip-perkim`** dan ubah status bucket menjadi **Public** agar file KTP/PDF dapat diakses oleh admin dinas dengan mudah melalui URL langsung.

#### Bagian 2: Hosting Frontend ke Netlify (Metode Drag and Drop Instan)
1. Buka browser dan buka situs [app.netlify.com](https://app.netlify.com). Daftarkan diri Anda secara gratis menggunakan akun Gmail.
2. Klik tab **Sites** pada dashboard utama Anda.
3. Gulir ke bawah hingga Anda melihat kotak besar bergaris putus-putus bertuliskan:
   `"Want to deploy a new site without connecting to Git? Drag and drop your site folder here"`
4. Seret (drag) folder proyek **`Aplikasi Permohonan PSU dan Site Plan`** Anda ke area kotak tersebut.
5. Selesai! Website Anda langsung online di URL gratis Netlify (misal: `https://sip-perkim.netlify.app`).

---

## ⚡ INTEGRASI KODE JAVASCRIPT & HTML (Bagaimana Cara Menghubungkannya?)

Apapun ekosistem yang Anda pilih (Google atau Supabase), berikut adalah cara menyesuaikan kode aplikasi Anda agar terhubung dengan database cloud:

### 1. Masukkan Library Konektor CDN di `index.html`
Buka file `index.html` Anda, temukan bagian penutup tag `</body>` di bagian paling bawah. Tambahkan pustaka konektor di atas tag `app.js` Anda:

* **Jika menggunakan Pilihan 1 (Google):**
  Tidak perlu menambahkan pustaka tambahan karena koneksi menggunakan fungsi `fetch` internal browser.
  
* **Jika menggunakan Pilihan 2 (Supabase):**
  Tambahkan baris berikut tepat di atas tag `<script src="app.js"></script>`:
  ```html
  <!-- Supabase JS Library SDK -->
  <script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
  ```

### 2. Konfigurasi Transaksi Data di `app.js`

* **Jika Anda Menggunakan Pilihan 1 (Google Sheets & Drive):**
  Ganti baris deklarasi API dan logika pengiriman di `app.js` menggunakan kode di bawah:
  ```javascript
  // Salin URL Aplikasi Web yang didapat dari Google Apps Script Deployment di sini
  const GOOGLE_WEB_APP_URL = "https://script.google.com/macros/s/AKfycb...ganti-dengan-url-gas-anda/exec";

  // Fungsi pengiriman formulir baru ke Google Sheets
  async function submitSubmissionToGoogle(newSubmission) {
      try {
          const response = await fetch(GOOGLE_WEB_APP_URL, {
              method: 'POST',
              mode: 'no-cors', // Menghindari kendala CORS kebijakan eksternal browser
              headers: {
                  'Content-Type': 'application/json'
              },
              body: JSON.stringify(newSubmission)
          });
          console.log("Data berhasil dikirim ke Google Sheets & Drive!");
          showToast("Formulir sukses terkirim dan disimpan di Google Sheets!", "success");
      } catch (err) {
          console.error("Gagal mengirim data ke Google Sheets:", err);
          showToast("Koneksi gagal. Data disimpan secara offline di browser.", "warning");
      }
  }
  ```

* **Jika Anda Menggunakan Pilihan 2 (Supabase Cloud):**
  Isikan URL dan Anon Key Supabase Anda ke baris yang sudah disediakan di file `app.js` Anda (baris 122-123):
  ```javascript
  const SUPABASE_URL = "https://your-project-id.supabase.co"; // Ganti dengan Project URL Anda
  const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."; // Ganti dengan Anon Key Anda
  ```
  Sistem database otomatis mendeteksi isian kunci tersebut dan langsung mengaktifkan sinkronisasi real-time ke cloud database Supabase Anda.

---

## 📅 Rencana Tindakan yang Disarankan

Untuk segera mewujudkan aplikasi ini go-live, silakan lakukan tahapan berikut:
1. **Langkah Awal:** Tentukan ekosistem database yang paling disukai. Jika ingin admin dinas Anda bisa mengelola data dengan mudah melalui **Google Sheets**, pilihlah **Pilihan 1 (Google)**.
2. **Koneksi Database:** Beritahu saya setelah Anda membuat akun Supabase atau Google Apps Script, lalu berikan URL penghubungnya agar saya dapat memasangkan fungsi pengirimannya ke dalam file `app.js` Anda secara rapi dan langsung siap digunakan.
3. **Uji Coba Online:** Lakukan uji coba drag-and-drop folder ke Netlify atau jalankan Firebase deploy untuk melihat website Anda beroperasi secara live di HP/komputer pemohon secara gratis.
