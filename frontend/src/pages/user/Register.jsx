
import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import SEO from '../../components/SEO'

function Register() {
  const navigate = useNavigate()
  const { register, loading } = useAuth()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [passwordConfirmation, setPasswordConfirmation] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (password !== passwordConfirmation) {
      setError('Konfirmasi password tidak sesuai.')
      return
    }

    if (password.length < 8) {
      setError('Password minimal 8 karakter.')
      return
    }

    try {
      await register(
        name,
        email,
        password,
        passwordConfirmation
      )

      setSuccess('Registrasi berhasil! Silakan login ke akun kamu.')

      setTimeout(() => {
        navigate('/login')
      }, 1500)
    } catch (err) {
      const errors = err.response?.data?.errors

      setError(
        errors
          ? Object.values(errors).flat().join(' ')
          : err.response?.data?.message ||
            err.message ||
            'Registrasi gagal. Silakan coba lagi.'
      )
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F4F7FC] px-4 py-8">
    <SEO
      title="Daftar Akun Mahasiswa"
      description="Buat akun mahasiswa BeasiswaHub untuk mengakses informasi dan rekomendasi beasiswa Universitas Pendidikan Ganesha."
      noindex
    />
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-lg">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-[#294F98]">
            BeasiswaHub
          </h1>
          <p className="mt-2 text-sm text-[#687B96]">
            Buat akun mahasiswa untuk menemukan beasiswa yang sesuai.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-2 block text-sm font-semibold text-[#172B4D]">
              Nama Lengkap
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Masukkan nama lengkap"
              required
              className="w-full rounded-lg border border-blue-200 px-4 py-3 outline-none focus:border-[#294F98]"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-[#172B4D]">
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Masukkan email"
              required
              className="w-full rounded-lg border border-blue-200 px-4 py-3 outline-none focus:border-[#294F98]"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-[#172B4D]">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimal 8 karakter"
              minLength={8}
              required
              className="w-full rounded-lg border border-blue-200 px-4 py-3 outline-none focus:border-[#294F98]"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-[#172B4D]">
              Konfirmasi Password
            </label>
            <input
              type="password"
              value={passwordConfirmation}
              onChange={(e) => setPasswordConfirmation(e.target.value)}
              placeholder="Ulangi password"
              minLength={8}
              required
              className="w-full rounded-lg border border-blue-200 px-4 py-3 outline-none focus:border-[#294F98]"
            />
          </div>

          {error && (
            <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
              {error}
            </p>
          )}

          {success && (
            <p className="rounded-lg bg-green-50 p-3 text-sm text-green-700">
              {success}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-[#294F98] px-4 py-3 font-semibold text-white transition hover:bg-[#1F3F7D] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? 'Mendaftarkan...' : 'Daftar Akun'}
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-[#526581]">
          Sudah memiliki akun?{' '}
          <Link
            to="/login"
            className="font-semibold text-[#294F98] hover:underline"
          >
            Masuk
          </Link>
        </div>
      </div>
    </div>
  )
}

export default Register