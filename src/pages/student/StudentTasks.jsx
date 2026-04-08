import { useEffect, useState } from 'react'
import { getMyTasks, updateTaskStatus } from '../../services/api'
import Badge from '../../components/common/Badge'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import EmptyState from '../../components/common/EmptyState'
import toast from 'react-hot-toast'
import { CheckSquare, Calendar, AlertCircle } from 'lucide-react'

export default function StudentTasks() {
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    getMyTasks()
      .then(res => setTasks(res.data.tasks))
      .catch(() => toast.error('Failed to load tasks'))
      .finally(() => setLoading(false))
  }, [])

  const changeStatus = async (id, status) => {
    try {
      await updateTaskStatus(id, { status })
      setTasks(tasks.map(t => t._id === id ? { ...t, status } : t))
      toast.success('Status updated')
    } catch { toast.error('Update failed') }
  }

  const isOverdue = (deadline) => new Date(deadline) < new Date()
  const filtered = filter === 'all' ? tasks : tasks.filter(t => t.status === filter)

  if (loading) return <div className="flex justify-center py-20"><LoadingSpinner size="lg" /></div>

  return (
    <div className="space-y-5 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">My Tasks</h1>
        <p className="text-slate-500 text-sm">{tasks.length} assigned</p>
      </div>

      <div className="flex gap-2 flex-wrap">
        {['all', 'pending', 'in-progress', 'completed'].map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium capitalize transition-colors ${filter === f ? 'bg-indigo-600 text-white' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'}`}>
            {f.replace('-', ' ')}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={<CheckSquare size={28} />} title="No tasks" description="Tasks assigned to you will appear here." />
      ) : (
        <div className="space-y-3">
          {filtered.map(task => {
            const overdue = isOverdue(task.deadline) && task.status !== 'completed'
            return (
              <div key={task._id} className={`card p-5 hover:shadow-sm transition-shadow ${overdue ? 'border-red-100' : ''}`}>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold text-slate-900">{task.title}</h3>
                      {overdue && <AlertCircle size={14} className="text-red-500 flex-shrink-0" />}
                    </div>
                    <p className="text-sm text-slate-500 mb-3">{task.description}</p>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400">
                      <span className="flex items-center gap-1">
                        <Calendar size={11} />
                        <span className={overdue ? 'text-red-500 font-medium' : ''}>
                          Due {new Date(task.deadline).toLocaleDateString()}
                        </span>
                      </span>
                      <Badge status={task.priority} />
                      <span className="text-indigo-500">{task.points} pts</span>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <Badge status={task.status} />
                    {task.status !== 'completed' && (
                      <select
                        className="text-xs border border-slate-200 rounded-lg px-2 py-1 text-slate-600 focus:outline-none focus:ring-1 focus:ring-indigo-400"
                        value={task.status}
                        onChange={e => changeStatus(task._id, e.target.value)}
                      >
                        <option value="pending">Pending</option>
                        <option value="in-progress">In Progress</option>
                        <option value="completed">Completed</option>
                      </select>
                    )}
                  </div>
                </div>
                <div className="mt-3 pt-3 border-t border-slate-50 text-xs text-slate-400">
                  Assigned by {task.assignedBy?.name} · {task.internshipId?.title}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
