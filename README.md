# Ritma dengan Supabase

Developer masuk dengan email dan bisa mengunggah lagu serta lirik (.lrc). Pendengar masuk dengan Google dan hanya bisa mencari dan mendengarkan.

## Langkah pemasangan
1. Buat proyek di https://supabase.com (paket Free tidak butuh kartu).
2. Authentication > Users > Add user > Create new user: isi email dan kata sandi developer, centang auto-confirm. Salin **User UID** (uuid).
3. Buka `schema.sql`, ganti semua `GANTI_UID_DEVELOPER` dengan UID tadi, lalu jalankan di SQL Editor. Ini membuat tabel `songs`, bucket privat `songs`, dan aturan akses (RLS).
4. Login Google: buat OAuth Client ID (tipe Web) di Google Cloud Console, tambahkan redirect URI `https://<id-proyek>.supabase.co/auth/v1/callback`. Lalu di Supabase: Authentication > Sign In / Providers > Google, aktifkan dan isi Client ID serta Secret.
5. Authentication > URL Configuration: isi Site URL dan Redirect URLs dengan alamat tempat Ritma dipasang (dan `http://localhost:3000` untuk uji lokal).
6. Project Settings > API: salin Project URL dan anon/publishable key ke `config.js`, lalu isi `DEV_UID`. Jangan memakai `service_role` key di sini.
7. Pasang folder ini di hosting statis (Netlify, Cloudflare Pages, GitHub Pages, dan sejenisnya). Uji lokal dengan `npx serve .` (file:// tidak bisa memuat modul).

## Catatan
- Hak developer ditegakkan oleh RLS (berdasarkan UID), bukan oleh tampilan. Jangan membagikan kata sandi developer.
- Siapa pun yang tahu alamat API bisa mendaftar dengan email, tetapi akun baru hanya mendapat hak pendengar (baca saja).
- Bucket bersifat privat. Tautan audio dibuat saat lagu diputar dan kedaluwarsa setelah 6 jam. Pendengar tetap bisa menyimpan audio yang mereka dengar; tidak ada DRM.
- Paket Free punya batas (penyimpanan file, transfer, dan proyek dijeda jika tidak aktif seminggu). Cek https://supabase.com/pricing untuk angka terbaru.
- Unggah hanya musik milikmu atau yang lisensinya mengizinkan distribusi.
