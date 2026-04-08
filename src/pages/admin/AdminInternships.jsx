import { useEffect, useState } from 'react'
import {
  getInternships, createInternship, updateInternship, deleteInternship
} from '../../services/api'
import Modal from '../../components/common/Modal'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import EmptyState from '../../components/common/EmptyState'
import toast from 'react-hot-toast'
import { Plus, Briefcase, Edit2, Trash2, Calendar, Clock } from 'lucide-react'

const EMPTY_FORM = {
  title: '', description: '', requirements: '', duration: '',
  stipend: '', domain: '', deadline: '', slots: 5, isActive: true
}

export default function AdminInternships() {
  const [internships, setInternships] = useState([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editItem, setEditItem] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [saving, setSaving] = useState(false)

  const fetchData = async () => {
    try {
      const res = await getInternships()
      setInternships(res.data.internships)
    } catch { toast.error('Failed to load internships') }
    finally { setLoading(false) }
  }

  useEffect(() => { fetchData() }, [])

  const openCreate = () => { setEditItem(null); setForm(EMPTY_FORM); setModalOpen(true) }
  const openEdit = (item) => {
    setEditItem(item)
    setForm({
      title: item.title, description: item.description,
      requirements: item.requirements, duration: item.duration,
      stipend: item.stipend, domain: item.domain,
      deadline: item.deadline?.slice(0, 10), slots: item.slots, isActive: item.isActive
    })
    setModalOpen(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.title || !form.description || !form.duration || !form.domain || !form.deadline)
      return toast.error('Please fill all required fields')
    setSaving(true)
    try {
      if (editItem) {
        const res = await updateInternship(editItem._id, form)
        setInternships(internships.map(i => i._id === editItem._id ? res.data.internship : i))
        toast.success('Internship updated')
      } else {
        const res = await createInternship(form)
        setInternships([res.data.internship, ...internships])
        toast.success('Internship created')
      }
      setModalOpen(false)
    } catch (err) { toast.error(err.response?.data?.message || 'Error saving') }
    finally { setSaving(false) }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this internship?')) return
    try {
      await deleteInternship(id)
      setInternships(internships.filter(i => i._id !== id))
      toast.success('Deleted')
    } catch { toast.error('Delete failed') }
  }

  if (loading) return <div className="flex justify-center py-20"><LoadingSpinner size="lg" /></div>

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Internships</h1>
          <p className="text-slate-500 text-sm">{internships.length} total</p>
        </div>
        <button onClick={openCreate} className="btn-primary flex items-center gap-2">
          <Plus size={16} /> New Internship
        </button>
      </div>

      {internships.length === 0 ? (
        <EmptyState icon={<Briefcase size={28} />} title="No internships yet"
          description="Create your first internship posting to start accepting applications."
          action={<button onClick={openCreate} className="btn-primary">Create Internship</button>} />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {internships.map(item => (
            <div key={item._id} className="card p-5 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="font-semibold text-slate-900">{item.title}</h3>
                  <span className="text-xs text-indigo-600 font-medium bg-indigo-50 px-2 py-0.5 rounded-full">
                    {item.domain}
                  </span>
                </div>
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${item.isActive ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'}`}>
                  {item.isActive ? 'Active' : 'Closed'}
                </span>
              </div>
              <p className="text-sm text-slate-500 mb-4 line-clamp-2">{item.description}</p>
              <div className="flex items-center gap-4 text-xs text-slate-400 mb-4">
                <span className="flex items-center gap-1"><Clock size={12} />{item.duration}</span>
                <span className="flex items-center gap-1"><Calendar size={12} />
                  {new Date(item.deadline).toLocaleDateString()}
                </span>
                <span>{item.slots} slots</span>
              </div>
              <div className="flex gap-2 pt-3 border-t border-slate-50">
                <button onClick={() => openEdit(item)} className="btn-secondary flex items-center gap-1.5 text-xs py-1.5">
                  <Edit2 size={13} /> Edit
                </button>
                <button onClick={() => handleDelete(item._id)} className="flex items-center gap-1.5 text-xs py-1.5 px-3 rounded-lg text-red-500 hover:bg-red-50 transition-colors">
                  <Trash2 size={13} /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)}
        title={editItem ? 'Edit Internship' : 'New Internship'} size="lg">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="label">Title *</label>
              <input className="input" placeholder="e.g. Frontend Developer Intern"
                value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} />
            </div>
            <div>
              <label className="label">Domain *</label>
              <input className="input" placeholder="e.g. Web Development"
                value={form.domain} onChange={e => setForm({ ...form, domain: e.target.value })} />
            </div>
            <div>
              <label className="label">Duration *</label>
              <input className="input" placeholder="e.g. 3 months"
                value={form.duration} onChange={e => setForm({ ...form, duration: e.target.value })} />
            </div>
            <div>
              <label className="label">Stipend</label>
              <input className="input" placeholder="e.g. ₹5000/month or Unpaid"
                value={form.stipend} onChange={e => setForm({ ...form, stipend: e.target.value })} />
            </div>
            <div>
              <label className="label">Slots</label>
              <input className="input" type="number" min="1"
                value={form.slots} onChange={e => setForm({ ...form, slots: e.target.value })} />
            </div>
            <div>
              <label className="label">Application Deadline *</label>
              <input className="input" type="date"
                value={form.deadline} onChange={e => setForm({ ...form, deadline: e.target.value })} />
            </div>
            <div className="flex items-center gap-2 pt-5">
              <input type="checkbox" id="isActive" checked={form.isActive}
                onChange={e => setForm({ ...form, isActive: e.target.checked })}
                className="w-4 h-4 text-indigo-600" />
              <label htmlFor="isActive" className="text-sm text-slate-700">Active (accepting applications)</label>
            </div>
            <div className="sm:col-span-2">
              <label className="label">Description *</label>
              <textarea className="input" rows={3} placeholder="Describe the internship role…"
                value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
            </div>
            <div className="sm:col-span-2">
              <label className="label">Requirements</label>
              <textarea className="input" rows={2} placeholder="Skills, qualifications needed…"
                value={form.requirements} onChange={e => setForm({ ...form, requirements: e.target.value })} />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? 'Saving…' : editItem ? 'Update' : 'Create'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
