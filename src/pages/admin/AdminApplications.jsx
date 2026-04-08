import { useEffect, useState } from 'react'
import { getEmployerApplications, updateApplicationStatus } from '../../services/api'
import Badge from '../../components/common/Badge'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import EmptyState from '../../components/common/EmptyState'
import Modal from '../../components/common/Modal'
import toast from 'react-hot-toast'
import { Users, Check, X, Eye } from 'lucide-react'

export default function AdminApplications() {
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')
  const [viewApp, setViewApp] = useState(null)
  const [note, setNote] = useState('')

  useEffect(() => {
    fetchApplications()
  }, [])

  const fetchApplications = async () => {
    try {
      const res = await getEmployerApplications()
      setApplications(res.data.applications || [])
    } catch (err) {
      console.error(err)
      toast.error('Failed to load applications')
    } finally {
      setLoading(false)
    }
  }

  const updateStatus = async (id, status) => {
    try {
      await updateApplicationStatus(id, { status, adminNote: note })

      // update UI instantly
      setApplications(prev =>
        prev.map(a =>
          a._id === id ? { ...a, status, adminNote: note } : a
        )
      )

      toast.success(`Application ${status}`)
      setViewApp(null)
      setNote('')
    } catch (err) {
      console.error(err)
      toast.error('Update failed')
    }
  }

  const filtered =
    filter === 'all'
      ? applications
      : applications.filter(a => a.status === filter)

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  return (
    <div className="space-y-5 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Applications</h1>
        <p className="text-slate-500 text-sm">{applications.length} total</p>
      </div>

      {/* Filters */}
      <div className="flex gap-2 flex-wrap">
        {['all', 'pending', 'accepted', 'rejected'].map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium capitalize ${
              filter === f
                ? 'bg-indigo-600 text-white'
                : 'bg-white text-slate-600 border border-slate-200'
            }`}
          >
            {f}{' '}
            {f === 'all'
              ? `(${applications.length})`
              : `(${applications.filter(a => a.status === f).length})`}
          </button>
        ))}
      </div>

      {/* Empty */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={<Users size={28} />}
          title="No applications"
          description="Applications will appear here."
        />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 border-b">
                  <th className="px-4 py-3 text-left">Student</th>
                  <th className="px-4 py-3 text-left">Internship</th>
                  <th className="px-4 py-3 text-left">Applied</th>
                  <th className="px-4 py-3 text-left">Status</th>
                  <th className="px-4 py-3 text-left">Actions</th>
                </tr>
              </thead>

              <tbody>
                {filtered.map(app => (
                  <tr key={app._id} className="border-b hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <p className="font-medium">{app.userId?.name}</p>
                      <p className="text-xs text-slate-400">
                        {app.userId?.email}
                      </p>
                    </td>

                    <td className="px-4 py-3">
                      {app.internshipId?.title}
                    </td>

                    <td className="px-4 py-3">
                      {new Date(app.createdAt).toLocaleDateString()}
                    </td>

                    <td className="px-4 py-3">
                      <Badge status={app.status} />
                    </td>

                    <td className="px-4 py-3 flex gap-2">
                      <button
                        onClick={() => {
                          setViewApp(app)
                          setNote(app.adminNote || '')
                        }}
                      >
                        <Eye size={16} />
                      </button>

                      {app.status !== 'accepted' && (
                        <button
                          onClick={() =>
                            updateStatus(app._id, 'accepted')
                          }
                        >
                          <Check size={16} />
                        </button>
                      )}

                      {app.status !== 'rejected' && (
                        <button
                          onClick={() =>
                            updateStatus(app._id, 'rejected')
                          }
                        >
                          <X size={16} />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal */}
      <Modal
        isOpen={!!viewApp}
        onClose={() => setViewApp(null)}
        title="Application Details"
      >
        {viewApp && (
          <div className="space-y-4">
            <div>
              <p className="font-medium">{viewApp.userId?.name}</p>
              <p className="text-sm text-slate-400">
                {viewApp.userId?.email}
              </p>
            </div>

            <div>
              <label className="label">Note</label>
              <textarea
                className="input"
                value={note}
                onChange={e => setNote(e.target.value)}
              />
            </div>

            <div className="flex justify-end gap-2">
              <button
                className="btn-danger"
                onClick={() =>
                  updateStatus(viewApp._id, 'rejected')
                }
              >
                Reject
              </button>

              <button
                className="btn-primary"
                onClick={() =>
                  updateStatus(viewApp._id, 'accepted')
                }
              >
                Accept
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}