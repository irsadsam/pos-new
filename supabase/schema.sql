-- ====================================================
-- SISTEM POS KLINIK MULTI-CABANG
-- Database Schema Lengkap
-- ====================================================

-- Extension yang diperlukan
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ====================================================
-- TABEL CABANG
-- ====================================================
CREATE TABLE cabang (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nama_cabang VARCHAR(255) NOT NULL,
    logo_url TEXT, -- URL dari Supabase Storage
    status_aktif BOOLEAN DEFAULT true,
    alamat TEXT,
    telepon VARCHAR(50),
    email VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ====================================================
-- TABEL PERAN (ROLE)
-- ====================================================
CREATE TABLE peran (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nama_peran VARCHAR(50) NOT NULL UNIQUE, -- 'super_admin', 'owner', 'kasir', 'gudang'
    deskripsi TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insert default roles
INSERT INTO peran (nama_peran, deskripsi) VALUES
    ('super_admin', 'Super Admin Pusat - Kelola semua cabang'),
    ('owner', 'Owner Cabang - Kelola cabang sendiri'),
    ('kasir', 'Kasir - Input transaksi'),
    ('gudang', 'Admin Gudang - Kelola stok dan PO');

-- ====================================================
-- TABEL PENGGUNA
-- ====================================================
CREATE TABLE pengguna (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email VARCHAR(255) NOT NULL,
    nama_lengkap VARCHAR(255) NOT NULL,
    peran_id UUID REFERENCES peran(id),
    cabang_id UUID REFERENCES cabang(id), -- NULL untuk super_admin
    status_aktif BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ====================================================
-- TABEL DOKTER
-- ====================================================
CREATE TABLE dokter (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    cabang_id UUID NOT NULL REFERENCES cabang(id) ON DELETE CASCADE,
    nama_dokter VARCHAR(255) NOT NULL,
    spesialisasi VARCHAR(255),
    no_sip VARCHAR(100), -- Surat Izin Praktik
    fee_persentase DECIMAL(5,2) DEFAULT 0.00, -- Fee dalam persentase (0-100)
    status_aktif BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ====================================================
-- TABEL PERAWAT
-- ====================================================
CREATE TABLE perawat (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    cabang_id UUID NOT NULL REFERENCES cabang(id) ON DELETE CASCADE,
    nama_perawat VARCHAR(255) NOT NULL,
    no_sip VARCHAR(100), -- Surat Izin Perawat
    jasa_nominal DECIMAL(12,2) DEFAULT 0.00, -- Jasa dalam nominal Rupiah
    status_aktif BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ====================================================
-- TABEL PASIEN
-- ====================================================
CREATE TABLE pasien (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    cabang_id UUID NOT NULL REFERENCES cabang(id) ON DELETE CASCADE,
    nomor_rekam_medis VARCHAR(100) UNIQUE,
    nama_pasien VARCHAR(255) NOT NULL,
    tanggal_lahir DATE,
    jenis_kelamin VARCHAR(20), -- 'Laki-laki', 'Perempuan'
    alamat TEXT,
    telepon VARCHAR(50),
    email VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ====================================================
-- TABEL LAYANAN / TINDAKAN
-- ====================================================
CREATE TABLE layanan (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    cabang_id UUID NOT NULL REFERENCES cabang(id) ON DELETE CASCADE,
    kode_layanan VARCHAR(50),
    nama_layanan VARCHAR(255) NOT NULL,
    harga DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    kategori VARCHAR(100), -- 'Konsultasi', 'Operasi', 'Tindakan', dll
    status_aktif BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ====================================================
-- TABEL OBAT
-- ====================================================
CREATE TABLE obat (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    cabang_id UUID NOT NULL REFERENCES cabang(id) ON DELETE CASCADE,
    kode_obat VARCHAR(50),
    nama_obat VARCHAR(255) NOT NULL,
    satuan VARCHAR(50) NOT NULL, -- 'Tablet', 'Botol', 'Box', dll
    harga_jual DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    harga_beli DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    kategori VARCHAR(100),
    status_aktif BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ====================================================
-- TABEL STOK OBAT
-- ====================================================
CREATE TABLE stok_obat (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    cabang_id UUID NOT NULL REFERENCES cabang(id) ON DELETE CASCADE,
    obat_id UUID NOT NULL REFERENCES obat(id) ON DELETE CASCADE,
    stok_awal INTEGER DEFAULT 0,
    stok_masuk INTEGER DEFAULT 0,
    stok_keluar INTEGER DEFAULT 0,
    stok_akhir INTEGER DEFAULT 0, -- Otomatis: stok_awal + stok_masuk - stok_keluar
    stok_minimum INTEGER DEFAULT 0, -- Alert jika stok <= stok_minimum
    tanggal_update TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(cabang_id, obat_id)
);

-- ====================================================
-- TABEL TRANSAKSI (IMMUTABLE)
-- ====================================================
CREATE TABLE transaksi (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    cabang_id UUID NOT NULL REFERENCES cabang(id) ON DELETE CASCADE,
    nomor_transaksi VARCHAR(100) NOT NULL UNIQUE, -- Format: CABANG-TGL-NOMOR
    pasien_id UUID REFERENCES pasien(id),
    kasir_id UUID NOT NULL REFERENCES pengguna(id), -- User yang input transaksi
    tanggal_transaksi TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    subtotal_layanan DECIMAL(12,2) DEFAULT 0.00,
    subtotal_obat DECIMAL(12,2) DEFAULT 0.00,
    total_transaksi DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    total_fee_dokter DECIMAL(12,2) DEFAULT 0.00,
    total_jasa_perawat DECIMAL(12,2) DEFAULT 0.00,
    laba_kotor DECIMAL(12,2) DEFAULT 0.00, -- total_transaksi - total_fee_dokter - total_jasa_perawat
    status_transaksi VARCHAR(50) DEFAULT 'selesai', -- 'selesai', 'dibatalkan'
    transaksi_pembatalan_id UUID REFERENCES transaksi(id), -- Jika dibatalkan, link ke transaksi pembatalan
    catatan TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ====================================================
-- TABEL TRANSAKSI LAYANAN
-- ====================================================
CREATE TABLE transaksi_layanan (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    transaksi_id UUID NOT NULL REFERENCES transaksi(id) ON DELETE CASCADE,
    layanan_id UUID NOT NULL REFERENCES layanan(id),
    dokter_id UUID NOT NULL REFERENCES dokter(id),
    perawat_id UUID NOT NULL REFERENCES perawat(id),
    harga_layanan DECIMAL(12,2) NOT NULL, -- Harga saat transaksi (IMMUTABLE)
    fee_dokter_persentase DECIMAL(5,2) NOT NULL, -- Fee saat transaksi (IMMUTABLE)
    fee_dokter_nominal DECIMAL(12,2) NOT NULL, -- Fee yang dibayar ke dokter
    jasa_perawat_nominal DECIMAL(12,2) NOT NULL, -- Jasa yang dibayar ke perawat
    subtotal DECIMAL(12,2) NOT NULL, -- harga_layanan
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ====================================================
-- TABEL TRANSAKSI OBAT
-- ====================================================
CREATE TABLE transaksi_obat (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    transaksi_id UUID NOT NULL REFERENCES transaksi(id) ON DELETE CASCADE,
    obat_id UUID NOT NULL REFERENCES obat(id),
    jumlah INTEGER NOT NULL DEFAULT 1,
    harga_satuan DECIMAL(12,2) NOT NULL, -- Harga saat transaksi (IMMUTABLE)
    harga_beli_satuan DECIMAL(12,2) NOT NULL, -- Harga beli untuk hitung laba
    subtotal DECIMAL(12,2) NOT NULL, -- jumlah * harga_satuan
    laba DECIMAL(12,2) NOT NULL, -- (harga_satuan - harga_beli_satuan) * jumlah
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ====================================================
-- TABEL FEE DOKTER (REKAP BULANAN)
-- ====================================================
CREATE TABLE fee_dokter (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    cabang_id UUID NOT NULL REFERENCES cabang(id) ON DELETE CASCADE,
    dokter_id UUID NOT NULL REFERENCES dokter(id) ON DELETE CASCADE,
    tahun INTEGER NOT NULL,
    bulan INTEGER NOT NULL, -- 1-12
    total_fee DECIMAL(12,2) DEFAULT 0.00,
    jumlah_transaksi INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(cabang_id, dokter_id, tahun, bulan)
);

-- ====================================================
-- TABEL JASA PERAWAT (REKAP BULANAN)
-- ====================================================
CREATE TABLE jasa_perawat (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    cabang_id UUID NOT NULL REFERENCES cabang(id) ON DELETE CASCADE,
    perawat_id UUID NOT NULL REFERENCES perawat(id) ON DELETE CASCADE,
    tahun INTEGER NOT NULL,
    bulan INTEGER NOT NULL, -- 1-12
    total_jasa DECIMAL(12,2) DEFAULT 0.00,
    jumlah_transaksi INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(cabang_id, perawat_id, tahun, bulan)
);

-- ====================================================
-- TABEL PURCHASE ORDER
-- ====================================================
CREATE TABLE purchase_order (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    cabang_id UUID NOT NULL REFERENCES cabang(id) ON DELETE CASCADE,
    nomor_po VARCHAR(100) NOT NULL UNIQUE,
    supplier VARCHAR(255),
    tanggal_po DATE NOT NULL,
    status_po VARCHAR(50) DEFAULT 'draft', -- 'draft', 'dikirim', 'diterima', 'ditolak'
    total_harga DECIMAL(12,2) DEFAULT 0.00,
    dibuat_oleh UUID REFERENCES pengguna(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ====================================================
-- TABEL DETAIL PURCHASE ORDER
-- ====================================================
CREATE TABLE purchase_order_detail (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    po_id UUID NOT NULL REFERENCES purchase_order(id) ON DELETE CASCADE,
    obat_id UUID NOT NULL REFERENCES obat(id),
    jumlah INTEGER NOT NULL,
    harga_satuan DECIMAL(12,2) NOT NULL,
    subtotal DECIMAL(12,2) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ====================================================
-- TABEL AUDIT LOG (ANTI CHEATING)
-- ====================================================
CREATE TABLE audit_log (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    cabang_id UUID REFERENCES cabang(id),
    pengguna_id UUID REFERENCES pengguna(id),
    aksi VARCHAR(100) NOT NULL, -- 'create', 'update', 'delete', 'login', 'logout', dll
    tabel_target VARCHAR(100), -- Nama tabel yang diubah
    record_id UUID, -- ID record yang diubah
    data_lama JSONB, -- Data sebelum perubahan
    data_baru JSONB, -- Data setelah perubahan
    ip_address VARCHAR(50),
    user_agent TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ====================================================
-- INDEX UNTUK PERFORMANCE
-- ====================================================
CREATE INDEX idx_pengguna_cabang ON pengguna(cabang_id);
CREATE INDEX idx_pengguna_peran ON pengguna(peran_id);
CREATE INDEX idx_dokter_cabang ON dokter(cabang_id);
CREATE INDEX idx_perawat_cabang ON perawat(cabang_id);
CREATE INDEX idx_pasien_cabang ON pasien(cabang_id);
CREATE INDEX idx_layanan_cabang ON layanan(cabang_id);
CREATE INDEX idx_obat_cabang ON obat(cabang_id);
CREATE INDEX idx_stok_obat_cabang ON stok_obat(cabang_id);
CREATE INDEX idx_stok_obat_obat ON stok_obat(obat_id);
CREATE INDEX idx_transaksi_cabang ON transaksi(cabang_id);
CREATE INDEX idx_transaksi_tanggal ON transaksi(tanggal_transaksi);
CREATE INDEX idx_transaksi_pasien ON transaksi(pasien_id);
CREATE INDEX idx_transaksi_kasir ON transaksi(kasir_id);
CREATE INDEX idx_transaksi_layanan_transaksi ON transaksi_layanan(transaksi_id);
CREATE INDEX idx_transaksi_obat_transaksi ON transaksi_obat(transaksi_id);
CREATE INDEX idx_fee_dokter_cabang ON fee_dokter(cabang_id);
CREATE INDEX idx_fee_dokter_dokter ON fee_dokter(dokter_id);
CREATE INDEX idx_jasa_perawat_cabang ON jasa_perawat(cabang_id);
CREATE INDEX idx_jasa_perawat_perawat ON jasa_perawat(perawat_id);
CREATE INDEX idx_po_cabang ON purchase_order(cabang_id);
CREATE INDEX idx_audit_log_cabang ON audit_log(cabang_id);
CREATE INDEX idx_audit_log_pengguna ON audit_log(pengguna_id);
CREATE INDEX idx_audit_log_tanggal ON audit_log(created_at);

-- ====================================================
-- FUNCTION: Update timestamp otomatis
-- ====================================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger untuk update updated_at
CREATE TRIGGER update_cabang_updated_at BEFORE UPDATE ON cabang
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_pengguna_updated_at BEFORE UPDATE ON pengguna
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_dokter_updated_at BEFORE UPDATE ON dokter
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_perawat_updated_at BEFORE UPDATE ON perawat
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_pasien_updated_at BEFORE UPDATE ON pasien
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_layanan_updated_at BEFORE UPDATE ON layanan
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_obat_updated_at BEFORE UPDATE ON obat
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_stok_obat_updated_at BEFORE UPDATE ON stok_obat
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_transaksi_updated_at BEFORE UPDATE ON transaksi
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_fee_dokter_updated_at BEFORE UPDATE ON fee_dokter
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_jasa_perawat_updated_at BEFORE UPDATE ON jasa_perawat
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_po_updated_at BEFORE UPDATE ON purchase_order
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ====================================================
-- FUNCTION: Hitung stok otomatis
-- ====================================================
CREATE OR REPLACE FUNCTION update_stok_akhir()
RETURNS TRIGGER AS $$
BEGIN
    NEW.stok_akhir = NEW.stok_awal + NEW.stok_masuk - NEW.stok_keluar;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_stok_akhir_trigger BEFORE INSERT OR UPDATE ON stok_obat
    FOR EACH ROW EXECUTE FUNCTION update_stok_akhir();

-- ====================================================
-- FUNCTION: Generate nomor transaksi otomatis
-- ====================================================
CREATE OR REPLACE FUNCTION generate_nomor_transaksi(p_cabang_id UUID)
RETURNS VARCHAR(100) AS $$
DECLARE
    v_kode_cabang VARCHAR(10);
    v_tanggal VARCHAR(8);
    v_nomor INTEGER;
    v_nomor_transaksi VARCHAR(100);
BEGIN
    -- Ambil kode cabang (3 huruf pertama nama cabang, uppercase)
    SELECT UPPER(SUBSTRING(nama_cabang, 1, 3)) INTO v_kode_cabang
    FROM cabang WHERE id = p_cabang_id;
    
    -- Format tanggal: YYYYMMDD
    v_tanggal := TO_CHAR(NOW(), 'YYYYMMDD');
    
    -- Hitung nomor urut hari ini
    SELECT COALESCE(MAX(CAST(SUBSTRING(nomor_transaksi FROM '[0-9]+$') AS INTEGER)), 0) + 1
    INTO v_nomor
    FROM transaksi
    WHERE cabang_id = p_cabang_id
    AND DATE(tanggal_transaksi) = CURRENT_DATE;
    
    -- Format: CAB-TGL-NOMOR (contoh: JKT-20241215-001)
    v_nomor_transaksi := v_kode_cabang || '-' || v_tanggal || '-' || LPAD(v_nomor::TEXT, 3, '0');
    
    RETURN v_nomor_transaksi;
END;
$$ language 'plpgsql';

-- ====================================================
-- FUNCTION: Update rekap fee dokter bulanan (OTOMATIS)
-- ====================================================
CREATE OR REPLACE FUNCTION update_rekap_fee_dokter()
RETURNS TRIGGER AS $$
DECLARE
    v_cabang_id UUID;
    v_dokter_id UUID;
    v_tahun INTEGER;
    v_bulan INTEGER;
BEGIN
    -- Ambil data dari transaksi_layanan
    SELECT t.cabang_id, tl.dokter_id, 
           EXTRACT(YEAR FROM t.tanggal_transaksi)::INTEGER,
           EXTRACT(MONTH FROM t.tanggal_transaksi)::INTEGER
    INTO v_cabang_id, v_dokter_id, v_tahun, v_bulan
    FROM transaksi t
    JOIN transaksi_layanan tl ON tl.transaksi_id = t.id AND tl.id = NEW.id
    WHERE t.id = NEW.transaksi_id;
    
    -- Update atau insert rekap
    INSERT INTO fee_dokter (cabang_id, dokter_id, tahun, bulan, total_fee, jumlah_transaksi)
    VALUES (v_cabang_id, v_dokter_id, v_tahun, v_bulan, NEW.fee_dokter_nominal, 1)
    ON CONFLICT (cabang_id, dokter_id, tahun, bulan)
    DO UPDATE SET
        total_fee = fee_dokter.total_fee + NEW.fee_dokter_nominal,
        jumlah_transaksi = fee_dokter.jumlah_transaksi + 1,
        updated_at = NOW();
    
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER trigger_update_rekap_fee_dokter
    AFTER INSERT ON transaksi_layanan
    FOR EACH ROW EXECUTE FUNCTION update_rekap_fee_dokter();

-- ====================================================
-- FUNCTION: Update rekap jasa perawat bulanan (OTOMATIS)
-- ====================================================
CREATE OR REPLACE FUNCTION update_rekap_jasa_perawat()
RETURNS TRIGGER AS $$
DECLARE
    v_cabang_id UUID;
    v_perawat_id UUID;
    v_tahun INTEGER;
    v_bulan INTEGER;
BEGIN
    -- Ambil data dari transaksi_layanan
    SELECT t.cabang_id, tl.perawat_id,
           EXTRACT(YEAR FROM t.tanggal_transaksi)::INTEGER,
           EXTRACT(MONTH FROM t.tanggal_transaksi)::INTEGER
    INTO v_cabang_id, v_perawat_id, v_tahun, v_bulan
    FROM transaksi t
    JOIN transaksi_layanan tl ON tl.transaksi_id = t.id AND tl.id = NEW.id
    WHERE t.id = NEW.transaksi_id;
    
    -- Update atau insert rekap
    INSERT INTO jasa_perawat (cabang_id, perawat_id, tahun, bulan, total_jasa, jumlah_transaksi)
    VALUES (v_cabang_id, v_perawat_id, v_tahun, v_bulan, NEW.jasa_perawat_nominal, 1)
    ON CONFLICT (cabang_id, perawat_id, tahun, bulan)
    DO UPDATE SET
        total_jasa = jasa_perawat.total_jasa + NEW.jasa_perawat_nominal,
        jumlah_transaksi = jasa_perawat.jumlah_transaksi + 1,
        updated_at = NOW();
    
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER trigger_update_rekap_jasa_perawat
    AFTER INSERT ON transaksi_layanan
    FOR EACH ROW EXECUTE FUNCTION update_rekap_jasa_perawat();

-- ====================================================
-- FUNCTION: Update stok saat transaksi obat
-- ====================================================
CREATE OR REPLACE FUNCTION update_stok_setelah_transaksi()
RETURNS TRIGGER AS $$
DECLARE
    v_cabang_id UUID;
BEGIN
    -- Ambil cabang_id dari transaksi
    SELECT cabang_id INTO v_cabang_id
    FROM transaksi
    WHERE id = NEW.transaksi_id;
    
    -- Update stok keluar
    UPDATE stok_obat
    SET stok_keluar = stok_keluar + NEW.jumlah,
        tanggal_update = NOW()
    WHERE cabang_id = v_cabang_id
    AND obat_id = NEW.obat_id;
    
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER trigger_update_stok_transaksi
    AFTER INSERT ON transaksi_obat
    FOR EACH ROW EXECUTE FUNCTION update_stok_setelah_transaksi();

-- ====================================================
-- FUNCTION: Audit log otomatis
-- ====================================================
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

-- Trigger audit untuk tabel penting
CREATE TRIGGER audit_transaksi AFTER INSERT OR UPDATE OR DELETE ON transaksi
    FOR EACH ROW EXECUTE FUNCTION log_audit();

CREATE TRIGGER audit_layanan AFTER INSERT OR UPDATE OR DELETE ON layanan
    FOR EACH ROW EXECUTE FUNCTION log_audit();

CREATE TRIGGER audit_obat AFTER INSERT OR UPDATE OR DELETE ON obat
    FOR EACH ROW EXECUTE FUNCTION log_audit();

CREATE TRIGGER audit_dokter AFTER INSERT OR UPDATE OR DELETE ON dokter
    FOR EACH ROW EXECUTE FUNCTION log_audit();

CREATE TRIGGER audit_perawat AFTER INSERT OR UPDATE OR DELETE ON perawat
    FOR EACH ROW EXECUTE FUNCTION log_audit();
