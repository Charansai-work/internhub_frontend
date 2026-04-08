import { useEffect, useState } from 'react'
import { getMySubmissions, submitTask, getMyTasks } from '../../services/api'
import Badge from '../../components/common/Badge'
import Modal from '../../components/common/Modal'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import EmptyState from '../../components/common/EmptyState'
import toast from 'react-hot-toast'
import { Upload, Plus } from 'lucide-react'

export default function StudentSubmissions() {
  const [submissions, setSubmissions] = useState([])
  const [pendingTasks, setPendingTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [form, setForm] = useState({ taskId: '', fileUrl: '', notes: '' })
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    Promise.all([getMySubmissions(), getMyTasks()])
      .then(([subRes, taskRes]) => {
        setSubmissions(subRes.data.submissions)
        const submittedTaskIds = subRes.data.submissions.map(s => s.taskId?._id)
        const pending = taskRes.data.tasks.filter(
          t => !submittedTaskIds.includes(t._id) && t.status !== 'completed'
        )
        setPendingTasks(pending)
      })
      .catch(() => toast.error('Failed to load'))
      .finally(() => setLoading(false))
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.taskId) return toast.error('Select a task')
    setSaving(true)
    try {
      const res = await submitTask(form)
      setSubmissions([res.data.submission, ...submissions])
      toast.success('Submitted successfully!')
      setModalOpen(false)
      setForm({ taskId: '', fileUrl: '', notes: '' })
    } catch (err) { toast.error(err.response?.data?.message || 'Submit failed') }
    finally { setSaving(false) }
  }

  if (loading) return <div className="flex justify-center py-20"><LoadingSpinner size="lg" /></div>

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Submissions</h1>
          <p className="text-slate-500 text-sm">{submissions.length} submitted</p>
        </div>
        {pendingTasks.length > 0 && (
          <button onClick={() => setModalOpen(true)} className="btn-primary flex items-center gap-2">
            <Plus size={16} /> Submit Work
          </button>
        )}
      </div>

      {submissions.length === 0 ? (
        <EmptyState icon={<Upload size={28} />} title="No submissions yet"
          description="Submit your completed task work here."
          action={pendingTasks.length > 0 && <button onClick={() => setModalOpen(true)} className="btn-primary">Submit Work</button>} />
      ) : (
        <div className="space-y-3">
          {submissions.map(sub => (
            <div key={sub._id} className="card p-5">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-semibold text-slate-800">{sub.taskId?.title}</h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Submitted {new Date(sub.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {sub.score != null && (
                    <span className="text-sm font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-lg">{sub.score}/100</span>
                  )}
                  <Badge status={sub.status} />
                </div>
              </div>
              {sub.notes && (
                <p className="text-sm text-slate-500 mt-2">{sub.notes}</p>
              )}
              {sub.adminReview && (
                <div className="mt-3 bg-green-50 rounded-lg p-3">
                  <p className="text-xs text-green-600 font-medium mb-1">Mentor Feedback</p>
                  <p className="text-sm text-slate-700">{sub.adminReview}</p>
                </div>
              )}
              {sub.fileUrl && (
                <a href={sub.fileUrl} target="_blank" rel="noreferrer"
                  className="text-xs text-indigo-600 hover:underline mt-2 inline-block">
                  View submission →
                </a>
              )}
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Submit Work">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Task *</label>
            <select className="input" value={form.taskId} onChange={e => setForm({ ...form, taskId: e.target.value })}>
              <option value="">Select a task</option>
              {pendingTasks.map(t => <option key={t._id} value={t._id}>{t.title}</option>)}
            </select>
          </div>
          <div>
            <label className="label">File / Link URL</label>
            <input className="input" placeholder="https://github.com/… or Google Drive link"
              value={form.fileUrl} onChange={e => setForm({ ...form, fileUrl: e.target.value })} />
          </div>
          <div>
            <label className="label">Notes</label>
            <textarea className="input" rows={3} placeholder="Any notes for the reviewer…"
              value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? 'Submitting…' : 'Submit'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
