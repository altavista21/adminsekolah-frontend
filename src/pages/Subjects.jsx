import { useEffect, useState, useCallback } from 'react'
import { Plus, Pencil, Trash2, Search, Clock } from 'lucide-react'
import { api } from '../api/client'
import Modal, { Field, Input, Select, Btn } from '../components/Modal'

const EMPTY = { code: '', name: '', description: '', credit_hours: 2, grade: 10 }

const SUBJECT_COLORS = ['#f0a500', '#60a5fa', '#34d399', '#c084fc', '#f472b6', '#fb923c']

export default function Subjects() {
  const [data, setData] = useState([])
  const [meta, setMeta] = useState({})
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [modal, setModal] = useState(null)
  const [selected, setSelected] = useState(null)
  const [form, setForm] = useState(EMPTY)
  const [saving, setSaving] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await api.getSubjects({ limit: 100, search })
      setData(res.data || [])
      setMeta(res.meta || {})
    } catch (e) { console.error(e) }
    finally { setLoading(false) }
  }, [search])

  useEffect(() => { load() }, [load])

  const openAdd = () => { setForm(EMPTY); setSelected(null); setModal('add') }
  const openEdit = (row) => { setForm({ ...row }); setSelected(row); setModal('edit') }
  const openDelete = (row) => { setSelected(row); setModal('delete') }
  const close = () => { setModal(null); setSelected(null) }

  const handleSave = async () => {
    setSaving(true)
    try {
      const payload = { ...form, grade: parseInt(form.grade), credit_hours: parseInt(form.credit_hours) }
      if (modal === 'add') await api.createSubject(payload)
      else await api.updateSubject(selected.id, payload)
      close(); load()
    } catch (e) { alert(e.message) }
    finally { setSaving(false) }
  }

  const handleDelete = async () => {
    setSaving(true)
    try {
      await api.deleteSubject(selected.id)
      close(); load()
    } catch (e) { alert(e.message) }
    finally { setSaving(false) }
  }

  const f = (k, v) => setForm(p => ({ ...p, [k]: v }))

  return (
    <div style={{ maxWidth: 1000 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 24, marginBottom: 2 }}>Mata Pelajaran</h1>
          <p style={{ color: 'var(--text-2)', fontSize: 13 }}>{data.length} mata pelajaran</p>
        </div>
        <Btn onClick={openAdd} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <Plus size={16} /> Tambah Mapel
        </Btn>
      </div>

      <div style={{ position: 'relative', marginBottom: 20 }}>
        <Search size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-3)' }} />
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Cari mata pelajaran..."
          style={{
            width: '100%', maxWidth: 320, padding: '9px 12px 9px 36px',
            background: 'var(--navy-2)', border: '1px solid var(--border)',
            borderRadius: 'var(--radius-sm)', color: 'var(--text)', outline: 'none'
          }}
        />
      </div>

      {loading ? (
        <p style={{ color: 'var(--text-3)' }}>Memuat...</p>
      ) : data.length === 0 ? (
        <div style={{ background: 'var(--navy-2)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: 40, textAlign: 'center', color: 'var(--text-3)' }}>
          Belum ada mata pelajaran.
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 14 }}>
          {data.map((sub, i) => {
            const color = SUBJECT_COLORS[i % SUBJECT_COLORS.length]
            return (
              <div key={sub.id} style={{
                background: 'var(--navy-2)', border: '1px solid var(--border)',
                borderRadius: 'var(--radius)', padding: '18px',
                animation: `fadeIn 0.3s ease ${i * 0.05}s both`,
                transition: 'border-color 0.15s, transform 0.15s',
                borderLeft: `3px solid ${color}`,
              }}
                onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-2px)'}
                onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div style={{
                    background: `${color}18`, color, padding: '2px 8px',
                    borderRadius: 6, fontSize: 11, fontWeight: 700,
                    letterSpacing: '0.05em', marginBottom: 8
                  }}>
                    {sub.code}
                  </div>
                  <div style={{ display: 'flex', gap: 4 }}>
                    <button onClick={() => openEdit(sub)} style={{ background: 'var(--navy-3)', border: 'none', color: 'var(--text-2)', padding: 5, borderRadius: 5, cursor: 'pointer', display: 'flex' }}><Pencil size={12} /></button>
                    <button onClick={() => openDelete(sub)} style={{ background: 'rgba(239,68,68,0.1)', border: 'none', color: 'var(--red)', padding: 5, borderRadius: 5, cursor: 'pointer', display: 'flex' }}><Trash2 size={12} /></button>
                  </div>
                </div>
                <div style={{ fontWeight: 600, fontSize: 15, marginBottom: 4 }}>{sub.name}</div>
                {sub.description && <div style={{ fontSize: 12, color: 'var(--text-3)', marginBottom: 10, lineHeight: 1.4 }}>{sub.description}</div>}
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--text-3)', paddingTop: 10, borderTop: '1px solid var(--border)' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    <Clock size={11} />{sub.credit_hours} jam/minggu
                  </span>
                  {sub.grade > 0 && <span>Kelas {sub.grade}</span>}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {(modal === 'add' || modal === 'edit') && (
        <Modal title={modal === 'add' ? 'Tambah Mata Pelajaran' : 'Edit Mata Pelajaran'} onClose={close}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 12px' }}>
            <Field label="Kode" required><Input value={form.code} onChange={e => f('code', e.target.value)} placeholder="MTK-10" /></Field>
            <Field label="Tingkat">
              <Select value={form.grade} onChange={e => f('grade', e.target.value)}>
                <option value="0">Semua</option>
                {Array.from({ length: 12 }, (_, i) => i + 1).map(g => (
                  <option key={g} value={g}>Kelas {g}</option>
                ))}
              </Select>
            </Field>
          </div>
          <Field label="Nama Mata Pelajaran" required>
            <Input value={form.name} onChange={e => f('name', e.target.value)} placeholder="Matematika" />
          </Field>
          <Field label="Deskripsi">
            <Input value={form.description} onChange={e => f('description', e.target.value)} placeholder="Deskripsi singkat..." />
          </Field>
          <Field label="Jam per Minggu">
            <Input type="number" value={form.credit_hours} onChange={e => f('credit_hours', e.target.value)} min="1" max="10" />
          </Field>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 8 }}>
            <Btn variant="secondary" onClick={close}>Batal</Btn>
            <Btn onClick={handleSave} disabled={saving}>{saving ? 'Menyimpan...' : 'Simpan'}</Btn>
          </div>
        </Modal>
      )}

      {modal === 'delete' && (
        <Modal title="Hapus Mata Pelajaran" onClose={close} width={380}>
          <p style={{ color: 'var(--text-2)', marginBottom: 20 }}>
            Yakin hapus <strong style={{ color: 'var(--text)' }}>{selected?.name}</strong>?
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
