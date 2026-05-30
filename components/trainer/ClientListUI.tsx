'use client'

import { useState } from 'react'
import Link from 'next/link'

type ProcessedClient = {
  id: string
  name: string
  goalLabel: string
  phone: string | null
  pct: number
  count: number
  status: 'active' | 'medium' | 'inactive'
}

const STATUS_CONFIG = {
  active: { dot: '#22c55e', label: 'פעיל', bg: 'rgba(34,197,94,0.08)', border: 'rgba(34,197,94,0.2)' },
  medium: { dot: '#f59e0b', label: 'בינוני', bg: 'rgba(245,158,11,0.08)', border: 'rgba(245,158,11,0.2)' },
  inactive: { dot: '#ef4444', label: 'לא פעיל', bg: 'rgba(239,68,68,0.08)', border: 'rgba(239,68,68,0.2)' },
}

const AVATAR_COLORS = ['#00c9ff', '#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#22c55e']
function avatarColor(name: string) {
  const hash = [...name].reduce((a, c) => a + c.charCodeAt(0), 0)
  return AVATAR_COLORS[hash % AVATAR_COLORS.length]
}
function initials(name: string) {
  return name.split(' ').map((w) => w[0]).join('').toUpperCase().slice(0, 2)
}
function whatsappLink(phone: string | null): string | null {
  if (!phone) return null
  const d = phone.replace(/\D/g, '')
  const intl = d.startsWith('0') ? '972' + d.slice(1) : '972' + d
  return `https://wa.me/${intl}`
}

export default function ClientListUI({ clients }: { clients: ProcessedClient[] }) {
  const [search, setSearch] = useState('')

  const filtered = clients.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.goalLabel.includes(search)
  )

  return (
    <div>
      {/* Search bar */}
      <div style={{ marginBottom: 16 }}>
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="חפש לקוח לפי שם..."
          className="auth-input"
          dir="rtl"
          style={{ maxWidth: 400 }}
        />
      </div>

      {/* Results count */}
      <p
        style={{
          fontFamily: 'var(--font-rubik)',
          fontSize: '0.75rem',
          color: 'rgba(255,255,255,0.3)',
          marginBottom: 12,
        }}
      >
        {filtered.length} לקוחות
      </p>

      {/* Client cards */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {filtered.length === 0 && (
          <div
            style={{
              padding: '40px 20px',
              textAlign: 'center',
              color: 'rgba(255,255,255,0.3)',
              fontFamily: 'var(--font-rubik)',
              border: '1px dashed rgba(255,255,255,0.08)',
              borderRadius: 14,
            }}
          >
            לא נמצאו לקוחות
          </div>
        )}

        {filtered.map((c) => {
          const sc = STATUS_CONFIG[c.status]
          const color = avatarColor(c.name)
          const waLink = whatsappLink(c.phone)

          return (
            <div
              key={c.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                padding: '14px 16px',
                borderRadius: 14,
                background: 'rgba(255,255,255,0.03)',
                border: '1px solid rgba(255,255,255,0.06)',
              }}
            >
              {/* Avatar */}
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: '50%',
                  background: `${color}22`,
                  border: `2px solid ${color}55`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontFamily: 'var(--font-bebas)',
                  fontSize: '1rem',
                  color,
                  flexShrink: 0,
                }}
              >
                {initials(c.name)}
              </div>

              {/* Name + goal */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <p
                  style={{
                    fontFamily: 'var(--font-rubik)',
                    fontSize: '0.925rem',
                    fontWeight: 600,
                    color: '#e2e8f0',
                    marginBottom: 3,
                  }}
                >
                  {c.name}
                </p>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span
                    style={{
                      fontFamily: 'var(--font-rubik)',
                      fontSize: '0.7rem',
                      color: 'rgba(255,255,255,0.35)',
                    }}
                  >
                    {c.goalLabel}
                  </span>
                  <span
                    style={{
                      fontFamily: 'var(--font-rubik)',
                      fontSize: '0.7rem',
                      color: 'rgba(255,255,255,0.25)',
                    }}
                  >
                    · {c.count} אימונים החודש
                  </span>
                </div>
                {/* Mini progress bar */}
                <div
                  style={{
                    height: 3,
                    background: 'rgba(255,255,255,0.06)',
                    borderRadius: 99,
                    marginTop: 6,
                    maxWidth: 140,
                  }}
                >
                  <div
                    style={{
                      height: '100%',
                      borderRadius: 99,
                      width: `${c.pct}%`,
                      background: sc.dot,
                    }}
                  />
                </div>
              </div>

              {/* Right side: status + actions */}
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'flex-end',
                  gap: 6,
                  flexShrink: 0,
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 4,
                    padding: '3px 8px',
                    borderRadius: 20,
                    background: sc.bg,
                    border: `1px solid ${sc.border}`,
                  }}
                >
                  <div
                    style={{
                      width: 6,
                      height: 6,
                      borderRadius: '50%',
                      background: sc.dot,
                    }}
                  />
                  <span
                    style={{
                      fontFamily: 'var(--font-rubik)',
                      fontSize: '0.65rem',
                      color: sc.dot,
                      fontWeight: 500,
                    }}
                  >
                    {sc.label}
                  </span>
                  <span
                    style={{
                      fontFamily: 'var(--font-bebas)',
                      fontSize: '0.8rem',
                      color: sc.dot,
                      marginRight: 2,
                    }}
                  >
                    {c.pct}%
                  </span>
                </div>

                <div style={{ display: 'flex', gap: 6 }}>
                  {waLink && (
                    <a
                      href={waLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="WhatsApp"
                      style={{
                        width: 30,
                        height: 30,
                        borderRadius: 8,
                        background: 'rgba(37,211,102,0.1)',
                        border: '1px solid rgba(37,211,102,0.25)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '0.85rem',
                        textDecoration: 'none',
                      }}
                    >
                      📱
                    </a>
                  )}
                  <Link
                    href={`/trainer/clients/${c.id}`}
                    style={{
                      padding: '4px 10px',
                      borderRadius: 8,
                      background: 'rgba(0,201,255,0.07)',
                      border: '1px solid rgba(0,201,255,0.2)',
                      color: '#00c9ff',
                      textDecoration: 'none',
                      fontFamily: 'var(--font-rubik)',
                      fontSize: '0.7rem',
                      fontWeight: 500,
                      display: 'flex',
                      alignItems: 'center',
                    }}
                  >
                    צפה ←
                  </Link>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
