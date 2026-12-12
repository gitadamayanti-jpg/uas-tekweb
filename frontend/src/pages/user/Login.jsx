import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import SEO from '../../components/SEO'

function Login() {
  const navigate = useNavigate()
  const { login, loading } = useAuth()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    try {
      const user = await login(email, password)

      if (user.role === 'admin') {
        navigate('/admin')
      } else if (user.role === 'mahasiswa') {
        navigate('/')
      } else {
        setError('Role pengguna tidak dikenali.')
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        'Login gagal. Periksa email dan password.'
      )
    }
  }

  return (
    <div className="animate-[fadeIn_0.35s_ease-out] flex min-h-screen items-center justify-center bg-[#F4F7FC] px-4">
      <SEO
        title="Login Mahasiswa"
        description="Masuk ke akun BeasiswaHub untuk mengakses profil mahasiswa dan rekomendasi beasiswa Universitas Pendidikan Ganesha."
        noindex
      />

      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-lg">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-[#294F98]">
            BeasiswaHub
          </h1>
          <p className="mt-2 text-sm text-[#687B96]">
            Masuk untuk mengakses akun BeasiswaHub
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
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
              placeholder="Masukkan password"
              required
              className="w-full rounded-lg border border-blue-200 px-4 py-3 outline-none focus:border-[#294F98]"
            />
          </div>

          {error && (
            <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-[#294F98] px-4 py-3 font-semibold text-white transition hover:bg-[#1F3F7D] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? 'Memproses...' : 'Masuk'}
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-[#526581]">
          Belum memiliki akun mahasiswa?{' '}
          <Link
            to="/register"
            className="font-semibold text-[#294F98] hover:underline"
          >
            Daftar sekarang
          </Link>
        </div>

        <button
          type="button"
          onClick={() => navigate('/')}
          className="mt-5 w-full text-sm font-medium text-[#526581] hover:text-[#294F98]"
        >
          Kembali ke Beranda
        </button>
      </div>
    </div>
  )
}

export default Login