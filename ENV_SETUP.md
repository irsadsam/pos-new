# Setup Environment Variables (.env.local)

## Kenapa File .env.local Ada Tanda Silang?

✅ **Tanda silang itu NORMAL dan BENAR!**

File `.env.local` ditandai dengan tanda silang karena:
- File ini **di-ignore oleh Git** (ada di `.gitignore`)
- File ini berisi **informasi sensitif** (API keys, credentials)
- **TIDAK BOLEH** di-commit ke repository untuk keamanan

Ini adalah **best practice** yang benar! ✅

---

## Cara Setup .env.local

### Langkah 1: Buat File .env.local

1. Copy file `.env.example` menjadi `.env.local`
   - Di VS Code: Klik kanan `.env.example` → Copy → Paste → Rename menjadi `.env.local`
   - Atau buat file baru dengan nama `.env.local`

### Langkah 2: Dapatkan Credentials dari Supabase

1. Buka **Supabase Dashboard** → Project Anda
2. Buka menu **Settings** (ikon gear di sidebar kiri)
3. Klik **API**
4. Copy 2 nilai berikut:
   - **Project URL** → untuk `NEXT_PUBLIC_SUPABASE_URL`
   - **anon public** key → untuk `NEXT_PUBLIC_SUPABASE_ANON_KEY`

### Langkah 3: Isi File .env.local

Buka file `.env.local` dan isi dengan format berikut:

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**PENTING:** Tambahkan `SUPABASE_SERVICE_ROLE_KEY` untuk fitur create user otomatis!
- Dapatkan dari: Supabase Dashboard → Settings → API → **service_role** key (secret)
- **JANGAN** expose key ini di client-side!

**Contoh:**
```env
NEXT_PUBLIC_SUPABASE_URL=https://abcdefghijklmnop.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFiY2RlZmdoaWprbG1ub3AiLCJyb2xlIjoiYW5vbiIsImlhdCI6MTYxNjIzOTAyMiwiZXhwIjoxOTMxODE1MDIyfQ.xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

### Langkah 4: Restart Development Server

Setelah membuat/update `.env.local`:

1. **Stop** development server (Ctrl+C di terminal)
2. **Start** lagi:
   ```bash
   npm run dev
   ```

**PENTING:** Environment variables hanya di-load saat server start, jadi harus restart!

---

## Verifikasi Setup

Setelah setup, cek apakah aplikasi bisa connect ke Supabase:

1. Buka aplikasi di `http://localhost:3000`
2. Buka **Console** browser (F12)
3. Cek apakah ada error terkait Supabase
4. Coba login

---

## Troubleshooting

### Error: "Missing Supabase URL or Key"
- Pastikan file `.env.local` sudah dibuat
- Pastikan nama variable benar: `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- Pastikan sudah restart development server

### Error: "Invalid API key"
- Pastikan key yang di-copy adalah **anon public** key (bukan service_role key!)
- Pastikan tidak ada spasi atau karakter aneh di key
- Pastikan URL dan key dari project yang benar

### File .env.local Tidak Terdeteksi
- Pastikan file ada di **root folder** project (sama level dengan `package.json`)
- Pastikan nama file benar: `.env.local` (dengan titik di depan)
- Restart development server

---

## Keamanan

⚠️ **PENTING:**
- ❌ **JANGAN** commit file `.env.local` ke Git
- ❌ **JANGAN** share file `.env.local` ke orang lain
- ❌ **JANGAN** hardcode credentials di code
- ✅ File `.env.local` sudah di-ignore oleh Git (ada di `.gitignore`)
- ✅ Gunakan `.env.example` sebagai template (tanpa nilai sensitif)

---

## File yang Terkait

- `.env.example` - Template untuk environment variables (boleh di-commit)
- `.env.local` - File aktual dengan credentials (TIDAK boleh di-commit)
- `.gitignore` - File yang mengatur file apa saja yang di-ignore oleh Git

---

**Setelah setup `.env.local`, aplikasi akan bisa connect ke Supabase!** 🎉
