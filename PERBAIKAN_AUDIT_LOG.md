# ✅ Perbaikan: Error RLS pada Audit Log

## 🐛 Masalah

Saat membuat/update/delete obat (atau tabel lain yang memiliki trigger audit), muncul error:
```
new row violates row-level security policy for table "audit_log"
```

## 🔍 Penyebab

1. Fungsi `log_audit()` tidak menggunakan `SECURITY DEFINER`, sehingga trigger berjalan dengan security context dari user yang melakukan operasi
2. Tidak ada RLS policy untuk INSERT pada tabel `audit_log`
3. Fungsi menggunakan `current_setting('app.current_user_id', true)` yang tidak pernah di-set di aplikasi

## ✅ Solusi

Fungsi `log_audit()` sudah diperbaiki dengan:
1. Menggunakan `auth.uid()` langsung (lebih sederhana dan aman)
2. Menambahkan `SECURITY DEFINER` sehingga bisa bypass RLS untuk insert audit log
3. Menambahkan pengecekan NULL untuk user_id

## 🚀 Cara Memperbaiki

### Opsi 1: Jalankan Script Fix (Recommended)

1. Buka Supabase Dashboard → SQL Editor
2. Copy dan paste isi file `supabase/fix_audit_log.sql`
3. Klik "Run" untuk menjalankan script

### Opsi 2: Update Manual

Jalankan SQL berikut di Supabase SQL Editor:

```sql
-- Update fungsi log_audit()
CREATE OR REPLACE FUNCTION log_audit()
RETURNS TRIGGER AS $$
DECLARE
    v_pengguna_id UUID;
    v_cabang_id UUID;
BEGIN
    -- Ambil user_id dari auth.uid() (current authenticated user)
    v_pengguna_id := auth.uid();
    
    -- Jika tidak ada user (misalnya dari sistem/trigger), skip audit
    IF v_pengguna_id IS NULL THEN
        RETURN COALESCE(NEW, OLD);
    END IF;
    
    -- Ambil cabang_id dari pengguna
    SELECT cabang_id INTO v_cabang_id
    FROM pengguna
    WHERE id = v_pengguna_id;
    
    -- Insert audit log
    INSERT INTO audit_log (
        cabang_id,
        pengguna_id,
        aksi,
        tabel_target,
        record_id,
        data_lama,
        data_baru
    ) VALUES (
        v_cabang_id,
        v_pengguna_id,
        TG_OP, -- 'INSERT', 'UPDATE', 'DELETE'
        TG_TABLE_NAME,
        COALESCE(NEW.id, OLD.id),
        CASE WHEN TG_OP = 'DELETE' THEN row_to_json(OLD) ELSE NULL END,
        CASE WHEN TG_OP = 'UPDATE' OR TG_OP = 'INSERT' THEN row_to_json(NEW) ELSE NULL END
    );
    
    RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

## 🔒 Keamanan

`SECURITY DEFINER` memungkinkan fungsi berjalan dengan privilege dari owner fungsi (biasanya postgres atau service_role), sehingga bisa bypass RLS untuk insert audit log. Ini **aman** karena:

1. Fungsi hanya melakukan insert audit log, tidak melakukan operasi berbahaya
2. Fungsi tetap menggunakan `auth.uid()` untuk mendapatkan user yang melakukan operasi
3. Fungsi tidak mengubah data lain, hanya mencatat perubahan

## ✅ Verifikasi

Setelah menjalankan fix:

1. Coba buat obat baru di dashboard Owner
2. Jika berhasil, berarti fix sudah bekerja
3. Cek tabel `audit_log` untuk memastikan log ter-record:
   ```sql
   SELECT * FROM audit_log 
   ORDER BY created_at DESC 
   LIMIT 10;
   ```

## 📝 File yang Diperbaiki

- ✅ `supabase/schema.sql` - Fungsi `log_audit()` sudah diperbaiki
- ✅ `supabase/rls_policies.sql` - Komentar sudah diperbarui
- ✅ `supabase/fix_audit_log.sql` - Script fix terpisah untuk perbaikan cepat

## 🎯 Status

✅ **FIX SUDAH SIAP!**

Jalankan script fix di Supabase SQL Editor, lalu test membuat obat baru.

---

**Catatan**: Jika masih ada error setelah menjalankan fix, pastikan:
1. Script sudah dijalankan dengan benar
2. Tidak ada error saat menjalankan script
3. User yang login memiliki `cabang_id` yang valid
