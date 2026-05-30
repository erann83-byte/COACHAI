'use client'

import { useState } from 'react'

type Exercise = {
  id: string
  name: string
  sets: number
  reps: string
  rest_seconds: number
  instructions: string
  order_index: number
}

export default function ExerciseItem({
  exercise,
  index,
}: {
  exercise: Exercise
  index: number
}) {
  const [expanded, setExpanded] = useState(false)

  return (
    <div
      className="rounded-xl overflow-hidden transition-all duration-200"
      style={{
        background: 'rgba(255,255,255,0.03)',
        border: '1px solid rgba(255,255,255,0.07)',
      }}
    >
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full text-right"
        style={{
          padding: 16,
          display: 'flex',
          alignItems: 'flex-start',
          gap: 12,
          cursor: 'pointer',
          background: 'none',
          border: 'none',
          width: '100%',
        }}
      >
        {/* Number badge */}
        <div
          style={{
            minWidth: 30,
            height: 30,
            borderRadius: '50%',
            background: 'rgba(0,201,255,0.1)',
            border: '1px solid rgba(0,201,255,0.25)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: 'var(--font-bebas)',
            fontSize: '0.95rem',
            color: '#00c9ff',
            flexShrink: 0,
          }}
        >
          {index}
        </div>

        {/* Content */}
        <div style={{ flex: 1 }}>
          <p
            style={{
              fontFamily: 'var(--font-rubik)',
              fontSize: '0.95rem',
              fontWeight: 600,
              color: '#e2e8f0',
              marginBottom: 8,
              textAlign: 'right',
            }}
          >
            {exercise.name}
          </p>
          <div
            className="flex flex-wrap gap-2"
            style={{ justifyContent: 'flex-end' }}
          >
            {[
              `${exercise.sets} סטים`,
              `${exercise.reps} חזרות`,
              `${exercise.rest_seconds}״ מנוחה`,
            ].map((badge) => (
              <span
                key={badge}
                style={{
                  fontSize: '0.7rem',
                  padding: '3px 8px',
                  borderRadius: 6,
                  background: 'rgba(255,255,255,0.05)',
                  border: '1px solid rgba(255,255,255,0.08)',
                  color: 'rgba(255,255,255,0.5)',
                  fontFamily: 'var(--font-rubik)',
                }}
              >
                {badge}
              </span>
            ))}
          </div>
        </div>

        {/* Expand arrow */}
        {exercise.instructions && (
          <div
            style={{
              color: 'rgba(255,255,255,0.3)',
              fontSize: '0.7rem',
              marginTop: 6,
              flexShrink: 0,
              transition: 'transform 0.2s',
              transform: expanded ? 'rotate(180deg)' : 'rotate(0)',
            }}
          >
            ▼
          </div>
        )}
      </button>

      {/* Expandable instructions */}
      {expanded && exercise.instructions && (
        <div
          style={{
            padding: '0 16px 16px',
            borderTop: '1px solid rgba(255,255,255,0.05)',
            paddingTop: 12,
          }}
        >
          <p
            style={{
              fontFamily: 'var(--font-rubik)',
              fontSize: '0.85rem',
              color: 'rgba(255,255,255,0.45)',
              lineHeight: 1.7,
              textAlign: 'right',
            }}
          >
            {exercise.instructions}
          </p>
        </div>
      )}
    </div>
  )
}
