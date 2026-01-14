/**
 * Transaksi Kasir
 * Halaman untuk input transaksi baru
 */

'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/auth/useAuth'
import { withAuth } from '@/middleware/withAuth'
import { PERAN, JENIS_KELAMIN } from '@/utils/constants'
import {
  getLayananAktifByCabang,
  type Layanan,
} from '@/layanan/layananService'
import {
  getObatAktifByCabang,
  type Obat,
} from '@/obat/obatService'
import { getDokterByCabang, type Dokter } from '@/dokter/dokterService'
import { getPerawatByCabang, type Perawat } from '@/perawat/perawatService'
import {
  searchPasien,
  createPasien,
  type Pasien,
  type CreatePasienData,
} from '@/pasien/pasienService'
import {
  createTransaksi,
  type CreateTransaksiLayananData,
  type CreateTransaksiObatData,
} from '@/transaksi/transaksiService'
import { formatRupiah } from '@/utils/formatRupiah'

interface CartLayanan {
  layanan: Layanan
  dokter: Dokter
  perawat: Perawat
}

interface CartObat {
  obat: Obat
  jumlah: number
}

function TransaksiPage() {
  const { user } = useAuth()
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  
  // Data master
  const [layananList, setLayananList] = useState<Layanan[]>([])
  const [obatList, setObatList] = useState<Obat[]>([])
  const [dokterList, setDokterList] = useState<Dokter[]>([])
  const [perawatList, setPerawatList] = useState<Perawat[]>([])
  
  // Pasien
  const [pasien, setPasien] = useState<Pasien | null>(null)
  const [searchKeyword, setSearchKeyword] = useState('')
  const [searchResults, setSearchResults] = useState<Pasien[]>([])
  const [showPasienModal, setShowPasienModal] = useState(false)
  const [pasienForm, setPasienForm] = useState<CreatePasienData>({
    nama_pasien: '',
    tanggal_lahir: '',
    jenis_kelamin: '',
    alamat: '',
    telepon: '',
  })
  
  // Cart
  const [cartLayanan, setCartLayanan] = useState<CartLayanan[]>([])
  const [cartObat, setCartObat] = useState<CartObat[]>([])
  
  // Form pilih layanan
  const [selectedLayanan, setSelectedLayanan] = useState<Layanan | null>(null)
  const [selectedDokter, setSelectedDokter] = useState<Dokter | null>(null)
  const [selectedPerawat, setSelectedPerawat] = useState<Perawat | null>(null)
  
  // Form pilih obat
  const [selectedObat, setSelectedObat] = useState<Obat | null>(null)
  const [obatJumlah, setObatJumlah] = useState(1)

  useEffect(() => {
    if (user?.cabang_id) {
      loadData()
    }
  }, [user])

  const loadData = async () => {
    if (!user?.cabang_id) return

    try {
      setLoading(true)
      const [layanan, obat, dokter, perawat] = await Promise.all([
        getLayananAktifByCabang(user.cabang_id),
        getObatAktifByCabang(user.cabang_id),
        getDokterByCabang(user.cabang_id),
        getPerawatByCabang(user.cabang_id),
      ])

      setLayananList(layanan)
      setObatList(obat)
      setDokterList(dokter.filter((d) => d.status_aktif))
      setPerawatList(perawat.filter((p) => p.status_aktif))
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleSearchPasien = async () => {
    if (!user?.cabang_id || !searchKeyword.trim()) return

    try {
      const results = await searchPasien(user.cabang_id, searchKeyword)
      setSearchResults(results)
    } catch (err: any) {
      setError(err.message)
    }
  }

  const handleSelectPasien = (p: Pasien) => {
    setPasien(p)
    setSearchKeyword('')
    setSearchResults([])
  }

  const handleCreatePasien = async () => {
    if (!user?.cabang_id) return

    try {
      const newPasien = await createPasien(user.cabang_id, pasienForm)
      setPasien(newPasien)
      setShowPasienModal(false)
      setPasienForm({
        nama_pasien: '',
        tanggal_lahir: '',
        jenis_kelamin: '',
        alamat: '',
        telepon: '',
      })
    } catch (err: any) {
      setError(err.message)
    }
  }

  const handleAddLayanan = () => {
    if (!selectedLayanan || !selectedDokter || !selectedPerawat) {
      alert('Pilih layanan, dokter, dan perawat terlebih dahulu')
      return
    }

    // Cek apakah sudah ada di cart
    const exists = cartLayanan.some(
      (item) =>
        item.layanan.id === selectedLayanan.id &&
        item.dokter.id === selectedDokter.id &&
        item.perawat.id === selectedPerawat.id
    )

    if (exists) {
      alert('Layanan dengan dokter dan perawat yang sama sudah ada di cart')
      return
    }

    setCartLayanan([
      ...cartLayanan,
      {
        layanan: selectedLayanan,
        dokter: selectedDokter,
        perawat: selectedPerawat,
      },
    ])

    setSelectedLayanan(null)
    setSelectedDokter(null)
    setSelectedPerawat(null)
  }

  const handleRemoveLayanan = (index: number) => {
    setCartLayanan(cartLayanan.filter((_, i) => i !== index))
  }

  const handleAddObat = () => {
    if (!selectedObat || obatJumlah <= 0) {
      alert('Pilih obat dan jumlah terlebih dahulu')
      return
    }

    // Cek apakah sudah ada di cart
    const existingIndex = cartObat.findIndex(
      (item) => item.obat.id === selectedObat.id
    )

    if (existingIndex >= 0) {
      // Update jumlah
      const updated = [...cartObat]
      updated[existingIndex].jumlah += obatJumlah
      setCartObat(updated)
    } else {
      // Tambah baru
      setCartObat([
        ...cartObat,
        {
          obat: selectedObat,
          jumlah: obatJumlah,
        },
      ])
    }

    setSelectedObat(null)
    setObatJumlah(1)
  }

  const handleRemoveObat = (index: number) => {
    setCartObat(cartObat.filter((_, i) => i !== index))
  }

  const handleUpdateObatJumlah = (index: number, jumlah: number) => {
    if (jumlah <= 0) {
      handleRemoveObat(index)
      return
    }

    const updated = [...cartObat]
    updated[index].jumlah = jumlah
    setCartObat(updated)
  }

  const calculateTotal = () => {
    const totalLayanan = cartLayanan.reduce(
      (sum, item) => sum + Number(item.layanan.harga),
      0
    )
    const totalObat = cartObat.reduce(
      (sum, item) => sum + Number(item.obat.harga_jual) * item.jumlah,
      0
    )
    return totalLayanan + totalObat
  }

  const handleSubmit = async () => {
    if (cartLayanan.length === 0) {
      setError('Minimal harus ada 1 layanan dalam transaksi')
      return
    }

    if (!user?.cabang_id || !user?.id) return

    setError('')
    setSaving(true)

    try {
      const layananItems: CreateTransaksiLayananData[] = cartLayanan.map(
        (item) => ({
          layanan_id: item.layanan.id,
          dokter_id: item.dokter.id,
          perawat_id: item.perawat.id,
        })
      )

      const obatItems: CreateTransaksiObatData[] = cartObat.map((item) => ({
        obat_id: item.obat.id,
        jumlah: item.jumlah,
      }))

      const transaksi = await createTransaksi(user.cabang_id, user.id, {
        pasien_id: pasien?.id || null,
        layanan_items: layananItems,
        obat_items: obatItems,
      })

      // Redirect ke halaman struk
      router.push(`/kasir/transaksi/${transaksi.id}`)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Memuat...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6 flex items-center gap-4">
          <button
            onClick={() => router.push('/kasir')}
            className="flex items-center justify-center w-10 h-10 rounded-lg border border-gray-200 hover:bg-gray-50 hover:border-gray-300 transition-colors duration-200"
            title="Kembali ke Dashboard"
          >
            <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
          </button>
          <h1 className="text-2xl font-bold text-gray-900">Transaksi Baru</h1>
        </div>

        {error && (
          <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Input */}
          <div className="lg:col-span-2 space-y-6">
            {/* Pasien */}
            <div className="bg-white shadow rounded-lg p-6">
              <h2 className="text-lg font-medium text-gray-900 mb-4">
                Data Pasien
              </h2>
              {pasien ? (
                <div className="flex justify-between items-center">
                  <div>
                    <p className="font-medium">{pasien.nama_pasien}</p>
                    {pasien.nomor_rekam_medis && (
                      <p className="text-sm text-gray-500">
                        No. RM: {pasien.nomor_rekam_medis}
                      </p>
                    )}
                  </div>
                  <button
                    onClick={() => setPasien(null)}
                    className="text-sm text-red-600 hover:text-red-700"
                  >
                    Ganti
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={searchKeyword}
                      onChange={(e) => setSearchKeyword(e.target.value)}
                      onKeyPress={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault()
                          handleSearchPasien()
                        }
                      }}
                      placeholder="Cari pasien (nama atau No. RM)..."
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    />
                    <button
                      onClick={handleSearchPasien}
                      className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
                    >
                      Cari
                    </button>
                    <button
                      onClick={() => setShowPasienModal(true)}
                      className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50"
                    >
                      + Baru
                    </button>
                  </div>
                  {searchResults.length > 0 && (
                    <div className="border rounded-md max-h-40 overflow-y-auto">
                      {searchResults.map((p) => (
                        <button
                          key={p.id}
                          onClick={() => handleSelectPasien(p)}
                          className="w-full text-left px-4 py-2 hover:bg-gray-50 border-b last:border-b-0"
                        >
                          <p className="font-medium">{p.nama_pasien}</p>
                          {p.nomor_rekam_medis && (
                            <p className="text-sm text-gray-500">
                              No. RM: {p.nomor_rekam_medis}
                            </p>
                          )}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Tambah Layanan */}
            <div className="bg-white shadow rounded-lg p-6">
              <h2 className="text-lg font-medium text-gray-900 mb-4">
                Tambah Layanan
              </h2>
              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Pilih Layanan
                  </label>
                  <select
                    value={selectedLayanan?.id || ''}
                    onChange={(e) => {
                      const layanan = layananList.find((l) => l.id === e.target.value)
                      setSelectedLayanan(layanan || null)
                    }}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="">Pilih Layanan</option>
                    {layananList.map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.nama_layanan} - {formatRupiah(Number(l.harga))}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Pilih Dokter
                    </label>
                    <select
                      value={selectedDokter?.id || ''}
                      onChange={(e) => {
                        const dokter = dokterList.find((d) => d.id === e.target.value)
                        setSelectedDokter(dokter || null)
                      }}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="">Pilih Dokter</option>
                      {dokterList.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.nama_dokter} ({d.fee_persentase}%)
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Pilih Perawat
                    </label>
                    <select
                      value={selectedPerawat?.id || ''}
                      onChange={(e) => {
                        const perawat = perawatList.find((p) => p.id === e.target.value)
                        setSelectedPerawat(perawat || null)
                      }}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="">Pilih Perawat</option>
                      {perawatList.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.nama_perawat} ({formatRupiah(Number(p.jasa_nominal))})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <button
                  onClick={handleAddLayanan}
                  disabled={!selectedLayanan || !selectedDokter || !selectedPerawat}
                  className="w-full px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  + Tambah Layanan
                </button>
              </div>
            </div>

            {/* Tambah Obat */}
            <div className="bg-white shadow rounded-lg p-6">
              <h2 className="text-lg font-medium text-gray-900 mb-4">
                Tambah Obat
              </h2>
              <div className="space-y-3">
                <div className="grid grid-cols-3 gap-3">
                  <div className="col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Pilih Obat
                    </label>
                    <select
                      value={selectedObat?.id || ''}
                      onChange={(e) => {
                        const obat = obatList.find((o) => o.id === e.target.value)
                        setSelectedObat(obat || null)
                      }}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="">Pilih Obat</option>
                      {obatList.map((o) => (
                        <option key={o.id} value={o.id}>
                          {o.nama_obat} - {formatRupiah(Number(o.harga_jual))} / {o.satuan}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Jumlah
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={obatJumlah}
                      onChange={(e) => setObatJumlah(parseInt(e.target.value) || 1)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                </div>
                <button
                  onClick={handleAddObat}
                  disabled={!selectedObat || obatJumlah <= 0}
                  className="w-full px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  + Tambah Obat
                </button>
              </div>
            </div>
          </div>

          {/* Right Column - Cart & Total */}
          <div className="lg:col-span-1">
            <div className="bg-white shadow rounded-lg p-6 sticky top-4">
              <h2 className="text-lg font-medium text-gray-900 mb-4">
                Ringkasan
              </h2>

              {/* Cart Layanan */}
              {cartLayanan.length > 0 && (
                <div className="mb-4">
                  <h3 className="text-sm font-medium text-gray-700 mb-2">
                    Layanan
                  </h3>
                  <div className="space-y-2">
                    {cartLayanan.map((item, index) => (
                      <div
                        key={index}
                        className="flex justify-between items-start text-sm border-b pb-2"
                      >
                        <div className="flex-1">
                          <p className="font-medium">{item.layanan.nama_layanan}</p>
                          <p className="text-xs text-gray-500">
                            Dokter: {item.dokter.nama_dokter}
                          </p>
                          <p className="text-xs text-gray-500">
                            Perawat: {item.perawat.nama_perawat}
                          </p>
                        </div>
                        <div className="text-right ml-2">
                          <p className="font-medium">
                            {formatRupiah(Number(item.layanan.harga))}
                          </p>
                          <button
                            onClick={() => handleRemoveLayanan(index)}
                            className="text-xs text-red-600 hover:text-red-700"
                          >
                            Hapus
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Cart Obat */}
              {cartObat.length > 0 && (
                <div className="mb-4">
                  <h3 className="text-sm font-medium text-gray-700 mb-2">
                    Obat
                  </h3>
                  <div className="space-y-2">
                    {cartObat.map((item, index) => (
                      <div
                        key={index}
                        className="flex justify-between items-center text-sm border-b pb-2"
                      >
                        <div className="flex-1">
                          <p className="font-medium">{item.obat.nama_obat}</p>
                          <div className="flex items-center gap-2 mt-1">
                            <input
                              type="number"
                              min="1"
                              value={item.jumlah}
                              onChange={(e) =>
                                handleUpdateObatJumlah(
                                  index,
                                  parseInt(e.target.value) || 1
                                )
                              }
                              className="w-16 px-2 py-1 text-xs border border-gray-300 rounded"
                            />
                            <span className="text-xs text-gray-500">
                              {item.obat.satuan}
                            </span>
                          </div>
                        </div>
                        <div className="text-right ml-2">
                          <p className="font-medium">
                            {formatRupiah(
                              Number(item.obat.harga_jual) * item.jumlah
                            )}
                          </p>
                          <button
                            onClick={() => handleRemoveObat(index)}
                            className="text-xs text-red-600 hover:text-red-700"
                          >
                            Hapus
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Total */}
              <div className="border-t pt-4 mt-4">
                <div className="flex justify-between items-center mb-4">
                  <span className="text-lg font-medium text-gray-900">
                    Total
                  </span>
                  <span className="text-2xl font-bold text-gray-900">
                    {formatRupiah(calculateTotal())}
                  </span>
                </div>
                <button
                  onClick={handleSubmit}
                  disabled={cartLayanan.length === 0 || saving}
                  className="w-full px-4 py-3 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {saving ? 'Menyimpan...' : 'Selesaikan Transaksi'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Modal Pasien Baru */}
      {showPasienModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Pasien Baru
            </h3>
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Nama Pasien <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={pasienForm.nama_pasien}
                  onChange={(e) =>
                    setPasienForm({ ...pasienForm, nama_pasien: e.target.value })
                  }
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Tanggal Lahir
                </label>
                <input
                  type="date"
                  value={pasienForm.tanggal_lahir}
                  onChange={(e) =>
                    setPasienForm({ ...pasienForm, tanggal_lahir: e.target.value })
                  }
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Jenis Kelamin
                </label>
                <select
                  value={pasienForm.jenis_kelamin}
                  onChange={(e) =>
                    setPasienForm({ ...pasienForm, jenis_kelamin: e.target.value })
                  }
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">Pilih</option>
                  {Object.values(JENIS_KELAMIN).map((jk) => (
                    <option key={jk} value={jk}>
                      {jk}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Telepon
                </label>
                <input
                  type="text"
                  value={pasienForm.telepon}
                  onChange={(e) =>
                    setPasienForm({ ...pasienForm, telepon: e.target.value })
                  }
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Alamat
                </label>
                <textarea
                  value={pasienForm.alamat}
                  onChange={(e) =>
                    setPasienForm({ ...pasienForm, alamat: e.target.value })
                  }
                  rows={2}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div className="flex justify-end space-x-3 pt-3">
                <button
                  onClick={() => setShowPasienModal(false)}
                  className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  Batal
                </button>
                <button
                  onClick={handleCreatePasien}
                  className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
                >
                  Simpan
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default withAuth(TransaksiPage, {
  allowedRoles: [PERAN.KASIR],
})
