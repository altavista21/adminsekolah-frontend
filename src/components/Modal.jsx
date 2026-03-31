import { useEffect } from 'react'
import { X } from 'lucide-react'

export default function Modal({ title, onClose, children, width = 480 }) {
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onClose])

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 100,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: 16,
    }}>
      {/* Backdrop */}
      <div
        onClick={onClose}
        style={{
          position: 'absolute', inset: 0,
          background: 'rgba(0,0,0,0.65)', backdropFilter: 'blur(4px)'
        }}
      />

      {/* Modal */}
      <div style={{
        position: 'relative', width: '100%', maxWidth: width,
        background: 'var(--navy-2)', borderRadius: 'var(--radius)',
        border: '1px solid var(--border)', boxShadow: 'var(--shadow)',
        animation: 'fadeIn 0.2s ease',
        maxHeight: '90vh', display: 'flex', flexDirection: 'column'
      }}>
        {/* Header */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '16px 20px', borderBottom: '1px solid var(--border)',
          flexShrink: 0
        }}>
          <h3 style={{ fontFamily: 'Playfair Display', fontSize: 17 }}>{title}</h3>
          <button
            onClick={onClose}
            style={{
              background: 'none', border: 'none', color: 'var(--text-2)',
              padding: 6, borderRadius: 6, display: 'flex',
              transition: 'color 0.15s'
            }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div style={{ padding: '20px', overflowY: 'auto' }}>
          {children}
        </div>
      </div>
    </div>
  )
}

// Form field helper
export function Field({ label, children, required }) {
  return (
    <div style={{ marginBottom: 14 }}>
      <label style={{
        display: 'block', fontSize: 12, fontWeight: 500,
        color: 'var(--text-2)', marginBottom: 6, letterSpacing: '0.04em'
      }}>
        {label}{required && <span style={{ color: 'var(--amber)', marginLeft: 3 }}>*</span>}
      </label>
      {children}
    </div>
  )
}

const inputStyle = {
  width: '100%', padding: '9px 12px',
  background: 'var(--navy-3)', border: '1px solid var(--border)',
  borderRadius: 'var(--radius-sm)', color: 'var(--text)',
  outline: 'none', transition: 'border-color 0.15s',
}

export function Input({ ...props }) {
  return (
    <input
      style={inputStyle}
      onFocus={e => e.target.style.borderColor = 'var(--amber)'}
      onBlur={e => e.target.style.borderColor = 'var(--border)'}
      {...props}
    />
  )
}

export function Select({ children, ...props }) {
  return (
    <select
      style={{ ...inputStyle, cursor: 'pointer' }}
      onFocus={e => e.target.style.borderColor = 'var(--amber)'}
      onBlur={e => e.target.style.borderColor = 'var(--border)'}
      {...props}
    >
      {children}
    </select>
  )
}

export function Btn({ children, variant = 'primary', type = 'button', onClick, disabled, style: s }) {
  const styles = {
    primary: { background: 'var(--amber)', color: 'var(--navy)', fontWeight: 600 },
    secondary: { background: 'var(--navy-4)', color: 'var(--text)', fontWeight: 400 },
    danger: { background: '#ef4444', color: '#fff', fontWeight: 600 },
  }
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      style={{
        padding: '9px 18px', borderRadius: 'var(--radius-sm)',
        border: 'none', fontSize: 13, cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.6 : 1, transition: 'opacity 0.15s, transform 0.1s',
        ...styles[variant], ...s
      }}
      onMouseDown={e => !disabled && (e.currentTarget.style.transform = 'scale(0.97)')}
      onMouseUp={e => (e.currentTarget.style.transform = 'scale(1)')}
    >
      {children}
    </button>
  )
}
