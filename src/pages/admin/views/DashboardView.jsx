import { useRef, useState } from 'react'
import {
  FolderKanban, Code2, Award, MessageSquare, FileText,
  Download, MousePointerClick, Users, ExternalLink, DatabaseBackup, Upload
} from 'lucide-react'
import { AreaChart, Area, ResponsiveContainer, Tooltip, XAxis } from 'recharts'
import toast from 'react-hot-toast'
import { fetchPortfolio, restorePortfolioBackup } from '../../../api'

function StatCard({ icon: Icon, label, value, color, trend, onClick }) {
  const interactive = typeof onClick === 'function'
  const baseClass = `admin-card flex items-center gap-4 text-left w-full ${
    interactive ? 'hover:border-primary-500/50 transition-colors cursor-pointer' : ''
  }`
  const content = (
    <>
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${color}`}>
        <Icon className="w-6 h-6 text-white" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-2xl font-bold text-white">{value ?? '—'}</div>
        <div className="text-slate-400 text-sm truncate">{label}</div>
      </div>
      {trend && <div className="text-green-400 text-xs font-medium">↑ {trend}</div>}
    </>
  )
  if (interactive) {
    return (
      <button type="button" onClick={onClick} className={baseClass}>
        {content}
      </button>
    )
  }
  return <div className={baseClass}>{content}</div>
}

export default function DashboardView({ stats, onNavigateTab, onRefresh }) {
  const [exporting, setExporting] = useState(false)
  const [restoring, setRestoring] = useState(false)
  const restoreInputRef = useRef(null)
  const topProjects = stats?.top_projects || []
  const desktopVisits = stats?.device_breakdown?.desktop ?? 0
  const mobileVisits = stats?.device_breakdown?.mobile ?? 0
  const totalDev = desktopVisits + mobileVisits

  const handleRestoreFile = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    if (!confirm('Restore portfolio singletons & items from this JSON backup?')) return
    setRestoring(true)
    try {
      const text = await file.text()
      const parsed = JSON.parse(text)
      const { data } = await restorePortfolioBackup(parsed)
      toast.success(`Restored (${data?.created ?? 0} created, ${data?.updated ?? 0} updated)`)
      onRefresh?.()
    } catch (err) {
      toast.error(err?.response?.data?.detail || 'Invalid or failed JSON restore')
    } finally {
      setRestoring(false)
    }
  }

  const handleExportBackup = async () => {
    setExporting(true)
    try {
      const { data } = await fetchPortfolio()
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `fuzail-portfolio-backup-${new Date().toISOString().slice(0, 10)}.json`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
      toast.success('Portfolio JSON backup downloaded')
    } catch {
      toast.error('Failed to export backup')
    } finally {
      setExporting(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white mb-1">Dashboard Overview</h2>
          <p className="text-slate-400 text-sm">
            Portfolio traffic, engagement conversions, and content summary.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <input
            ref={restoreInputRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={handleRestoreFile}
          />
          <button
            type="button"
            onClick={() => restoreInputRef.current?.click()}
            disabled={restoring}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs font-semibold text-slate-200 hover:text-white hover:border-primary-500/50 transition-colors disabled:opacity-50"
          >
            <Upload className="w-4 h-4 text-emerald-400" />
            <span>{restoring ? 'Restoring…' : 'JSON Restore'}</span>
          </button>
          <button
            type="button"
            onClick={handleExportBackup}
            disabled={exporting}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs font-semibold text-slate-200 hover:text-white hover:border-primary-500/50 transition-colors disabled:opacity-50"
          >
            <DatabaseBackup className="w-4 h-4 text-primary-400" />
            <span>{exporting ? 'Exporting…' : 'JSON Backup'}</span>
          </button>
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-primary-600/20 border border-primary-500/30 text-xs font-semibold text-primary-300 hover:bg-primary-600/30 transition-colors"
          >
            <span>View Live Site</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Users} label="Total Visits" value={stats?.total_visits} color="bg-sky-600" />
        <StatCard icon={Download} label="Resume Downloads" value={stats?.resume_downloads} color="bg-emerald-600" onClick={() => onNavigateTab?.('hero')} />
        <StatCard icon={MousePointerClick} label="Project Clicks" value={stats?.project_clicks} color="bg-indigo-600" onClick={() => onNavigateTab?.('projects')} />
        <StatCard icon={MessageSquare} label="Unread Messages" value={stats?.unread_messages} color="bg-rose-600" onClick={() => onNavigateTab?.('messages')} />
        <StatCard icon={FolderKanban} label="Projects" value={stats?.total_projects} color="bg-primary-600" onClick={() => onNavigateTab?.('projects')} />
        <StatCard icon={Code2} label="Skills" value={stats?.total_skills} color="bg-blue-600" onClick={() => onNavigateTab?.('skills')} />
        <StatCard icon={FileText} label="Published Blogs" value={stats?.published_blogs} color="bg-teal-600" onClick={() => onNavigateTab?.('blogs')} />
        <StatCard icon={Award} label="Certificates" value={stats?.total_certificates} color="bg-pink-600" onClick={() => onNavigateTab?.('certificates')} />
      </div>

      {/* Chart + Engagement Breakdown */}
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="admin-card lg:col-span-2">
          <h3 className="font-semibold text-white mb-4">Portfolio Views (Last 6 Months)</h3>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={stats?.chartData || []}>
              <defs>
                <linearGradient id="viewGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#38BDF8" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#38BDF8" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="month" stroke="#475569" tick={{ fill: '#94a3b8', fontSize: 12 }} />
              <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '8px', color: '#f1f5f9' }} />
              <Area type="monotone" dataKey="views" stroke="#38BDF8" fill="url(#viewGrad)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="admin-card space-y-5">
          <div>
            <h3 className="font-semibold text-white mb-3">Top Clicked Projects</h3>
            {topProjects.length > 0 ? (
              <div className="space-y-2.5">
                {topProjects.map((tp) => (
                  <div key={tp.label} className="flex items-center justify-between text-xs">
                    <span className="text-slate-300 truncate pr-2">{tp.label}</span>
                    <span className="px-2 py-0.5 rounded-full bg-primary-500/20 text-primary-300 font-mono">
                      {tp.clicks}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500">No project clicks recorded yet.</p>
            )}
          </div>

          <div className="pt-4 border-t border-slate-800">
            <h4 className="font-semibold text-white text-sm mb-2">Visitor Devices</h4>
            <div className="flex justify-between text-xs text-slate-400 mb-1.5">
              <span>Desktop ({desktopVisits})</span>
              <span>Mobile ({mobileVisits})</span>
            </div>
            <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden flex">
              <div
                className="bg-sky-500 h-full"
                style={{ width: totalDev > 0 ? `${Math.round((desktopVisits / totalDev) * 100)}%` : '50%' }}
              />
              <div
                className="bg-violet-500 h-full"
                style={{ width: totalDev > 0 ? `${Math.round((mobileVisits / totalDev) * 100)}%` : '50%' }}
              />
            </div>
          </div>

          <div className="pt-4 border-t border-slate-800 flex items-center justify-between text-xs">
            <span className="text-slate-400">Media Storage ({stats?.media_files_count ?? 0} files)</span>
            <span className="font-mono font-semibold text-slate-200">{stats?.media_storage_mb ?? 0} MB</span>
          </div>
        </div>
      </div>
    </div>
  )
}
