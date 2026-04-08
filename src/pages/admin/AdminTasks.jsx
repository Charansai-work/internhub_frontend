import { useEffect, useState } from 'react'
import {
  getEmployerTasks,
  createTask,
  updateTask,
  deleteTask,
  getEmployerApplications,
  getInternships
} from '../../services/api'

import Modal from '../../components/common/Modal'
import Badge from '../../components/common/Badge'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import EmptyState from '../../components/common/EmptyState'
import toast from 'react-hot-toast'
import { Plus, CheckSquare, Edit2, Trash2, Calendar } from 'lucide-react'

const EMPTY = {
  title: '',
  description: '',
  deadline: '',
  priority: 'medium',
  assignedTo: '',
  internshipId: '',
  points: 10
}

export default function AdminTasks() {
  const [tasks, setTasks] = useState([])
  const [students, setStudents] = useState([])
  const [internships, setInternships] = useState([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editItem, setEditItem] = useState(null)
  const [form, setForm] = useState(EMPTY)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const [tasksRes, appsRes, intRes] = await Promise.all([
        getEmployerTasks(),
        getEmployerApplications(),
        getInternships()
      ])

      setTasks(tasksRes.data.tasks || [])

      // accepted students only
      const accepted = appsRes.data.applications.filter(a => a.status === 'accepted')

      const unique = [
        ...new Map(
          accepted.map(a => [a.userId._id, a.userId])
        ).values()
      ]

      setStudents(unique)
      setInternships(intRes.data.internships || [])

    } catch (err) {
      console.error(err)
      toast.error('Failed to load data')
    } finally {
      setLoading(false)
    }
  }

  const openCreate = () => {
    setEditItem(null)
    setForm(EMPTY)
    setModalOpen(true)
  }

  const openEdit = (t) => {
    setEditItem(t)
    setForm({
      title: t.title,
      description: t.description,
      deadline: t.deadline?.slice(0, 10),
      priority: t.priority,
      assignedTo: t.assignedTo?._id,
      internshipId: t.internshipId?._id,
      points: t.points
    })
    setModalOpen(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!form.title || !form.deadline || !form.assignedTo || !form.internshipId) {
      return toast.error('Fill required fields')
    }

    setSaving(true)

    try {
      if (editItem) {
        const res = await updateTask(editItem._id, form)

        setTasks(prev =>
          prev.map(t =>
            t._id === editItem._id ? res.data.task : t
          )
        )

        toast.success('Task updated')

      } else {
        const res = await createTask(form)

        setTasks(prev => [res.data.task, ...prev])

        toast.success('Task created')
      }

      setModalOpen(false)

    } catch (err) {
      console.error(err)
      toast.error(err.response?.data?.message || 'Error')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this task?')) return

    try {
      await deleteTask(id)

      setTasks(prev => prev.filter(t => t._id !== id))

      toast.success('Deleted')

    } catch {
      toast.error('Delete failed')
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
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">Tasks</h1>
          <p className="text-sm text-slate-500">{tasks.length} assigned</p>
        </div>

        <button onClick={openCreate} className="btn-primary flex gap-2 items-center">
          <Plus size={16} /> Assign Task
        </button>
      </div>

      {tasks.length === 0 ? (
        <EmptyState
          icon={<CheckSquare size={28} />}
          title="No tasks yet"
          description="Assign tasks to your interns"
        />
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-4 py-3 text-left">Task</th>
                <th className="px-4 py-3 text-left">Assigned</th>
                <th className="px-4 py-3 text-left">Priority</th>
                <th className="px-4 py-3 text-left">Deadline</th>
                <th className="px-4 py-3 text-left">Status</th>
                <th className="px-4 py-3 text-left">Actions</th>
              </tr>
            </thead>

            <tbody>
              {tasks.map(task => (
                <tr key={task._id} className="border-b">
                  <td className="px-4 py-3">
                    <p className="font-medium">{task.title}</p>
                    <p className="text-xs text-slate-400">{task.description}</p>
                  </td>

                  <td className="px-4 py-3">{task.assignedTo?.name}</td>

                  <td className="px-4 py-3">
                    <Badge status={task.priority} />
                  </td>

                  <td className="px-4 py-3">
                    {new Date(task.deadline).toLocaleDateString()}
                  </td>

                  <td className="px-4 py-3">
                    <Badge status={task.status} />
                  </td>

                  <td className="px-4 py-3 flex gap-2">
                    <button onClick={() => openEdit(task)}>
                      <Edit2 size={14} />
                    </button>

                    <button onClick={() => handleDelete(task._id)}>
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* MODAL */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editItem ? 'Edit Task' : 'Assign Task'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">

          <input
            className="input"
            placeholder="Title"
            value={form.title}
            onChange={e => setForm({ ...form, title: e.target.value })}
          />

          <textarea
            className="input"
            placeholder="Description"
            value={form.description}
            onChange={e => setForm({ ...form, description: e.target.value })}
          />

          <input
            type="date"
            className="input"
            value={form.deadline}
            onChange={e => setForm({ ...form, deadline: e.target.value })}
          />

          <select
            className="input"
            value={form.assignedTo}
            onChange={e => setForm({ ...form, assignedTo: e.target.value })}
          >
            <option value="">Select student</option>
            {students.map(s => (
              <option key={s._id} value={s._id}>{s.name}</option>
            ))}
          </select>

          <select
            className="input"
            value={form.internshipId}
            onChange={e => setForm({ ...form, internshipId: e.target.value })}
          >
            <option value="">Select internship</option>
            {internships.map(i => (
              <option key={i._id} value={i._id}>{i.title}</option>
            ))}
          </select>

          <button className="btn-primary w-full">
            {saving ? 'Saving...' : 'Submit'}
          </button>

        </form>
      </Modal>
    </div>
  )
}