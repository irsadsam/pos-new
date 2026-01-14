-- ====================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- Sistem POS Klinik Multi-Cabang
-- ====================================================

-- Enable RLS untuk semua tabel
ALTER TABLE cabang ENABLE ROW LEVEL SECURITY;
ALTER TABLE pengguna ENABLE ROW LEVEL SECURITY;
ALTER TABLE peran ENABLE ROW LEVEL SECURITY;
ALTER TABLE dokter ENABLE ROW LEVEL SECURITY;
ALTER TABLE perawat ENABLE ROW LEVEL SECURITY;
ALTER TABLE pasien ENABLE ROW LEVEL SECURITY;
ALTER TABLE layanan ENABLE ROW LEVEL SECURITY;
ALTER TABLE obat ENABLE ROW LEVEL SECURITY;
ALTER TABLE stok_obat ENABLE ROW LEVEL SECURITY;
ALTER TABLE transaksi ENABLE ROW LEVEL SECURITY;
ALTER TABLE transaksi_layanan ENABLE ROW LEVEL SECURITY;
ALTER TABLE transaksi_obat ENABLE ROW LEVEL SECURITY;
ALTER TABLE fee_dokter ENABLE ROW LEVEL SECURITY;
ALTER TABLE jasa_perawat ENABLE ROW LEVEL SECURITY;
ALTER TABLE purchase_order ENABLE ROW LEVEL SECURITY;
ALTER TABLE purchase_order_detail ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_log ENABLE ROW LEVEL SECURITY;

-- ====================================================
-- HELPER FUNCTION: Cek apakah user adalah super admin
-- ====================================================
CREATE OR REPLACE FUNCTION is_super_admin()
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1
        FROM pengguna p
        JOIN peran r ON p.peran_id = r.id
        WHERE p.id = auth.uid()
        AND r.nama_peran = 'super_admin'
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ====================================================
-- HELPER FUNCTION: Get cabang_id dari current user
-- ====================================================
CREATE OR REPLACE FUNCTION get_user_cabang_id()
RETURNS UUID AS $$
DECLARE
    v_cabang_id UUID;
BEGIN
    SELECT cabang_id INTO v_cabang_id
    FROM pengguna
    WHERE id = auth.uid();
    
    RETURN v_cabang_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ====================================================
-- HELPER FUNCTION: Get peran dari current user
-- ====================================================
CREATE OR REPLACE FUNCTION get_user_peran()
RETURNS VARCHAR(50) AS $$
DECLARE
    v_peran VARCHAR(50);
BEGIN
    SELECT r.nama_peran INTO v_peran
    FROM pengguna p
    JOIN peran r ON p.peran_id = r.id
    WHERE p.id = auth.uid();
    
    RETURN v_peran;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ====================================================
-- TABEL PERAN
-- ====================================================
-- Semua user bisa baca peran (untuk dropdown)
CREATE POLICY "Semua user bisa baca peran"
    ON peran FOR SELECT
    USING (true);

-- ====================================================
-- TABEL CABANG
-- ====================================================
-- Super Admin: Full access
CREATE POLICY "Super Admin full access cabang"
    ON cabang FOR ALL
    USING (is_super_admin())
    WITH CHECK (is_super_admin());

-- Owner, Kasir, Gudang: Hanya baca cabang sendiri
CREATE POLICY "User baca cabang sendiri"
    ON cabang FOR SELECT
    USING (
        is_super_admin() OR
        id = get_user_cabang_id()
    );

-- ====================================================
-- TABEL PENGGUNA
-- ====================================================
-- Super Admin: Baca semua pengguna
CREATE POLICY "Super Admin baca semua pengguna"
    ON pengguna FOR SELECT
    USING (is_super_admin());

-- Owner: Baca pengguna cabang sendiri
CREATE POLICY "Owner baca pengguna cabang sendiri"
    ON pengguna FOR SELECT
    USING (
        get_user_peran() = 'owner' AND
        cabang_id = get_user_cabang_id()
    );

-- Semua user: Baca data sendiri
CREATE POLICY "User baca data sendiri"
    ON pengguna FOR SELECT
    USING (id = auth.uid());

-- Super Admin: Insert/Update/Delete semua
CREATE POLICY "Super Admin kelola semua pengguna"
    ON pengguna FOR ALL
    USING (is_super_admin())
    WITH CHECK (is_super_admin());

-- Owner: Insert/Update/Delete pengguna cabang sendiri (kecuali super admin)
CREATE POLICY "Owner kelola pengguna cabang sendiri"
    ON pengguna FOR ALL
    USING (
        get_user_peran() = 'owner' AND
        (cabang_id = get_user_cabang_id() OR cabang_id IS NULL)
    )
    WITH CHECK (
        get_user_peran() = 'owner' AND
        (cabang_id = get_user_cabang_id() OR cabang_id IS NULL) AND
        -- Pastikan tidak membuat super admin
        NOT EXISTS (
            SELECT 1 FROM peran WHERE id = peran_id AND nama_peran = 'super_admin'
        )
    );

-- ====================================================
-- TABEL DOKTER
-- ====================================================
-- Super Admin: Baca semua
CREATE POLICY "Super Admin baca semua dokter"
    ON dokter FOR SELECT
    USING (is_super_admin());

-- Owner: Full access cabang sendiri
CREATE POLICY "Owner full access dokter cabang sendiri"
    ON dokter FOR ALL
    USING (
        get_user_peran() = 'owner' AND
        cabang_id = get_user_cabang_id()
    )
    WITH CHECK (
        get_user_peran() = 'owner' AND
        cabang_id = get_user_cabang_id()
    );

-- Kasir: Hanya baca dokter aktif cabang sendiri
CREATE POLICY "Kasir baca dokter aktif"
    ON dokter FOR SELECT
    USING (
        get_user_peran() = 'kasir' AND
        cabang_id = get_user_cabang_id() AND
        status_aktif = true
    );

-- ====================================================
-- TABEL PERAWAT
-- ====================================================
-- Super Admin: Baca semua
CREATE POLICY "Super Admin baca semua perawat"
    ON perawat FOR SELECT
    USING (is_super_admin());

-- Owner: Full access cabang sendiri
CREATE POLICY "Owner full access perawat cabang sendiri"
    ON perawat FOR ALL
    USING (
        get_user_peran() = 'owner' AND
        cabang_id = get_user_cabang_id()
    )
    WITH CHECK (
        get_user_peran() = 'owner' AND
        cabang_id = get_user_cabang_id()
    );

-- Kasir: Hanya baca perawat aktif cabang sendiri
CREATE POLICY "Kasir baca perawat aktif"
    ON perawat FOR SELECT
    USING (
        get_user_peran() = 'kasir' AND
        cabang_id = get_user_cabang_id() AND
        status_aktif = true
    );

-- ====================================================
-- TABEL PASIEN
-- ====================================================
-- Super Admin: Baca semua
CREATE POLICY "Super Admin baca semua pasien"
    ON pasien FOR SELECT
    USING (is_super_admin());

-- Owner & Kasir: Full access cabang sendiri
CREATE POLICY "Owner dan Kasir full access pasien cabang sendiri"
    ON pasien FOR ALL
    USING (
        (get_user_peran() = 'owner' OR get_user_peran() = 'kasir') AND
        cabang_id = get_user_cabang_id()
    )
    WITH CHECK (
        (get_user_peran() = 'owner' OR get_user_peran() = 'kasir') AND
        cabang_id = get_user_cabang_id()
    );

-- ====================================================
-- TABEL LAYANAN
-- ====================================================
-- Super Admin: Baca semua
CREATE POLICY "Super Admin baca semua layanan"
    ON layanan FOR SELECT
    USING (is_super_admin());

-- Owner: Full access cabang sendiri
CREATE POLICY "Owner full access layanan cabang sendiri"
    ON layanan FOR ALL
    USING (
        get_user_peran() = 'owner' AND
        cabang_id = get_user_cabang_id()
    )
    WITH CHECK (
        get_user_peran() = 'owner' AND
        cabang_id = get_user_cabang_id()
    );

-- Kasir: Hanya baca layanan aktif cabang sendiri (TIDAK BISA EDIT HARGA)
CREATE POLICY "Kasir baca layanan aktif"
    ON layanan FOR SELECT
    USING (
        get_user_peran() = 'kasir' AND
        cabang_id = get_user_cabang_id() AND
        status_aktif = true
    );

-- ====================================================
-- TABEL OBAT
-- ====================================================
-- Super Admin: Baca semua
CREATE POLICY "Super Admin baca semua obat"
    ON obat FOR SELECT
    USING (is_super_admin());

-- Owner: Full access cabang sendiri
CREATE POLICY "Owner full access obat cabang sendiri"
    ON obat FOR ALL
    USING (
        get_user_peran() = 'owner' AND
        cabang_id = get_user_cabang_id()
    )
    WITH CHECK (
        get_user_peran() = 'owner' AND
        cabang_id = get_user_cabang_id()
    );

-- Kasir: Hanya baca obat aktif cabang sendiri (TIDAK BISA EDIT HARGA)
CREATE POLICY "Kasir baca obat aktif"
    ON obat FOR SELECT
    USING (
        get_user_peran() = 'kasir' AND
        cabang_id = get_user_cabang_id() AND
        status_aktif = true
    );

-- Gudang: Baca semua obat cabang sendiri
CREATE POLICY "Gudang baca obat cabang sendiri"
    ON obat FOR SELECT
    USING (
        get_user_peran() = 'gudang' AND
        cabang_id = get_user_cabang_id()
    );

-- ====================================================
-- TABEL STOK OBAT
-- ====================================================
-- Super Admin: Baca semua
CREATE POLICY "Super Admin baca semua stok"
    ON stok_obat FOR SELECT
    USING (is_super_admin());

-- Owner: Baca stok cabang sendiri
CREATE POLICY "Owner baca stok cabang sendiri"
    ON stok_obat FOR SELECT
    USING (
        get_user_peran() = 'owner' AND
        cabang_id = get_user_cabang_id()
    );

-- Gudang: Full access stok cabang sendiri
CREATE POLICY "Gudang full access stok cabang sendiri"
    ON stok_obat FOR ALL
    USING (
        get_user_peran() = 'gudang' AND
        cabang_id = get_user_cabang_id()
    )
    WITH CHECK (
        get_user_peran() = 'gudang' AND
        cabang_id = get_user_cabang_id()
    );

-- Kasir: Hanya baca stok cabang sendiri (untuk cek ketersediaan)
CREATE POLICY "Kasir baca stok cabang sendiri"
    ON stok_obat FOR SELECT
    USING (
        get_user_peran() = 'kasir' AND
        cabang_id = get_user_cabang_id()
    );

-- ====================================================
-- TABEL TRANSAKSI (IMMUTABLE - TIDAK BISA EDIT/DELETE)
-- ====================================================
-- Super Admin: Baca semua transaksi
CREATE POLICY "Super Admin baca semua transaksi"
    ON transaksi FOR SELECT
    USING (is_super_admin());

-- Owner: Baca transaksi cabang sendiri
CREATE POLICY "Owner baca transaksi cabang sendiri"
    ON transaksi FOR SELECT
    USING (
        get_user_peran() = 'owner' AND
        cabang_id = get_user_cabang_id()
    );

-- Kasir: Baca & Insert transaksi cabang sendiri (TIDAK BISA UPDATE/DELETE)
CREATE POLICY "Kasir insert transaksi cabang sendiri"
    ON transaksi FOR INSERT
    WITH CHECK (
        get_user_peran() = 'kasir' AND
        cabang_id = get_user_cabang_id() AND
        kasir_id = auth.uid()
    );

CREATE POLICY "Kasir baca transaksi cabang sendiri"
    ON transaksi FOR SELECT
    USING (
        get_user_peran() = 'kasir' AND
        cabang_id = get_user_cabang_id()
    );

-- PENTING: Transaksi TIDAK BISA di-UPDATE atau DELETE oleh siapa pun
-- (Kecuali untuk status pembatalan, yang dilakukan via transaksi baru)

-- ====================================================
-- TABEL TRANSAKSI LAYANAN
-- ====================================================
-- Super Admin: Baca semua
CREATE POLICY "Super Admin baca semua transaksi layanan"
    ON transaksi_layanan FOR SELECT
    USING (is_super_admin());

-- Owner: Baca transaksi layanan cabang sendiri
CREATE POLICY "Owner baca transaksi layanan cabang sendiri"
    ON transaksi_layanan FOR SELECT
    USING (
        get_user_peran() = 'owner' AND
        EXISTS (
            SELECT 1 FROM transaksi t
            WHERE t.id = transaksi_layanan.transaksi_id
            AND t.cabang_id = get_user_cabang_id()
        )
    );

-- Kasir: Insert transaksi layanan (TIDAK BISA UPDATE/DELETE)
CREATE POLICY "Kasir insert transaksi layanan"
    ON transaksi_layanan FOR INSERT
    WITH CHECK (
        get_user_peran() = 'kasir' AND
        EXISTS (
            SELECT 1 FROM transaksi t
            WHERE t.id = transaksi_layanan.transaksi_id
            AND t.cabang_id = get_user_cabang_id()
            AND t.kasir_id = auth.uid()
        )
    );

CREATE POLICY "Kasir baca transaksi layanan cabang sendiri"
    ON transaksi_layanan FOR SELECT
    USING (
        get_user_peran() = 'kasir' AND
        EXISTS (
            SELECT 1 FROM transaksi t
            WHERE t.id = transaksi_layanan.transaksi_id
            AND t.cabang_id = get_user_cabang_id()
        )
    );

-- ====================================================
-- TABEL TRANSAKSI OBAT
-- ====================================================
-- Super Admin: Baca semua
CREATE POLICY "Super Admin baca semua transaksi obat"
    ON transaksi_obat FOR SELECT
    USING (is_super_admin());

-- Owner: Baca transaksi obat cabang sendiri
CREATE POLICY "Owner baca transaksi obat cabang sendiri"
    ON transaksi_obat FOR SELECT
    USING (
        get_user_peran() = 'owner' AND
        EXISTS (
            SELECT 1 FROM transaksi t
            WHERE t.id = transaksi_obat.transaksi_id
            AND t.cabang_id = get_user_cabang_id()
        )
    );

-- Kasir: Insert transaksi obat (TIDAK BISA UPDATE/DELETE)
CREATE POLICY "Kasir insert transaksi obat"
    ON transaksi_obat FOR INSERT
    WITH CHECK (
        get_user_peran() = 'kasir' AND
        EXISTS (
            SELECT 1 FROM transaksi t
            WHERE t.id = transaksi_obat.transaksi_id
            AND t.cabang_id = get_user_cabang_id()
            AND t.kasir_id = auth.uid()
        )
    );

CREATE POLICY "Kasir baca transaksi obat cabang sendiri"
    ON transaksi_obat FOR SELECT
    USING (
        get_user_peran() = 'kasir' AND
        EXISTS (
            SELECT 1 FROM transaksi t
            WHERE t.id = transaksi_obat.transaksi_id
            AND t.cabang_id = get_user_cabang_id()
        )
    );

-- ====================================================
-- TABEL FEE DOKTER
-- ====================================================
-- Super Admin: Baca semua
CREATE POLICY "Super Admin baca semua fee dokter"
    ON fee_dokter FOR SELECT
    USING (is_super_admin());

-- Owner: Baca fee dokter cabang sendiri
CREATE POLICY "Owner baca fee dokter cabang sendiri"
    ON fee_dokter FOR SELECT
    USING (
        get_user_peran() = 'owner' AND
        cabang_id = get_user_cabang_id()
    );

-- ====================================================
-- TABEL JASA PERAWAT
-- ====================================================
-- Super Admin: Baca semua
CREATE POLICY "Super Admin baca semua jasa perawat"
    ON jasa_perawat FOR SELECT
    USING (is_super_admin());

-- Owner: Baca jasa perawat cabang sendiri
CREATE POLICY "Owner baca jasa perawat cabang sendiri"
    ON jasa_perawat FOR SELECT
    USING (
        get_user_peran() = 'owner' AND
        cabang_id = get_user_cabang_id()
    );

-- ====================================================
-- TABEL PURCHASE ORDER
-- ====================================================
-- Super Admin: Baca semua
CREATE POLICY "Super Admin baca semua PO"
    ON purchase_order FOR SELECT
    USING (is_super_admin());

-- Owner: Baca PO cabang sendiri
CREATE POLICY "Owner baca PO cabang sendiri"
    ON purchase_order FOR SELECT
    USING (
        get_user_peran() = 'owner' AND
        cabang_id = get_user_cabang_id()
    );

-- Gudang: Full access PO cabang sendiri
CREATE POLICY "Gudang full access PO cabang sendiri"
    ON purchase_order FOR ALL
    USING (
        get_user_peran() = 'gudang' AND
        cabang_id = get_user_cabang_id()
    )
    WITH CHECK (
        get_user_peran() = 'gudang' AND
        cabang_id = get_user_cabang_id()
    );

-- ====================================================
-- TABEL PURCHASE ORDER DETAIL
-- ====================================================
-- Super Admin: Baca semua
CREATE POLICY "Super Admin baca semua PO detail"
    ON purchase_order_detail FOR SELECT
    USING (is_super_admin());

-- Owner: Baca PO detail cabang sendiri
CREATE POLICY "Owner baca PO detail cabang sendiri"
    ON purchase_order_detail FOR SELECT
    USING (
        get_user_peran() = 'owner' AND
        EXISTS (
            SELECT 1 FROM purchase_order po
            WHERE po.id = purchase_order_detail.po_id
            AND po.cabang_id = get_user_cabang_id()
        )
    );

-- Gudang: Full access PO detail cabang sendiri
CREATE POLICY "Gudang full access PO detail cabang sendiri"
    ON purchase_order_detail FOR ALL
    USING (
        get_user_peran() = 'gudang' AND
        EXISTS (
            SELECT 1 FROM purchase_order po
            WHERE po.id = purchase_order_detail.po_id
            AND po.cabang_id = get_user_cabang_id()
        )
    )
    WITH CHECK (
        get_user_peran() = 'gudang' AND
        EXISTS (
            SELECT 1 FROM purchase_order po
            WHERE po.id = purchase_order_detail.po_id
            AND po.cabang_id = get_user_cabang_id()
        )
    );

-- ====================================================
-- TABEL AUDIT LOG
-- ====================================================
-- Super Admin: Baca semua audit log
CREATE POLICY "Super Admin baca semua audit log"
    ON audit_log FOR SELECT
    USING (is_super_admin());

-- Owner: Baca audit log cabang sendiri
CREATE POLICY "Owner baca audit log cabang sendiri"
    ON audit_log FOR SELECT
    USING (
        get_user_peran() = 'owner' AND
        cabang_id = get_user_cabang_id()
    );

-- Semua user: Baca audit log aksi sendiri
CREATE POLICY "User baca audit log sendiri"
    ON audit_log FOR SELECT
    USING (pengguna_id = auth.uid());

-- Policy untuk INSERT audit log (hanya via trigger dengan SECURITY DEFINER)
-- Fungsi log_audit() menggunakan SECURITY DEFINER sehingga bisa bypass RLS
-- Tidak perlu policy INSERT karena fungsi sudah menggunakan SECURITY DEFINER
