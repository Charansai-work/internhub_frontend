import { useEffect, useState } from 'react'
import { getEmployerFeedback, giveFeedback, getEmployerApplications, getInternships } from '../../services/api'

import Modal from '../../components/common/Modal'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import EmptyState from '../../components/common/EmptyState'
import toast from 'react-hot-toast'
import { MessageSquare, Plus, Star } from 'lucide-react'

const EMPTY = { userId: '', internshipId: '', message: '', rating: 5, category: 'overall' }

const StarRating = ({ value, onChange }) => (
  <div className="flex gap-1">
    {[1, 2, 3, 4, 5].map(n => (
      <button key={n} type="button" onClick={() => onChange(n)}>
        <Star size={22} className={n <= value ? 'fill-amber-400 text-amber-400' : 'text-slate-300'} />
      </button>
    ))}
  </div>
)

export default function AdminFeedback() {
  const [feedback, setFeedback] = useState([])
  const [students, setStudents] = useState([])
  const [internships, setInternships] = useState([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [form, setForm] = useState(EMPTY)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    Promise.all([
      getEmployerFeedback(),
      getEmployerApplications(),
      getInternships()
    ])
      .then(([fbRes, appsRes, intRes]) => {
        setFeedback(fbRes.data.feedback || [])

        const accepted = (appsRes.data.applications || []).filter(a => a.status === 'accepted')

        const unique = [
          ...new Map(accepted.map(a => [a.userId._id, a.userId])).values()
        ]

        setStudents(unique)
        setInternships(intRes.data.internships || [])
      })
      .catch(() => toast.error('Failed to load'))
      .finally(() => setLoading(false))
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!form.userId || !form.internshipId || !form.message) {
      return toast.error('Fill all fields')
    }

    setSaving(true)

    try {
      const res = await giveFeedback(form)
      setFeedback([res.data.feedback, ...feedback])
      toast.success('Feedback given')
      setModalOpen(false)
      setForm(EMPTY)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  return (
    <div className="space-y-5 animate-fade-in">

      <div className="flex justify-between">
        <div>
          <h1 className="text-2xl font-bold">Feedback</h1>
          <p className="text-sm text-slate-500">{feedback.length} given</p>
        </div>

        <button onClick={() => setModalOpen(true)} className="btn-primary flex gap-2">
          <Plus size={16} /> Give Feedback
        </button>
      </div>

      {feedback.length === 0 ? (
        <EmptyState title="No feedback yet" description="Provide feedback to interns" />
      ) : (
        <div className="grid gap-4">
          {feedback.map(fb => (
            <div key={fb._id} className="card p-4">
              <p className="font-medium">{fb.userId?.name}</p>
              <p className="text-sm text-slate-400">{fb.internshipId?.title}</p>
              <p className="text-sm mt-2">{fb.message}</p>
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Give Feedback">
        <form onSubmit={handleSubmit} className="space-y-4">

          <select className="input" value={form.userId} onChange={e => setForm({ ...form, userId: e.target.value })}>
            <option value="">Select student</option>
            {students.map(s => (
              <option key={s._id} value={s._id}>{s.name}</option>
            ))}
          </select>

          <select className="input" value={form.internshipId} onChange={e => setForm({ ...form, internshipId: e.target.value })}>
            <option value="">Select internship</option>
            {internships.map(i => (
              <option key={i._id} value={i._id}>{i.title}</option>
            ))}
          </select>

          <textarea
            className="input"
            placeholder="Feedback"
            value={form.message}
            onChange={e => setForm({ ...form, message: e.target.value })}
          />

          <button className="btn-primary w-full">
            {saving ? 'Saving...' : 'Submit'}
          </button>

        </form>
      </Modal>
    </div>
  )
}