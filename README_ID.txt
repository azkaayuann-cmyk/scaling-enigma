AZKAA GALATAMA V3 - CARA MENJALANKAN

1. Ekstrak ZIP ini ke folder.
2. Buka folder AZKAA_GALATAMA_V3.
3. Klik address bar File Explorer, ketik cmd, lalu Enter.
4. Jalankan:
   npm install
   npm start
5. Buka browser: http://localhost:3000
   Jika port 3000 dipakai program lain:
   set PORT=3001
   npm start
   lalu buka http://localhost:3001

FITUR
- 20 baris peserta langsung tersedia di tabel.
- Isi nama/USN, Pay, dan Display Nama langsung di tabel.
- +1 SECRET menambah 1 poin; -1 untuk koreksi.
- Data disimpan ke data.json dan update realtime.
- Admin: /admin
- OBS overlay: /overlay

PENTING TENTANG POIN OTOMATIS FISH IT
Server sudah menyediakan endpoint penerima event:
POST /api/webhook/secret
Header: x-azkaa-token: TOKEN_RAHASIA
Body JSON: {"username":"NamaPeserta","count":1}

Tetapi endpoint ini BELUM terhubung ke Fish It. Poin otomatis baru berjalan jika ada webhook/API resmi atau sumber event yang sah dari game yang mengirim data Secret ke endpoint ini. Website tidak bisa mengetahui tangkapan pemain hanya karena semua pemain berada di server yang sama.

Untuk mengaktifkan penerima webhook:
- Atur environment variable AZKAA_WEBHOOK_TOKEN dengan token rahasia milikmu sebelum menjalankan server.
- Jangan bagikan token itu ke orang lain.
- Jangan memasang executor/cheat atau script tidak resmi di Fish It untuk mengambil data.
