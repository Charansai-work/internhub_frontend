import { useEffect, useState } from 'react'
import { getInternships, applyForInternship, getMyApplications } from '../../services/api'
import Modal from '../../components/common/Modal'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import EmptyState from '../../components/common/EmptyState'
import toast from 'react-hot-toast'
import { Search, Briefcase, Clock, Calendar, Users, Send } from 'lucide-react'

export default function StudentInternships() {
  const [internships, setInternships] = useState([])
  const [appliedIds, setAppliedIds] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [applyModal, setApplyModal] = useState(null)
  const [form, setForm] = useState({ coverLetter: '', resumeUrl: '' })
  const [applying, setApplying] = useState(false)

  useEffect(() => {
    Promise.all([getInternships({ active: true }), getMyApplications()])
      .then(([intRes, appRes]) => {
        setInternships(intRes.data.internships)
        setAppliedIds(appRes.data.applications.map(a => a.internshipId?._id))
      })
      .catch(() => toast.error('Failed to load'))
      .finally(() => setLoading(false))
  }, [])

  const handleApply = async (e) => {
    e.preventDefault()
    if (!form.coverLetter) return toast.error('Please write a cover letter')
    setApplying(true)
    try {
      await applyForInternship({ internshipId: applyModal._id, ...form })
      setAppliedIds([...appliedIds, applyModal._id])
      toast.success('Application submitted!')
      setApplyModal(null)
      setForm({ coverLetter: '', resumeUrl: '' })
    } catch (err) { toast.error(err.response?.data?.message || 'Apply failed') }
    finally { setApplying(false) }
  }

  const filtered = internships.filter(i =>
    i.title.toLowerCase().includes(search.toLowerCase()) ||
    i.domain.toLowerCase().includes(search.toLowerCase())
  )

  if (loading) return <div className="flex justify-center py-20"><LoadingSpinner size="lg" /></div>

  return (
    <div className="space-y-5 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Browse Internships</h1>
        <p className="text-slate-500 text-sm">{internships.length} opportunities available</p>
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input className="input pl-9" placeholder="Search by title or domain…"
          value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={<Briefcase size={28} />} title="No internships found" description="Try a different search." />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filtered.map(item => {
            const hasApplied = appliedIds.includes(item._id)
            return (
              <div key={item._id} className="card p-5 hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h3 className="font-semibold text-slate-900">{item.title}</h3>
                    <p className="text-xs text-slate-400 mt-0.5">{item.adminId?.name}</p>
                  </div>
                  <span className="text-xs text-indigo-600 font-medium bg-indigo-50 px-2 py-0.5 rounded-full">{item.domain}</span>
                </div>
                <p className="text-sm text-slate-500 mb-4 line-clamp-2">{item.description}</p>
                <div className="flex items-center gap-4 text-xs text-slate-400 mb-4">
                  <span className="flex items-center gap-1"><Clock size={12} />{item.duration}</span>
                  <span className="flex items-center gap-1"><Calendar size={12} />{new Date(item.deadline).toLocaleDateString()}</span>
                  <span className="flex items-center gap-1"><Users size={12} />{item.slots} slots</span>
                </div>
                <div className="flex items-center justify-between pt-3 border-t border-slate-50">
                  <span className="text-sm font-medium text-slate-700">{item.stipend || 'Unpaid'}</span>
                  {hasApplied ? (
                    <span className="text-xs text-green-600 font-medium bg-green-50 px-3 py-1.5 rounded-lg">✓ Applied</span>
                  ) : (
                    <button onClick={() => setApplyModal(item)}
                      className="btn-primary flex items-center gap-1.5 text-xs py-1.5">
                      <Send size={13} /> Apply
                    </button>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}

      <Modal isOpen={!!applyModal} onClose={() => setApplyModal(null)} title={`Apply – ${applyModal?.title}`}>
        <form onSubmit={handleApply} className="space-y-4">
          <div className="bg-indigo-50 rounded-lg p-3 text-sm text-indigo-700">
            <p className="font-medium">{applyModal?.title}</p>
            <p className="text-indigo-500 text-xs mt-0.5">{applyModal?.duration} · {applyModal?.stipend || 'Unpaid'}</p>
          </div>
          <div>
            <label className="label">Cover Letter *</label>
            <textarea className="input" rows={5} placeholder="Why are you interested in this internship? What makes you a great fit?"
              value={form.coverLetter} onChange={e => setForm({ ...form, coverLetter: e.target.value })} />
          </div>
          <div>
            <label className="label">Resume URL</label>
            <input className="input" placeholder="https://drive.google.com/…"
              value={form.resumeUrl} onChange={e => setForm({ ...form, resumeUrl: e.target.value })} />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setApplyModal(null)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={applying} className="btn-primary">
              {applying ? 'Submitting…' : 'Submit Application'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
