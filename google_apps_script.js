/**
 * =================================================================================
 * PANDUAN DAN KODE GOOGLE APPS SCRIPT KONEKTOR PORTAL SIP-PERKIM
 * =================================================================================
 * 
 * File ini berisi kode backend yang harus Anda pasang di Google Sheets Anda.
 * Ikuti langkah-langkah mudah di bawah ini untuk menghubungkan aplikasi Anda ke
 * Google Sheets dan Google Drive secara GRATIS selamanya.
 * 
 * ---------------------------------------------------------------------------------
 * 📋 LANGKAH SETUP KONEKSI GOOGLE SHEETS & DRIVE
 * ---------------------------------------------------------------------------------
 * 1. Buka Google Drive Anda (https://drive.google.com).
 * 2. Buat folder baru untuk menyimpan file-file PDF/Gambar yang diunggah pemohon.
 *    Beri nama misalnya: "Dokumen Sip-Perkim".
 * 3. Buka folder tersebut, lalu salin "ID Folder" yang ada di URL browser Anda.
 *    * Contoh URL: https://drive.google.com/drive/folders/1A2B3C4D5E6F7G8H9I0J...
 *    * ID Foldernya adalah: 1A2B3C4D5E6F7G8H9I0J... (salin bagian setelah /folders/)
 * 
 * 4. Kembali ke halaman utama Google Drive, buat spreadsheet baru dengan nama:
 *    "Database Permohonan Sip-Perkim".
 * 5. Buka spreadsheet tersebut. Pada baris 1 (Header), buat nama kolom berikut secara berurutan:
 *    A1: ID Permohonan
 *    B1: Tanggal Masuk
 *    C1: Jenis Layanan
 *    D1: Nama Pemohon
 *    E1: Nomor KTP
 *    F1: Nomor Telepon
 *    G1: Nama Perusahaan
 *    H1: Nama Proyek
 *    I1: Nomor Sertifikat
 *    J1: Luas Tanah (m²)
 *    K1: Kecamatan
 *    L1: Kelurahan
 *    M1: Status
 *    N1: Catatan Admin
 *    O1: Tautan Berkas
 * 
 * 6. Di dalam halaman Spreadsheet Anda, klik menu "Ekstensi" > "Apps Script".
 * 7. Hapus seluruh kode bawaan yang ada di halaman editor Apps Script tersebut.
 * 8. Salin seluruh isi KODE GOOGLE APPS SCRIPT di bawah dan tempelkan (paste) ke editor.
 * 9. Ganti tulisan "PASTE_ID_FOLDER_GOOGLE_DRIVE_ANDA_DISINI" pada baris 71 
 *    dengan ID Folder Google Drive yang telah Anda salin pada Langkah 3.
 * 10. Klik tombol "Simpan" (ikon disket).
 * 11. Di kanan atas, klik tombol "Terapkan" (Deploy) > "Deployment Baru".
 *     * Pilih jenis: "Aplikasi Web" (Klik ikon gerigi di sebelah kiri).
 *     * Deskripsi: Konektor Sip-Perkim v1
 *     * Jalankan sebagai: "Saya (email-anda@gmail.com)"
 *     * Siapa yang memiliki akses: "Siapa saja" (Anyone) - Wajib agar pemohon bisa mengirim data.
 *     * Klik "Terapkan". Setujui seluruh permintaan perizinan dari akun Google Anda.
 * 12. Setelah deployment berhasil, Google akan memberikan tautan "URL Aplikasi Web".
 *     Salin URL tersebut!
 * 
 * 13. Buka file "app.js" pada folder aplikasi ini menggunakan editor kode Anda.
 * 14. Temukan baris 120:
 *     const GOOGLE_WEB_APP_URL = "YOUR_GOOGLE_APPS_SCRIPT_WEB_APP_URL";
 * 15. Ganti tulisan "YOUR_GOOGLE_APPS_SCRIPT_WEB_APP_URL" dengan URL Aplikasi Web 
 *     yang baru saja Anda salin dari Google Apps Script. Simpan file "app.js".
 * 
 * Selesai! Aplikasi Sip-Perkim Anda sekarang resmi terhubung 100% online ke Google Sheets & Drive!
 */

/**
 * =================================================================================
 * ⚙️ KODE GOOGLE APPS SCRIPT (SALIN DAN TEMPEL KODE DI BAWAH INI)
 * =================================================================================
 */
function doPost(e) {
  try {
    var data = JSON.parse(e.postData.contents);
    
    // ⚙️ PERCABANGAN AKSI: PENGIRIMAN KODE OTP EMAIL NYATA TERINTEGRASI
    if (data.action === "send_otp") {
      var email = data.email;
      var otp = data.otp;
      
      // Template HTML profesional formal bertema Dinas Perkim
      var htmlBody = 
        "<div style='font-family: Arial, sans-serif; max-width: 500px; margin: 0 auto; border: 1px solid #e0e0e0; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 10px rgba(0,0,0,0.05);'>" +
          "<div style='background-color: #0033a0; padding: 20px; text-align: center; color: #ffffff;'>" +
            "<h2 style='margin: 0; font-size: 1.4rem; font-weight: bold;'>SIP-PERKIM KETAPANG</h2>" +
            "<p style='margin: 5px 0 0 0; font-size: 0.85rem; opacity: 0.85;'>Sistem Pelayanan Terpadu Perumahan Rakyat</p>" +
          "</div>" +
          "<div style='padding: 25px; color: #333333; line-height: 1.6;'>" +
            "<h3 style='margin-top: 0; color: #0033a0;'>Atur Ulang Kata Sandi Akun</h3>" +
            "<p>Halo,</p>" +
            "<p>Kami menerima permintaan untuk mengatur ulang kata sandi akun Sip-Perkim Anda. Gunakan kode verifikasi OTP di bawah ini untuk menyelesaikan proses verifikasi:</p>" +
            "<div style='background-color: #f5f5f5; border: 1px dashed #0033a0; border-radius: 6px; padding: 15px; text-align: center; margin: 20px 0;'>" +
              "<span style='font-size: 2.2rem; font-weight: bold; letter-spacing: 6px; color: #0033a0; font-family: Courier, monospace;'>" + otp + "</span>" +
            "</div>" +
            "<p style='font-size: 0.82rem; color: #666666;'>* Kode verifikasi OTP ini berlaku selama 10 menit. Jangan membagikan kode ini kepada siapa pun demi keamanan akun Anda.</p>" +
            "<p style='margin-bottom: 0;'>Hormat kami,<br><strong>Tim Pokja PKP Kabupaten Ketapang</strong></p>" +
          "</div>" +
          "<div style='background-color: #f9f9f9; padding: 15px; text-align: center; font-size: 0.75rem; color: #888888; border-top: 1px solid #eeeeee;'>" +
            "Email ini dikirim otomatis secara online oleh Portal Sip-Perkim Dinas DPKP Ketapang." +
          "</div>" +
        "</div>";
      
      MailApp.sendEmail({
        to: email,
        subject: "[SIP-PERKIM KETAPANG] Kode Verifikasi OTP Atur Ulang Kata Sandi",
        htmlBody: htmlBody
      });
      
      return ContentService.createTextOutput(JSON.stringify({ status: "success", message: "OTP sent to " + email }))
        .setMimeType(ContentService.MimeType.JSON);
    }
    
    // ⚙️ PERCABANGAN AKSI: SINKRONISASI DATA AKUN PENGGUNA TERUPDATE (GOOGLE SHEET TERSENDIRI)
    if (data.action === "sync_user") {
      var folderId = "1U5YJqwzHflp3RiQ-ahuIIUGhsJDSSQGP";
      var folder = DriveApp.getFolderById(folderId);
      
      // Cari apakah spreadsheet "Database Akun Pengembang Sip-Perkim" sudah ada di folder tersebut
      var files = folder.getFilesByName("Database Akun Pengembang Sip-Perkim");
      var userSpreadsheet;
      var userSheet;
      
      if (files.hasNext()) {
        // Jika file sudah ada, buka file tersebut
        var file = files.next();
        userSpreadsheet = SpreadsheetApp.open(file);
        userSheet = userSpreadsheet.getActiveSheet();
      } else {
        // Jika belum ada, buat spreadsheet baru secara dinamis di dalam folder Anda
        var newSpreadsheet = SpreadsheetApp.create("Database Akun Pengembang Sip-Perkim");
        var newFile = DriveApp.getFileById(newSpreadsheet.getId());
        folder.addFile(newFile);
        DriveApp.getRootFolder().removeFile(newFile); // Bersihkan dari root Drive
        
        userSpreadsheet = newSpreadsheet;
        userSheet = userSpreadsheet.getActiveSheet();
        
        // Buat header kolom untuk database akun
        userSheet.appendRow([
          "Email / Username",
          "Nama Lengkap",
          "Nama Perusahaan / Pengembang",
          "Kata Sandi (Password)",
          "Jumlah Log Masuk",
          "Waktu Terakhir Masuk"
        ]);
      }
      
      var userValues = userSheet.getDataRange().getValues();
      var userRowIndex = -1;
      
      // Cari apakah email user sudah ada di dalam sheet
      for (var j = 1; j < userValues.length; j++) {
        if (userValues[j][0] && userValues[j][0].toLowerCase() === data.email.toLowerCase()) {
          userRowIndex = j + 1; // 1-indexed row number
          break;
        }
      }
      
      if (userRowIndex !== -1) {
        // Jika sudah terdaftar, lakukan update/pembaruan data terupdate
        userSheet.getRange(userRowIndex, 2).setValue(data.name);
        userSheet.getRange(userRowIndex, 3).setValue(data.company || "");
        userSheet.getRange(userRowIndex, 4).setValue(data.password);
        userSheet.getRange(userRowIndex, 5).setValue(data.loginCount || 0);
        userSheet.getRange(userRowIndex, 6).setValue(data.lastLogin || "");
        
        return ContentService.createTextOutput(JSON.stringify({ status: "success", mode: "update_user", email: data.email }))
          .setMimeType(ContentService.MimeType.JSON);
      } else {
        // Jika belum terdaftar, buat baris akun baru
        userSheet.appendRow([
          data.email.toLowerCase(),
          data.name,
          data.company || "",
          data.password,
          data.loginCount || 0,
          data.lastLogin || ""
        ]);
        
        return ContentService.createTextOutput(JSON.stringify({ status: "success", mode: "create_user", email: data.email }))
          .setMimeType(ContentService.MimeType.JSON);
      }
    }

    var folderId = "1U5YJqwzHflp3RiQ-ahuIIUGhsJDSSQGP";
    var folder = DriveApp.getFolderById(folderId);
    
    // Cari apakah spreadsheet "Database Permohonan Sip-Perkim" sudah ada di folder tersebut
    var files = folder.getFilesByName("Database Permohonan Sip-Perkim");
    var spreadsheet;
    var sheet;
    
    if (files.hasNext()) {
      // Jika file sudah ada, buka file tersebut
      var file = files.next();
      spreadsheet = SpreadsheetApp.open(file);
      sheet = spreadsheet.getActiveSheet();
    } else {
      // Jika belum ada, buat spreadsheet baru secara dinamis di dalam folder Anda
      var newSpreadsheet = SpreadsheetApp.create("Database Permohonan Sip-Perkim");
      var newFile = DriveApp.getFileById(newSpreadsheet.getId());
      folder.addFile(newFile);
      DriveApp.getRootFolder().removeFile(newFile); // Bersihkan dari root Drive
      
      spreadsheet = newSpreadsheet;
      sheet = spreadsheet.getActiveSheet();
      
      // Buat header kolom untuk database permohonan
      sheet.appendRow([
        "ID Permohonan",
        "Tanggal Masuk",
        "Jenis Layanan",
        "Nama Pemohon",
        "Nomor KTP",
        "Nomor Telepon",
        "Nama Perusahaan",
        "Nama Proyek",
        "Nomor Sertifikat",
        "Luas Tanah (m²)",
        "Kecamatan",
        "Kelurahan",
        "Status",
        "Catatan Admin",
        "Tautan Berkas"
      ]);
    }
    
    // Cari apakah ID Permohonan sudah ada di sheet untuk diupdate (Mode Admin Review)
    var dataRange = sheet.getDataRange();
    var values = dataRange.getValues();
    var targetRowIndex = -1;
    
    for (var i = 1; i < values.length; i++) {
      if (values[i][0] === data.id) {
        targetRowIndex = i + 1; // 1-indexed row number
        break;
      }
    }
    
    if (targetRowIndex !== -1) {
      // MODE UPDATE (Perubahan status atau catatan admin dari panel petugas)
      // Kolom M (Index 13): Status
      // Kolom N (Index 14): Catatan Admin
      sheet.getRange(targetRowIndex, 13).setValue(data.status);
      sheet.getRange(targetRowIndex, 14).setValue(data.adminNote || "");
      
      return ContentService.createTextOutput(JSON.stringify({ status: "success", mode: "update", id: data.id }))
        .setMimeType(ContentService.MimeType.JSON);
    }
    
    // MODE CREATE (Pendaftaran Permohonan Baru)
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
          
          // Atur izin berkas agar dapat dilihat oleh admin dinas yang memegang tautan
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
      "'" + data.ktpNumber, // Kutip tanda petik satu agar angka KTP tidak dibulatkan otomatis oleh Sheets
      "'" + data.phone,
      data.company,
      data.projectName,
      data.certNumber || "-",
      data.landArea || "-",
      data.subdistrict,
      data.village,
      data.status || "Diajukan",
      data.adminNote || "",
      JSON.stringify(fileUrls) // Tautan berkas disimpan dalam format JSON untuk pembacaan sistem
    ]);
    
    return ContentService.createTextOutput(JSON.stringify({ status: "success", mode: "create", id: data.id }))
      .setMimeType(ContentService.MimeType.JSON);
      
  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({ status: "error", message: error.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
