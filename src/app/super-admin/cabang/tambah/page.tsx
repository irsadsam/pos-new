/**
 * Tambah Cabang Baru
 */

'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createCabangWithUsers, type CreateCabangWithUsersData } from '@/cabang/cabangService'
import { withAuth } from '@/middleware/withAuth'
import { PERAN } from '@/utils/constants'

function TambahCabangPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [formData, setFormData] = useState<CreateCabangWithUsersData>({
    nama_cabang: '',
    alamat: '',
    telepon: '',
    email: '',
    status_aktif: true,
    owner: {
      email: '',
      password: '',
      nama_lengkap: '',
    },
    kasir: {
      email: '',
      password: '',
      nama_lengkap: '',
    },
    gudang: {
      email: '',
      password: '',
      nama_lengkap: '',
    },
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      await createCabangWithUsers(formData)
      alert('Cabang dan user berhasil dibuat!')
      router.push('/super-admin')
    } catch (err: any) {
      setError(err.message || 'Gagal membuat cabang dan user')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6 flex items-center gap-4">
          <button
            onClick={() => router.push('/super-admin')}
            className="flex items-center justify-center w-10 h-10 rounded-lg border border-gray-200 hover:bg-gray-50 hover:border-gray-300 transition-colors duration-200"
            title="Kembali ke Dashboard"
          >
            <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
          </button>
          <h1 className="text-2xl font-bold text-gray-900">Tambah Cabang Baru</h1>
        </div>

        <div className="bg-white shadow rounded-lg p-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-6">
            Tambah Cabang Baru
          </h1>

          {error && (
            <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Nama Cabang <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={formData.nama_cabang}
                onChange={(e) =>
                  setFormData({ ...formData, nama_cabang: e.target.value })
                }
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">
                Alamat
              </label>
              <textarea
                value={formData.alamat}
                onChange={(e) =>
                  setFormData({ ...formData, alamat: e.target.value })
                }
                rows={3}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Telepon
                </label>
                <input
                  type="text"
                  value={formData.telepon}
                  onChange={(e) =>
                    setFormData({ ...formData, telepon: e.target.value })
                  }
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Email
                </label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={formData.status_aktif}
                  onChange={(e) =>
                    setFormData({ ...formData, status_aktif: e.target.checked })
                  }
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="ml-2 text-sm text-gray-700">Status Aktif</span>
              </label>
            </div>

            {/* Divider */}
            <div className="border-t border-gray-200 pt-6">
              <h2 className="text-lg font-medium text-gray-900 mb-4">
                Data User untuk Cabang Ini
              </h2>
              <p className="text-sm text-gray-500 mb-6">
                User akan otomatis dibuat di Supabase Auth dan siap digunakan untuk login.
              </p>
            </div>

            {/* Owner */}
            <div className="bg-blue-50 p-4 rounded-lg">
              <h3 className="text-md font-medium text-gray-900 mb-4">Owner</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Email Owner <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    value={formData.owner.email}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        owner: { ...formData.owner, email: e.target.value },
                      })
                    }
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    placeholder="owner@cabang.com"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Password Owner <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={formData.owner.password}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        owner: { ...formData.owner, password: e.target.value },
                      })
                    }
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Minimal 6 karakter"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Nama Lengkap Owner <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.owner.nama_lengkap}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        owner: { ...formData.owner, nama_lengkap: e.target.value },
                      })
                    }
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Nama Lengkap Owner"
                  />
                </div>
              </div>
            </div>

            {/* Kasir */}
            <div className="bg-green-50 p-4 rounded-lg">
              <h3 className="text-md font-medium text-gray-900 mb-4">Kasir</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Email Kasir <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    value={formData.kasir.email}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        kasir: { ...formData.kasir, email: e.target.value },
                      })
                    }
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    placeholder="kasir@cabang.com"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Password Kasir <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={formData.kasir.password}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        kasir: { ...formData.kasir, password: e.target.value },
                      })
                    }
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Minimal 6 karakter"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Nama Lengkap Kasir <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.kasir.nama_lengkap}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        kasir: { ...formData.kasir, nama_lengkap: e.target.value },
                      })
                    }
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Nama Lengkap Kasir"
                  />
                </div>
              </div>
            </div>

            {/* Admin Gudang */}
            <div className="bg-yellow-50 p-4 rounded-lg">
              <h3 className="text-md font-medium text-gray-900 mb-4">Admin Gudang</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Email Admin Gudang <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    value={formData.gudang.email}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        gudang: { ...formData.gudang, email: e.target.value },
                      })
                    }
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    placeholder="gudang@cabang.com"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Password Admin Gudang <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={formData.gudang.password}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        gudang: { ...formData.gudang, password: e.target.value },
                      })
                    }
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Minimal 6 karakter"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Nama Lengkap Admin Gudang <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.gudang.nama_lengkap}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        gudang: { ...formData.gudang, nama_lengkap: e.target.value },
                      })
                    }
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Nama Lengkap Admin Gudang"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end space-x-4">
              <button
                type="button"
                onClick={() => router.back()}
                className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
              >
                {loading ? 'Menyimpan...' : 'Simpan'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

export default withAuth(TambahCabangPage, {
  allowedRoles: [PERAN.SUPER_ADMIN],
})
