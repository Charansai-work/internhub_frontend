import { useEffect, useState } from 'react'
import { getEmployerSubmissions, reviewSubmission } from '../../services/api'

import Badge from '../../components/common/Badge'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import EmptyState from '../../components/common/EmptyState'
import Modal from '../../components/common/Modal'
import toast from 'react-hot-toast'
import { FileText, Eye, ExternalLink } from 'lucide-react'

export default function AdminSubmissions() {
  const [submissions, setSubmissions] = useState([])
  const [loading, setLoading] = useState(true)
  const [viewSub, setViewSub] = useState(null)
  const [review, setReview] = useState({
    status: 'reviewed',
    adminReview: '',
    score: ''
  })
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    fetchSubmissions()
  }, [])

  const fetchSubmissions = async () => {
    try {
      const res = await getEmployerSubmissions()
      setSubmissions(res.data.submissions || [])
    } catch (err) {
      console.error(err)
      toast.error('Failed to load submissions')
    } finally {
      setLoading(false)
    }
  }

  const openReview = (sub) => {
    setViewSub(sub)
    setReview({
      status: sub.status === 'submitted' ? 'reviewed' : sub.status,
      adminReview: sub.adminReview || '',
      score: sub.score || ''
    })
  }

  const handleReview = async () => {
    setSaving(true)

    try {
      await reviewSubmission(viewSub._id, review)

      setSubmissions(prev =>
        prev.map(s =>
          s._id === viewSub._id ? { ...s, ...review } : s
        )
      )

      toast.success('Review saved')
      setViewSub(null)

    } catch (err) {
      console.error(err)
      toast.error('Failed to save review')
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
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Submissions</h1>
        <p className="text-slate-500 text-sm">{submissions.length} total</p>
      </div>

      {submissions.length === 0 ? (
        <EmptyState
          icon={<FileText size={28} />}
          title="No submissions yet"
          description="Student submissions will appear here."
        />
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-4 py-3 text-left">Student</th>
                <th className="px-4 py-3 text-left">Task</th>
                <th className="px-4 py-3 text-left">Submitted</th>
                <th className="px-4 py-3 text-left">Status</th>
                <th className="px-4 py-3 text-left">Score</th>
                <th className="px-4 py-3 text-left">Actions</th>
              </tr>
            </thead>

            <tbody>
              {submissions.map(sub => (
                <tr key={sub._id} className="border-b">
                  <td className="px-4 py-3">
                    <p className="font-medium">{sub.userId?.name}</p>
                    <p className="text-xs text-slate-400">{sub.userId?.email}</p>
                  </td>

                  <td className="px-4 py-3">{sub.taskId?.title}</td>

                  <td className="px-4 py-3">
                    {new Date(sub.createdAt).toLocaleDateString()}
                  </td>

                  <td className="px-4 py-3">
                    <Badge status={sub.status} />
                  </td>

                  <td className="px-4 py-3">
                    {sub.score != null ? `${sub.score}/100` : '-'}
                  </td>

                  <td className="px-4 py-3">
                    <button onClick={() => openReview(sub)}>
                      <Eye size={15} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* REVIEW MODAL */}
      <Modal
        isOpen={!!viewSub}
        onClose={() => setViewSub(null)}
        title="Review Submission"
      >
        {viewSub && (
          <div className="space-y-4">

            <p className="font-medium">{viewSub.userId?.name}</p>
            <p className="text-sm text-slate-400">{viewSub.taskId?.title}</p>

            {viewSub.fileUrl && (
              <a href={viewSub.fileUrl} target="_blank" rel="noreferrer">
                View File
              </a>
            )}

            <select
              className="input"
              value={review.status}
              onChange={e => setReview({ ...review, status: e.target.value })}
            >
              <option value="reviewed">Reviewed</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>

            <input
              type="number"
              className="input"
              placeholder="Score"
              value={review.score}
              onChange={e => setReview({ ...review, score: e.target.value })}
            />

            <textarea
              className="input"
              placeholder="Review"
              value={review.adminReview}
              onChange={e => setReview({ ...review, adminReview: e.target.value })}
            />

            <button onClick={handleReview} className="btn-primary w-full">
              {saving ? 'Saving...' : 'Submit Review'}
            </button>

          </div>
        )}
      </Modal>
    </div>
  )
}