import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { login as loginApi } from '../../services/api'
import toast from 'react-hot-toast'
import { Briefcase, Mail, Lock, Eye, EyeOff } from 'lucide-react'

export default function Login() {
  const { loginUser } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '', role: 'student' })
  const [loading, setLoading] = useState(false)
  const [showPass, setShowPass] = useState(false)

  const handleSubmit = async (e) => {
  e.preventDefault()
  if (!form.email || !form.password) return toast.error('Please fill all fields')
  setLoading(true)

  try {
    const res = await loginApi({ email: form.email, password: form.password })

    if (res.data.user.role !== form.role) {
      toast.error(
        form.role === 'admin'
          ? 'This is a Student account. Please select Student to login.'
          : 'This is an Employer account. Please select Employer to login.'
      )
      setLoading(false)
      return
    }

    // ✅🔥 FIX HERE (TOKEN STORAGE)
    localStorage.setItem('token', res.data.token)
    localStorage.setItem('user', JSON.stringify(res.data.user))

    loginUser(res.data)

    toast.success(`Welcome back, ${res.data.user.name}!`)
    navigate(res.data.user.role === 'admin' ? '/admin' : '/student')

  } catch (err) {
    toast.error(err.response?.data?.message || 'Invalid email or password')
  } finally {
    setLoading(false)
  }
}

  return (
    <div className="min-h-screen flex">
      {/* Left Panel */}
      <div className="hidden lg:flex flex-col w-1/2 bg-indigo-600 p-12 text-white relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 right-0 w-96 h-96 bg-white rounded-full -translate-y-1/2 translate-x-1/2" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-white rounded-full translate-y-1/2 -translate-x-1/2" />
        </div>
        <div className="relative flex items-center gap-3 mb-auto">
          <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
            <Briefcase size={20} />
          </div>
          <span className="font-bold text-xl">InternHub</span>
        </div>
        <div className="relative mb-12">
          <h1 className="text-4xl font-bold mb-4 leading-tight">
            Manage your internship journey
          </h1>
          <p className="text-indigo-200 text-lg">
            Connect students with opportunities. Track progress. Build careers.
          </p>
        </div>
        <div className="relative flex gap-4">
          {[['500+', 'Active Interns'], ['120+', 'Companies'], ['95%', 'Placement Rate']].map(([val, label]) => (
            <div key={label} className="bg-white/10 rounded-xl p-4 flex-1">
              <p className="text-2xl font-bold">{val}</p>
              <p className="text-indigo-200 text-sm">{label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Right Panel */}
      <div className="flex-1 flex items-center justify-center p-6 bg-slate-50">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
              <Briefcase size={16} className="text-white" />
            </div>
            <span className="font-bold text-slate-900">InternHub</span>
          </div>

          <h2 className="text-2xl font-bold text-slate-900 mb-1">Welcome back</h2>
          <p className="text-slate-500 mb-6">Sign in to your account</p>

          {/* Role Selector */}
          <div className="grid grid-cols-2 gap-2 mb-6 p-1 bg-slate-100 rounded-xl">
            {['student', 'admin'].map((role) => (
              <button
                key={role}
                type="button"
                onClick={() => setForm({ ...form, role })}
                className={`py-2.5 px-3 rounded-lg text-sm font-medium transition-all ${
                  form.role === role
                    ? 'bg-white text-indigo-600 shadow-sm'
                    : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                {role === 'student' ? '🎓 Student' : '🏢 Employer'}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">Email address</label>
              <div className="relative">
                <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  className="input pl-9"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </div>
            </div>
            <div>
              <label className="label">Password</label>
              <div className="relative">
                <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type={showPass ? 'text' : 'password'}
                  className="input pl-9 pr-10"
                  placeholder="••••••••"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  onClick={() => setShowPass(!showPass)}
                >
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full py-2.5 mt-2"
            >
              {loading
                ? 'Signing in…'
                : `Sign in as ${form.role === 'admin' ? 'Employer' : 'Student'}`}
            </button>
          </form>

          <p className="text-center text-sm text-slate-500 mt-6">
            Don't have an account?{' '}
            <Link to="/register" className="text-indigo-600 font-medium hover:underline">
              Create one
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}