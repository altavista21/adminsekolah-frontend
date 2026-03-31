import { useEffect, useState } from 'react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import { Users, GraduationCap, School, BookOpen, TrendingUp, TrendingDown } from 'lucide-react'
import { api } from '../api/client'

const StatCard = ({ icon: Icon, label, value, sub, color = 'var(--amber)' }) => (
  <div style={{
    background: 'var(--navy-2)', border: '1px solid var(--border)',
    borderRadius: 'var(--radius)', padding: '20px',
    display: 'flex', gap: 16, alignItems: 'flex-start',
    animation: 'fadeIn 0.4s ease'
  }}>
    <div style={{
      width: 44, height: 44, borderRadius: 10,
      background: `${color}18`,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      flexShrink: 0
    }}>
      <Icon size={20} color={color} />
    </div>
    <div>
      <div style={{ fontSize: 26, fontWeight: 700, fontFamily: 'Playfair Display', lineHeight: 1.1 }}>
        {value ?? '—'}
      </div>
      <div style={{ fontSize: 13, color: 'var(--text-2)', marginTop: 2 }}>{label}</div>
      {sub && <div style={{ fontSize: 11, color: 'var(--text-3)', marginTop: 4 }}>{sub}</div>}
    </div>
  </div>
)

const GENDER_COLORS = ['#60a5fa', '#f472b6']

export default function Dashboard() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    api.getStats()
      .then(r => setStats(r.data))
      .catch(e => setError(e.message))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 300 }}>
      <div style={{
        width: 36, height: 36, border: '3px solid var(--navy-3)',
        borderTopColor: 'var(--amber)', borderRadius: '50%',
        animation: 'spin 0.8s linear infinite'
      }} />
    </div>
  )

  if (error) return (
    <div style={{
      background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)',
      borderRadius: 'var(--radius)', padding: 20, color: 'var(--red)'
    }}>
      Gagal memuat data: {error}
    </div>
  )

  const { summary, gender_distribution, top_classes } = stats

  const genderData = [
    { name: 'Laki-laki', value: gender_distribution?.male || 0 },
    { name: 'Perempuan', value: gender_distribution?.female || 0 },
  ]

  const classData = (top_classes || []).map(c => ({
    name: c.class_name,
    siswa: c.student_count
  }))

  return (
    <div style={{ maxWidth: 1000, display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Welcome */}
      <div>
        <h1 style={{ fontSize: 28, marginBottom: 4 }}>Selamat Datang 👋</h1>
        <p style={{ color: 'var(--text-2)', fontSize: 14 }}>
          Ringkasan data administrasi sekolah hari ini.
        </p>
      </div>

      {/* Stat cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: 16
      }}>
        <StatCard
          icon={Users} label="Total Siswa"
          value={summary?.total_students}
          sub={`${summary?.active_students} aktif`}
          color="var(--amber)"
        />
        <StatCard
          icon={GraduationCap} label="Total Guru"
          value={summary?.total_teachers}
          sub={`${summary?.active_teachers} aktif`}
          color="var(--green)"
        />
        <StatCard
          icon={School} label="Total Kelas"
          value={summary?.total_classes}
          color="var(--blue)"
        />
        <StatCard
          icon={BookOpen} label="Mata Pelajaran"
          value={summary?.total_subjects}
          color="#c084fc"
        />
      </div>

      {/* Charts */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16 }}>
        {/* Bar chart */}
        <div style={{
          background: 'var(--navy-2)', border: '1px solid var(--border)',
          borderRadius: 'var(--radius)', padding: 20,
          animation: 'fadeIn 0.5s ease'
        }}>
          <h3 style={{ fontSize: 15, marginBottom: 16 }}>Siswa per Kelas</h3>
          {classData.length === 0 ? (
            <p style={{ color: 'var(--text-3)', fontSize: 13 }}>Belum ada data kelas.</p>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={classData} margin={{ top: 0, right: 0, bottom: 0, left: -20 }}>
                <XAxis dataKey="name" tick={{ fill: '#8fa3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#8fa3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ background: 'var(--navy-3)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }}
                  cursor={{ fill: 'rgba(240,165,0,0.07)' }}
                />
                <Bar dataKey="siswa" fill="var(--amber)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Pie chart gender */}
        <div style={{
          background: 'var(--navy-2)', border: '1px solid var(--border)',
          borderRadius: 'var(--radius)', padding: 20,
          animation: 'fadeIn 0.6s ease'
        }}>
          <h3 style={{ fontSize: 15, marginBottom: 16 }}>Distribusi Gender Siswa</h3>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <ResponsiveContainer width={140} height={140}>
              <PieChart>
                <Pie data={genderData} cx="50%" cy="50%" innerRadius={40} outerRadius={60} dataKey="value" strokeWidth={0}>
                  {genderData.map((_, i) => (
                    <Cell key={i} fill={GENDER_COLORS[i]} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {genderData.map((d, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{ width: 10, height: 10, borderRadius: 2, background: GENDER_COLORS[i] }} />
                  <span style={{ color: 'var(--text-2)', fontSize: 13 }}>{d.name}</span>
                  <span style={{ fontWeight: 600, marginLeft: 4 }}>{d.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
