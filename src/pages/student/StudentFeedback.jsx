import { useEffect, useState } from 'react'
import { getMyFeedback } from '../../services/api'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import EmptyState from '../../components/common/EmptyState'
import { Star, MessageSquare } from 'lucide-react'

const StarDisplay = ({ rating }) => (
  <div className="flex gap-0.5">
    {[1, 2, 3, 4, 5].map(n => (
      <Star key={n} size={14} className={n <= rating ? 'fill-amber-400 text-amber-400' : 'text-slate-200'} />
    ))}
  </div>
)

export default function StudentFeedback() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getMyFeedback()
      .then(res => setData(res.data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="flex justify-center py-20"><LoadingSpinner size="lg" /></div>

  const { feedback = [], avgRating } = data || {}

  return (
    <div className="space-y-5 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">My Feedback</h1>
        <p className="text-slate-500 text-sm">{feedback.length} evaluations received</p>
      </div>

      {/* Average Rating Card */}
      {feedback.length > 0 && (
        <div className="card p-6 flex items-center gap-6">
          <div className="text-center">
            <p className="text-5xl font-bold text-indigo-600">{avgRating}</p>
            <p className="text-xs text-slate-400 mt-1">Average Rating</p>
          </div>
          <div className="h-16 w-px bg-slate-100" />
          <div>
            <StarDisplay rating={Math.round(avgRating)} />
            <p className="text-sm text-slate-500 mt-1">Based on {feedback.length} review{feedback.length !== 1 ? 's' : ''}</p>
            {/* Rating breakdown */}
            <div className="mt-3 space-y-1">
              {[5, 4, 3, 2, 1].map(n => {
                const count = feedback.filter(f => f.rating === n).length
                const pct = feedback.length ? (count / feedback.length) * 100 : 0
                return (
                  <div key={n} className="flex items-center gap-2 text-xs">
                    <span className="w-3 text-slate-400">{n}</span>
                    <Star size={10} className="text-amber-400 fill-amber-400" />
                    <div className="w-24 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-amber-400 rounded-full" style={{ width: `${pct}%` }} />
                    </div>
                    <span className="text-slate-400">{count}</span>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      )}

      {feedback.length === 0 ? (
        <EmptyState icon={<MessageSquare size={28} />} title="No feedback yet"
          description="Your mentor will provide evaluations and ratings as you progress." />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {feedback.map(fb => (
            <div key={fb._id} className="card p-5 hover:shadow-sm transition-shadow">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <p className="font-medium text-slate-800">{fb.adminId?.name}</p>
                  <p className="text-xs text-slate-400">{fb.internshipId?.title}</p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <StarDisplay rating={fb.rating} />
                  <span className="text-xs font-semibold text-slate-700">{fb.rating}/5</span>
                </div>
              </div>
              <p className="text-sm text-slate-600 mb-3">{fb.message}</p>
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span className="capitalize bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded-full">{fb.category}</span>
                <span>{new Date(fb.createdAt).toLocaleDateString()}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
