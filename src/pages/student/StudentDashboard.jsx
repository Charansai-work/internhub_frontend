import { useEffect, useState } from 'react'
import { getStudentDashboard } from '../../services/api'
import StatCard from '../../components/common/StatCard'
import Badge from '../../components/common/Badge'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import { Briefcase, CheckSquare, Star, FileText, Upload, TrendingUp } from 'lucide-react'

export default function StudentDashboard() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getStudentDashboard()
      .then(res => setData(res.data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="flex justify-center py-20"><LoadingSpinner size="lg" /></div>

  const { stats, recentApplications = [], recentTasks = [], recentFeedback = [] } = data || {}

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">My Dashboard</h1>
        <p className="text-slate-500 text-sm mt-1">Track your internship progress</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        <StatCard icon={<Briefcase size={22} />} label="Applications" value={stats?.totalApplications} color="indigo" sub={`${stats?.acceptedApplications} accepted`} />
        <StatCard icon={<CheckSquare size={22} />} label="Tasks Completed" value={`${stats?.completedTasks}/${stats?.totalTasks}`} color="green" />
        <StatCard icon={<TrendingUp size={22} />} label="Completion %" value={`${stats?.completionPercent}%`} color="sky" />
        <StatCard icon={<Upload size={22} />} label="Submissions" value={stats?.totalSubmissions} color="purple" />
        <StatCard icon={<Star size={22} />} label="Avg Rating" value={stats?.avgRating || '—'} color="amber" sub={`${stats?.feedbackCount} reviews`} />
        <StatCard icon={<FileText size={22} />} label="Pending Apps" value={stats?.pendingApplications} color="red" />
      </div>

      {/* Progress bar */}
      {stats?.totalTasks > 0 && (
        <div className="card p-5">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm font-medium text-slate-700">Overall Task Completion</p>
            <p className="text-sm font-bold text-indigo-600">{stats?.completionPercent}%</p>
          </div>
          <div className="w-full bg-slate-100 rounded-full h-3">
            <div
              className="bg-indigo-600 h-3 rounded-full transition-all duration-700"
              style={{ width: `${stats?.completionPercent}%` }}
            />
          </div>
          <p className="text-xs text-slate-400 mt-2">{stats?.completedTasks} of {stats?.totalTasks} tasks completed</p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Applications */}
        <div className="card p-5">
          <h2 className="font-semibold text-slate-800 mb-4">Recent Applications</h2>
          {recentApplications.length === 0 ? (
            <p className="text-sm text-slate-400 py-4 text-center">No applications yet</p>
          ) : recentApplications.map(app => (
            <div key={app._id} className="flex items-center justify-between py-2 border-b border-slate-50 last:border-0">
              <div>
                <p className="text-sm font-medium text-slate-800 truncate max-w-[120px]">{app.internshipId?.title}</p>
                <p className="text-xs text-slate-400">{app.internshipId?.domain}</p>
              </div>
              <Badge status={app.status} />
            </div>
          ))}
        </div>

        {/* Recent Tasks */}
        <div className="card p-5">
          <h2 className="font-semibold text-slate-800 mb-4">Recent Tasks</h2>
          {recentTasks.length === 0 ? (
            <p className="text-sm text-slate-400 py-4 text-center">No tasks assigned yet</p>
          ) : recentTasks.map(task => (
            <div key={task._id} className="flex items-center justify-between py-2 border-b border-slate-50 last:border-0">
              <p className="text-sm font-medium text-slate-800 truncate max-w-[140px]">{task.title}</p>
              <Badge status={task.status} />
            </div>
          ))}
        </div>

        {/* Recent Feedback */}
        <div className="card p-5">
          <h2 className="font-semibold text-slate-800 mb-4">Recent Feedback</h2>
          {recentFeedback.length === 0 ? (
            <p className="text-sm text-slate-400 py-4 text-center">No feedback yet</p>
          ) : recentFeedback.map(fb => (
            <div key={fb._id} className="py-2 border-b border-slate-50 last:border-0">
              <div className="flex items-center gap-1 mb-1">
                {[...Array(fb.rating)].map((_, i) => <Star key={i} size={12} className="fill-amber-400 text-amber-400" />)}
              </div>
              <p className="text-xs text-slate-500 line-clamp-2">{fb.message}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
