import { useEffect, useState, useCallback } from 'react'
import { Plus, Pencil, Trash2, Users } from 'lucide-react'
import { api } from '../api/client'
import Modal, { Field, Input, Select, Btn } from '../components/Modal'

const EMPTY = { name: '', grade: 10, section: '', academic_year: '2024/2025', capacity: 32 }

export default function Classes() {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(null)
  const [selected, setSelected] = useState(null)
  const [form, setForm] = useState(EMPTY)
  const [saving, setSaving] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await api.getClasses({ limit: 100 })
      setData(res.data || [])
    } catch (e) { console.error(e) }
    finally { setLoading(false) }
  }, [])

  useEffect(() => { load() }, [load])

  const openAdd = () => { setForm(EMPTY); setSelected(null); setModal('add') }
  const openEdit = (row) => { setForm({ ...row, homeroom_teacher_id: row.homeroom_teacher_id || '' }); setSelected(row); setModal('edit') }
  const openDelete = (row) => { setSelected(row); setModal('delete') }
  const close = () => { setModal(null); setSelected(null) }

  const handleSave = async () => {
    setSaving(true)
    try {
      const payload = { ...form, grade: parseInt(form.grade), capacity: parseInt(form.capacity) }
      if (modal === 'add') await api.createClass(payload)
      else await api.updateClass(selected.id, payload)
      close(); load()
    } catch (e) { alert(e.message) }
    finally { setSaving(false) }
  }

  const handleDelete = async () => {
    setSaving(true)
    try {
      await api.deleteClass(selected.id)
      close(); load()
    } catch (e) { alert(e.message) }
    finally { setSaving(false) }
  }

  const f = (k, v) => setForm(p => ({ ...p, [k]: v }))

  // Group by grade
  const grouped = data.reduce((acc, cls) => {
    const key = `Kelas ${cls.grade}`
    if (!acc[key]) acc[key] = []
    acc[key].push(cls)
    return acc
  }, {})

  return (
    <div style={{ maxWidth: 1000 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 24, marginBottom: 2 }}>Kelas</h1>
          <p style={{ color: 'var(--text-2)', fontSize: 13 }}>{data.length} kelas terdaftar</p>
        </div>
        <Btn onClick={openAdd} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <Plus size={16} /> Tambah Kelas
        </Btn>
      </div>

      {loading ? (
        <p style={{ color: 'var(--text-3)' }}>Memuat...</p>
      ) : data.length === 0 ? (
        <div style={{ background: 'var(--navy-2)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: 40, textAlign: 'center', color: 'var(--text-3)' }}>
          Belum ada kelas. Klik "Tambah Kelas" untuk memulai.
        </div>
      ) : Object.entries(grouped).sort(([a], [b]) => a.localeCompare(b)).map(([grade, classes]) => (
        <div key={grade} style={{ marginBottom: 28 }}>
          <h3 style={{ fontSize: 13, fontWeight: 600, color: 'var(--amber)', letterSpacing: '0.08em', marginBottom: 12, fontFamily: 'DM Sans' }}>
            {grade.toUpperCase()}
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 12 }}>
            {classes.map((cls, i) => (
              <div key={cls.id} style={{
                background: 'var(--navy-2)', border: '1px solid var(--border)',
                borderRadius: 'var(--radius)', padding: '16px',
                animation: `fadeIn 0.3s ease ${i * 0.06}s both`,
                transition: 'border-color 0.15s, transform 0.15s',
              }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(240,165,0,0.3)'; e.currentTarget.style.transform = 'translateY(-2px)' }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.transform = 'translateY(0)' }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 16 }}>{cls.name}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-3)', marginTop: 2 }}>{cls.academic_year}</div>
                  </div>
                  <div style={{ display: 'flex', gap: 4 }}>
                    <button onClick={() => openEdit(cls)} style={{ background: 'var(--navy-3)', border: 'none', color: 'var(--text-2)', padding: 6, borderRadius: 6, cursor: 'pointer', display: 'flex' }}><Pencil size={13} /></button>
                    <button onClick={() => openDelete(cls)} style={{ background: 'rgba(239,68,68,0.1)', border: 'none', color: 'var(--red)', padding: 6, borderRadius: 6, cursor: 'pointer', display: 'flex' }}><Trash2 size={13} /></button>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--text-2)' }}>
                  <Users size={13} />
                  <span>{cls.student_count ?? 0} / {cls.capacity} siswa</span>
                </div>
                {/* Progress bar */}
                <div style={{ marginTop: 8, height: 4, background: 'var(--navy-3)', borderRadius: 2, overflow: 'hidden' }}>
                  <div style={{
                    height: '100%', borderRadius: 2,
                    width: `${Math.min(100, ((cls.student_count ?? 0) / cls.capacity) * 100)}%`,
                    background: (cls.student_count ?? 0) >= cls.capacity ? 'var(--red)' : 'var(--amber)',
                    transition: 'width 0.5s ease'
                  }} />
                </div>
                {cls.homeroom?.full_name && (
                  <div style={{ marginTop: 10, fontSize: 11, color: 'var(--text-3)', paddingTop: 10, borderTop: '1px solid var(--border)' }}>
                    Wali: {cls.homeroom.full_name}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      ))}

      {(modal === 'add' || modal === 'edit') && (
        <Modal title={modal === 'add' ? 'Tambah Kelas' : 'Edit Kelas'} onClose={close}>
          <Field label="Nama Kelas" required><Input value={form.name} onChange={e => f('name', e.target.value)} placeholder="X IPA 1" /></Field>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 12px' }}>
            <Field label="Tingkat" required>
              <Select value={form.grade} onChange={e => f('grade', e.target.value)}>
                {Array.from({ length: 12 }, (_, i) => i + 1).map(g => (
                  <option key={g} value={g}>Kelas {g}</option>
                ))}
              </Select>
            </Field>
            <Field label="Seksi"><Input value={form.section} onChange={e => f('section', e.target.value)} placeholder="A" /></Field>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 12px' }}>
            <Field label="Tahun Ajaran" required><Input value={form.academic_year} onChange={e => f('academic_year', e.target.value)} placeholder="2024/2025" /></Field>
            <Field label="Kapasitas"><Input type="number" value={form.capacity} onChange={e => f('capacity', e.target.value)} /></Field>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 8 }}>
            <Btn variant="secondary" onClick={close}>Batal</Btn>
            <Btn onClick={handleSave} disabled={saving}>{saving ? 'Menyimpan...' : 'Simpan'}</Btn>
          </div>
        </Modal>
      )}

      {modal === 'delete' && (
        <Modal title="Hapus Kelas" onClose={close} width={380}>
          <p style={{ color: 'var(--text-2)', marginBottom: 20 }}>
            Yakin hapus kelas <strong style={{ color: 'var(--text)' }}>{selected?.name}</strong>? Pastikan tidak ada siswa di kelas ini.
          </p>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <Btn variant="secondary" onClick={close}>Batal</Btn>
            <Btn variant="danger" onClick={handleDelete} disabled={saving}>{saving ? 'Menghapus...' : 'Hapus'}</Btn>
          </div>
        </Modal>
      )}
    </div>
  )
}
