import { useEffect, useState, useCallback } from 'react'
import { Plus, Pencil, Trash2, Search, ChevronLeft, ChevronRight } from 'lucide-react'
import { api } from '../api/client'
import Modal, { Field, Input, Select, Btn } from '../components/Modal'

const EMPTY = {
  nis: '', full_name: '', gender: 'L', birth_date: '', birth_place: '',
  address: '', phone: '', parent_name: '', parent_phone: ''
}

export default function Students() {
  const [data, setData] = useState([])
  const [meta, setMeta] = useState({})
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [modal, setModal] = useState(null) // null | 'add' | 'edit' | 'delete'
  const [selected, setSelected] = useState(null)
  const [form, setForm] = useState(EMPTY)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await api.getStudents({ page, limit: 10, search })
      setData(res.data || [])
      setMeta(res.meta || {})
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }, [page, search])

  useEffect(() => { load() }, [load])

  const openAdd = () => { setForm(EMPTY); setSelected(null); setModal('add') }
  const openEdit = (row) => { setForm({ ...row, class_id: row.class_id || '' }); setSelected(row); setModal('edit') }
  const openDelete = (row) => { setSelected(row); setModal('delete') }
  const close = () => { setModal(null); setSelected(null); setSaving(false) }

  const handleSave = async () => {
    setSaving(true)
    try {
      if (modal === 'add') await api.createStudent(form)
      else await api.updateStudent(selected.id, form)
      close(); load()
    } catch (e) {
      alert(e.message)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    setSaving(true)
    try {
      await api.deleteStudent(selected.id)
      close(); load()
    } catch (e) {
      alert(e.message)
    } finally {
      setSaving(false)
    }
  }

  const f = (k, v) => setForm(p => ({ ...p, [k]: v }))

  return (
    <div style={{ maxWidth: 1000 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 24, marginBottom: 2 }}>Siswa</h1>
          <p style={{ color: 'var(--text-2)', fontSize: 13 }}>
            {meta.total_rows ?? 0} siswa terdaftar
          </p>
        </div>
        <Btn onClick={openAdd} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <Plus size={16} /> Tambah Siswa
        </Btn>
      </div>

      {/* Search */}
      <div style={{ position: 'relative', marginBottom: 16 }}>
        <Search size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-3)' }} />
        <input
          value={search}
          onChange={e => { setSearch(e.target.value); setPage(1) }}
          placeholder="Cari nama atau NIS..."
          style={{
            width: '100%', maxWidth: 320, padding: '9px 12px 9px 36px',
            background: 'var(--navy-2)', border: '1px solid var(--border)',
            borderRadius: 'var(--radius-sm)', color: 'var(--text)', outline: 'none'
          }}
        />
      </div>

      {/* Table */}
      <div style={{
        background: 'var(--navy-2)', border: '1px solid var(--border)',
        borderRadius: 'var(--radius)', overflow: 'hidden'
      }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border)' }}>
                {['NIS', 'Nama', 'Gender', 'Kelas', 'Orang Tua', 'Status', 'Aksi'].map(h => (
                  <th key={h} style={{
                    padding: '12px 16px', textAlign: 'left',
                    fontSize: 11, fontWeight: 600, color: 'var(--text-3)',
                    letterSpacing: '0.06em', whiteSpace: 'nowrap'
                  }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={7} style={{ padding: 40, textAlign: 'center', color: 'var(--text-3)' }}>
                  Memuat...
                </td></tr>
              ) : data.length === 0 ? (
                <tr><td colSpan={7} style={{ padding: 40, textAlign: 'center', color: 'var(--text-3)' }}>
                  Tidak ada data
                </td></tr>
              ) : data.map((row, i) => (
                <tr key={row.id} style={{
                  borderBottom: '1px solid var(--border)',
                  background: i % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.01)',
                  transition: 'background 0.15s',
                  animation: `fadeIn 0.3s ease ${i * 0.04}s both`
                }}
                  onMouseEnter={e => e.currentTarget.style.background = 'var(--navy-3)'}
                  onMouseLeave={e => e.currentTarget.style.background = i % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.01)'}
                >
                  <td style={{ padding: '12px 16px', fontSize: 13, color: 'var(--text-2)', fontFamily: 'monospace' }}>{row.nis}</td>
                  <td style={{ padding: '12px 16px', fontWeight: 500 }}>{row.full_name}</td>
                  <td style={{ padding: '12px 16px' }}>
                    <span style={{
                      padding: '2px 8px', borderRadius: 20, fontSize: 11, fontWeight: 600,
                      background: row.gender === 'L' ? 'rgba(96,165,250,0.15)' : 'rgba(244,114,182,0.15)',
                      color: row.gender === 'L' ? '#60a5fa' : '#f472b6'
                    }}>
                      {row.gender === 'L' ? 'L' : 'P'}
                    </span>
                  </td>
                  <td style={{ padding: '12px 16px', color: 'var(--text-2)', fontSize: 13 }}>
                    {row.class?.name || '—'}
                  </td>
                  <td style={{ padding: '12px 16px', color: 'var(--text-2)', fontSize: 13 }}>
                    {row.parent_name || '—'}
                  </td>
                  <td style={{ padding: '12px 16px' }}>
                    <span style={{
                      padding: '2px 8px', borderRadius: 20, fontSize: 11, fontWeight: 600,
                      background: row.is_active ? 'rgba(52,211,153,0.15)' : 'rgba(248,113,113,0.15)',
                      color: row.is_active ? 'var(--green)' : 'var(--red)'
                    }}>
                      {row.is_active ? 'Aktif' : 'Nonaktif'}
                    </span>
                  </td>
                  <td style={{ padding: '12px 16px' }}>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button onClick={() => openEdit(row)} style={{
                        background: 'var(--navy-3)', border: 'none', color: 'var(--text-2)',
                        padding: '6px', borderRadius: 6, cursor: 'pointer', display: 'flex'
                      }}>
                        <Pencil size={14} />
                      </button>
                      <button onClick={() => openDelete(row)} style={{
                        background: 'rgba(239,68,68,0.1)', border: 'none', color: 'var(--red)',
                        padding: '6px', borderRadius: 6, cursor: 'pointer', display: 'flex'
                      }}>
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {meta.total_pages > 1 && (
          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            padding: '12px 16px', borderTop: '1px solid var(--border)',
            fontSize: 13, color: 'var(--text-2)'
          }}>
            <span>Halaman {page} dari {meta.total_pages}</span>
            <div style={{ display: 'flex', gap: 6 }}>
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                style={{ background: 'var(--navy-3)', border: 'none', color: 'var(--text-2)', padding: '6px 10px', borderRadius: 6, cursor: 'pointer', display: 'flex' }}>
                <ChevronLeft size={16} />
              </button>
              <button onClick={() => setPage(p => Math.min(meta.total_pages, p + 1))} disabled={page === meta.total_pages}
                style={{ background: 'var(--navy-3)', border: 'none', color: 'var(--text-2)', padding: '6px 10px', borderRadius: 6, cursor: 'pointer', display: 'flex' }}>
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      {(modal === 'add' || modal === 'edit') && (
        <Modal title={modal === 'add' ? 'Tambah Siswa' : 'Edit Siswa'} onClose={close}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 12px' }}>
            <Field label="NIS" required><Input value={form.nis} onChange={e => f('nis', e.target.value)} placeholder="2024001" /></Field>
            <Field label="Gender" required>
              <Select value={form.gender} onChange={e => f('gender', e.target.value)}>
                <option value="L">Laki-laki</option>
                <option value="P">Perempuan</option>
              </Select>
            </Field>
          </div>
          <Field label="Nama Lengkap" required><Input value={form.full_name} onChange={e => f('full_name', e.target.value)} placeholder="Nama siswa" /></Field>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 12px' }}>
            <Field label="Tanggal Lahir"><Input type="date" value={form.birth_date} onChange={e => f('birth_date', e.target.value)} /></Field>
            <Field label="Tempat Lahir"><Input value={form.birth_place} onChange={e => f('birth_place', e.target.value)} placeholder="Jakarta" /></Field>
          </div>
          <Field label="Alamat"><Input value={form.address} onChange={e => f('address', e.target.value)} placeholder="Jl. ..." /></Field>
          <Field label="No. HP"><Input value={form.phone} onChange={e => f('phone', e.target.value)} placeholder="08xxx" /></Field>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 12px' }}>
            <Field label="Nama Orang Tua"><Input value={form.parent_name} onChange={e => f('parent_name', e.target.value)} /></Field>
            <Field label="HP Orang Tua"><Input value={form.parent_phone} onChange={e => f('parent_phone', e.target.value)} /></Field>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 8 }}>
            <Btn variant="secondary" onClick={close}>Batal</Btn>
            <Btn onClick={handleSave} disabled={saving}>{saving ? 'Menyimpan...' : 'Simpan'}</Btn>
          </div>
        </Modal>
      )}

      {/* Delete Modal */}
      {modal === 'delete' && (
        <Modal title="Hapus Siswa" onClose={close} width={380}>
          <p style={{ color: 'var(--text-2)', marginBottom: 20 }}>
            Yakin hapus siswa <strong style={{ color: 'var(--text)' }}>{selected?.full_name}</strong>? Tindakan ini tidak bisa dibatalkan.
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
