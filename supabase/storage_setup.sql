-- ====================================================
-- SUPABASE STORAGE SETUP
-- Bucket untuk Logo Cabang
-- ====================================================

-- Buat bucket untuk logo cabang
INSERT INTO storage.buckets (id, name, public)
VALUES ('logo-cabang', 'logo-cabang', true)
ON CONFLICT (id) DO NOTHING;

-- ====================================================
-- STORAGE POLICY: Logo Cabang
-- ====================================================

-- Semua user bisa baca logo (public)
CREATE POLICY "Semua user bisa baca logo cabang"
ON storage.objects FOR SELECT
USING (bucket_id = 'logo-cabang');

-- Hanya Super Admin yang bisa upload logo
CREATE POLICY "Super Admin bisa upload logo cabang"
ON storage.objects FOR INSERT
WITH CHECK (
    bucket_id = 'logo-cabang' AND
    EXISTS (
        SELECT 1
        FROM pengguna p
        JOIN peran r ON p.peran_id = r.id
        WHERE p.id = auth.uid()
        AND r.nama_peran = 'super_admin'
    )
);

-- Hanya Super Admin yang bisa update logo
CREATE POLICY "Super Admin bisa update logo cabang"
ON storage.objects FOR UPDATE
USING (
    bucket_id = 'logo-cabang' AND
    EXISTS (
        SELECT 1
        FROM pengguna p
        JOIN peran r ON p.peran_id = r.id
        WHERE p.id = auth.uid()
        AND r.nama_peran = 'super_admin'
    )
);

-- Hanya Super Admin yang bisa delete logo
CREATE POLICY "Super Admin bisa delete logo cabang"
ON storage.objects FOR DELETE
USING (
    bucket_id = 'logo-cabang' AND
    EXISTS (
        SELECT 1
        FROM pengguna p
        JOIN peran r ON p.peran_id = r.id
        WHERE p.id = auth.uid()
        AND r.nama_peran = 'super_admin'
    )
);

-- ====================================================
-- FUNCTION: Generate URL logo cabang
-- ====================================================
CREATE OR REPLACE FUNCTION get_logo_cabang_url(p_cabang_id UUID)
RETURNS TEXT AS $$
DECLARE
    v_logo_url TEXT;
BEGIN
    SELECT logo_url INTO v_logo_url
    FROM cabang
    WHERE id = p_cabang_id;
    
    RETURN v_logo_url;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
