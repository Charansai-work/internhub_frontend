import { useEffect, useState } from 'react'
import { getEmployerDashboard } from '../../services/api'

import StatCard from '../../components/common/StatCard'
import Badge from '../../components/common/Badge'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import { Briefcase, Users, CheckSquare, MessageSquare, TrendingUp } from 'lucide-react'

export default function AdminDashboard() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDashboard()
  }, [])

  const fetchDashboard = async () => {
    try {
      const res = await getEmployerDashboard()
      setData(res.data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  const { stats, recentApplications = [], recentSubmissions = [] } = data || {}

  return (
    <div className="space-y-6 animate-fade-in">

      <div>
        <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
        <p className="text-slate-500 text-sm mt-1">
          Overview of your internship program
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        <StatCard icon={<Briefcase size={22} />} label="Total Internships" value={stats?.totalInternships || 0} color="indigo" sub={`${stats?.activeInternships || 0} active`} />
        <StatCard icon={<Users size={22} />} label="Total Applications" value={stats?.totalApplications || 0} color="sky" sub={`${stats?.pendingApplications || 0} pending`} />
        <StatCard icon={<Users size={22} />} label="Accepted Interns" value={stats?.acceptedApplications || 0} color="green" />
        <StatCard icon={<CheckSquare size={22} />} label="Tasks Created" value={stats?.totalTasks || 0} color="purple" />
        <StatCard icon={<MessageSquare size={22} />} label="Feedback Given" value={stats?.feedbackGiven || 0} color="amber" />
        <StatCard icon={<TrendingUp size={22} />} label="Pending Reviews" value={stats?.pendingApplications || 0} color="red" sub="Needs attention" />
      </div>

      {/* Recent Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Applications */}
        <div className="card p-5">
          <h2 className="font-semibold mb-4">Recent Applications</h2>

          {recentApplications.length === 0 ? (
            <p className="text-sm text-slate-400 text-center py-6">
              No applications yet
            </p>
          ) : (
            recentApplications.map(app => (
              <div key={app._id} className="flex justify-between py-2 border-b">
                <div>
                  <p className="text-sm font-medium">{app.userId?.name}</p>
                  <p className="text-xs text-slate-400">{app.internshipId?.title}</p>
                </div>
                <Badge status={app.status} />
              </div>
            ))
          )}
        </div>

        {/* Submissions */}
        <div className="card p-5">
          <h2 className="font-semibold mb-4">Recent Submissions</h2>

          {recentSubmissions.length === 0 ? (
            <p className="text-sm text-slate-400 text-center py-6">
              No submissions yet
            </p>
          ) : (
            recentSubmissions.map(sub => (
              <div key={sub._id} className="flex justify-between py-2 border-b">
                <div>
                  <p className="text-sm font-medium">{sub.userId?.name}</p>
                  <p className="text-xs text-slate-400">{sub.taskId?.title}</p>
                </div>
                <Badge status={sub.status} />
              </div>
            ))
          )}
        </div>

      </div>
    </div>
  )
}