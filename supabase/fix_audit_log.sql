-- ====================================================
-- FIX: Audit Log RLS Policy
-- ====================================================
-- Script ini memperbaiki masalah RLS pada tabel audit_log
-- yang menyebabkan error saat membuat/update/delete data

-- 1. Update fungsi log_audit() untuk menggunakan auth.uid() dan SECURITY DEFINER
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

-- Catatan:
-- SECURITY DEFINER memungkinkan fungsi berjalan dengan privilege dari owner fungsi
-- (biasanya postgres atau service_role), sehingga bisa bypass RLS untuk insert audit log
-- Ini aman karena fungsi hanya melakukan insert audit log, tidak melakukan operasi berbahaya
