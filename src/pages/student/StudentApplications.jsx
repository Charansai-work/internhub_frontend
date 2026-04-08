import { useEffect, useState } from 'react'
import { getMyApplications } from '../../services/api'
import Badge from '../../components/common/Badge'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import EmptyState from '../../components/common/EmptyState'
import { FileText, Clock, Calendar } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function StudentApplications() {
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getMyApplications()
      .then(res => setApplications(res.data.applications))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="flex justify-center py-20"><LoadingSpinner size="lg" /></div>

  return (
    <div className="space-y-5 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">My Applications</h1>
        <p className="text-slate-500 text-sm">{applications.length} total</p>
      </div>

      {applications.length === 0 ? (
        <EmptyState icon={<FileText size={28} />} title="No applications yet"
          description="Browse internships and apply to get started."
          action={<Link to="/student/internships" className="btn-primary">Browse Internships</Link>} />
      ) : (
        <div className="space-y-3">
          {applications.map(app => (
            <div key={app._id} className="card p-5 hover:shadow-sm transition-shadow">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h3 className="font-semibold text-slate-900">{app.internshipId?.title}</h3>
                  <div className="flex flex-wrap items-center gap-3 mt-1 text-xs text-slate-400">
                    <span className="text-indigo-600 font-medium">{app.internshipId?.domain}</span>
                    <span className="flex items-center gap-1"><Clock size={11} />{app.internshipId?.duration}</span>
                    <span className="flex items-center gap-1"><Calendar size={11} />
                      Applied {new Date(app.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
                <Badge status={app.status} />
              </div>
              {app.adminNote && (
                <div className="mt-3 bg-slate-50 rounded-lg p-3">
                  <p className="text-xs text-slate-400 mb-1">Admin note</p>
                  <p className="text-sm text-slate-700">{app.adminNote}</p>
                </div>
              )}
              {app.coverLetter && (
                <details className="mt-3">
                  <summary className="text-xs text-indigo-600 cursor-pointer hover:underline">View cover letter</summary>
                  <p className="text-sm text-slate-600 mt-2 bg-slate-50 p-3 rounded-lg">{app.coverLetter}</p>
                </details>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
