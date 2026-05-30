'use client'

import { useChat } from '@ai-sdk/react'
import { DefaultChatTransport } from 'ai'
import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'

const SUGGESTIONS = [
  'איך עושים כפיפות בטן נכון?',
  'מה לאכול לפני אימון?',
  'יש לי כאב בברך, מה עושים?',
]

function formatTime(date: Date) {
  return date.toLocaleTimeString('he-IL', { hour: '2-digit', minute: '2-digit' })
}

function TypingDots() {
  return (
    <div className="flex gap-1 items-center py-1 px-1">
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className="rounded-full"
          style={{
            width: 7,
            height: 7,
            background: 'rgba(0,201,255,0.6)',
            animation: 'typingDot 1.2s ease-in-out infinite',
            animationDelay: `${i * 0.2}s`,
          }}
        />
      ))}
    </div>
  )
}

export default function ChatPage() {
  const { messages, sendMessage, status } = useChat({
    transport: new DefaultChatTransport({ api: '/api/chat' }),
  })
  const isLoading = status === 'streaming' || status === 'submitted'
  const [input, setInput] = useState('')
  const bottomRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const [inputRows, setInputRows] = useState(1)

  // Auto-scroll on new messages
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isLoading])

  // Auto-resize textarea
  function handleInputChange(e: React.ChangeEvent<HTMLTextAreaElement>) {
    setInput(e.target.value)
    const lines = e.target.value.split('\n').length
    setInputRows(Math.min(4, Math.max(1, lines)))
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      if (input.trim() && !isLoading) {
        sendMessage({ text: input })
        setInputRows(1)
      }
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (input.trim() && !isLoading) {
      sendMessage({ text: input })
      setInputRows(1)
    }
  }

  function sendSuggestion(text: string) {
    sendMessage({ text })
  }

  return (
    <div
      dir="rtl"
      style={{
        background: '#0c1018',
        height: '100dvh',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
      }}
    >
      {/* Header */}
      <header
        style={{
          flexShrink: 0,
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          padding: '12px 16px',
          background: 'rgba(12,16,24,0.97)',
          backdropFilter: 'blur(12px)',
          borderBottom: '1px solid rgba(255,255,255,0.06)',
          zIndex: 10,
        }}
      >
        <Link
          href="/dashboard"
          style={{
            width: 36,
            height: 36,
            borderRadius: 10,
            background: 'rgba(255,255,255,0.05)',
            border: '1px solid rgba(255,255,255,0.08)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            textDecoration: 'none',
            fontSize: '1rem',
            color: 'rgba(255,255,255,0.6)',
            flexShrink: 0,
          }}
        >
          ←
        </Link>

        {/* AI Avatar + Title */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flex: 1 }}>
          <div
            style={{
              width: 38,
              height: 38,
              borderRadius: 12,
              background: 'linear-gradient(135deg, #00c9ff 0%, #3b82f6 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.1rem',
              flexShrink: 0,
              boxShadow: '0 0 12px rgba(0,201,255,0.3)',
            }}
          >
            🤖
          </div>
          <div>
            <p
              style={{
                fontFamily: 'var(--font-bebas)',
                fontSize: '1.1rem',
                color: '#fff',
                letterSpacing: '0.08em',
                lineHeight: 1,
              }}
            >
              מאמן AI
            </p>
            <p
              style={{
                fontFamily: 'var(--font-rubik)',
                fontSize: '0.65rem',
                color: isLoading ? '#00c9ff' : 'rgba(34,197,94,0.8)',
                marginTop: 2,
              }}
            >
              {isLoading ? 'מקליד...' : '● מחובר'}
            </p>
          </div>
        </div>
      </header>

      {/* Messages area */}
      <div
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: '16px 14px',
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
        }}
      >
        {/* Welcome state */}
        {messages.length === 0 && (
          <div className="auth-fade-in" style={{ textAlign: 'center', paddingTop: 32 }}>
            <div
              style={{
                width: 72,
                height: 72,
                borderRadius: 22,
                background: 'linear-gradient(135deg, rgba(0,201,255,0.15), rgba(59,130,246,0.1))',
                border: '1px solid rgba(0,201,255,0.2)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '2rem',
                margin: '0 auto 16px',
              }}
            >
              🤖
            </div>
            <h2
              style={{
                fontFamily: 'var(--font-bebas)',
                fontSize: '1.6rem',
                color: '#fff',
                letterSpacing: '0.06em',
                marginBottom: 8,
              }}
            >
              מאמן AI שלך
            </h2>
            <p
              style={{
                fontFamily: 'var(--font-rubik)',
                fontSize: '0.9rem',
                color: 'rgba(255,255,255,0.45)',
                lineHeight: 1.6,
                maxWidth: 280,
                margin: '0 auto 24px',
              }}
            >
              שאל אותי כל שאלה על אימונים, תזונה, טכניקה — זמין 24/7 בשבילך
            </p>
            {/* Suggestion chips */}
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: 8,
                justifyContent: 'center',
              }}
            >
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  onClick={() => sendSuggestion(s)}
                  style={{
                    padding: '8px 14px',
                    borderRadius: 20,
                    border: '1px solid rgba(0,201,255,0.25)',
                    background: 'rgba(0,201,255,0.06)',
                    color: 'rgba(255,255,255,0.65)',
                    fontFamily: 'var(--font-rubik)',
                    fontSize: '0.8rem',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = 'rgba(0,201,255,0.12)'
                    e.currentTarget.style.color = '#e2e8f0'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'rgba(0,201,255,0.06)'
                    e.currentTarget.style.color = 'rgba(255,255,255,0.65)'
                  }}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Messages */}
        {messages.map((msg) => {
          const isUser = msg.role === 'user'
          const text = msg.parts
            .filter((p): p is { type: 'text'; text: string } => p.type === 'text')
            .map((p) => p.text)
            .join('')

          return (
            <div
              key={msg.id}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: isUser ? 'flex-end' : 'flex-start',
                gap: 4,
              }}
            >
              {!isUser && (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    marginBottom: 2,
                  }}
                >
                  <div
                    style={{
                      width: 22,
                      height: 22,
                      borderRadius: 7,
                      background:
                        'linear-gradient(135deg, #00c9ff 0%, #3b82f6 100%)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '0.6rem',
                    }}
                  >
                    🤖
                  </div>
                  <span
                    style={{
                      fontFamily: 'var(--font-rubik)',
                      fontSize: '0.65rem',
                      color: 'rgba(255,255,255,0.35)',
                    }}
                  >
                    מאמן AI
                  </span>
                </div>
              )}
              <div
                style={{
                  maxWidth: '82%',
                  padding: '10px 14px',
                  borderRadius: isUser ? '18px 4px 18px 18px' : '4px 18px 18px 18px',
                  background: isUser
                    ? 'linear-gradient(135deg, #00c9ff 0%, #3b82f6 100%)'
                    : 'rgba(255,255,255,0.05)',
                  border: isUser ? 'none' : '1px solid rgba(255,255,255,0.08)',
                  color: isUser ? '#fff' : '#e2e8f0',
                  fontFamily: 'var(--font-rubik)',
                  fontSize: '0.9rem',
                  lineHeight: 1.65,
                  whiteSpace: 'pre-wrap',
                  wordBreak: 'break-word',
                  boxShadow: isUser
                    ? '0 2px 12px rgba(0,201,255,0.2)'
                    : '0 1px 4px rgba(0,0,0,0.3)',
                }}
              >
                {text}
              </div>
              <span
                style={{
                  fontFamily: 'var(--font-rubik)',
                  fontSize: '0.6rem',
                  color: 'rgba(255,255,255,0.2)',
                }}
              >
                {formatTime(new Date())}
              </span>
            </div>
          )
        })}

        {/* Typing indicator */}
        {isLoading && messages[messages.length - 1]?.role === 'user' && (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 4 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 2 }}>
              <div
                style={{
                  width: 22,
                  height: 22,
                  borderRadius: 7,
                  background: 'linear-gradient(135deg, #00c9ff 0%, #3b82f6 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '0.6rem',
                }}
              >
                🤖
              </div>
            </div>
            <div
              style={{
                padding: '8px 14px',
                borderRadius: '4px 18px 18px 18px',
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(255,255,255,0.08)',
              }}
            >
              <TypingDots />
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input bar */}
      <div
        style={{
          flexShrink: 0,
          padding: '10px 14px 14px',
          background: 'rgba(12,16,24,0.98)',
          backdropFilter: 'blur(12px)',
          borderTop: '1px solid rgba(255,255,255,0.06)',
        }}
      >
        <form
          onSubmit={handleSubmit}
          style={{ display: 'flex', gap: 10, alignItems: 'flex-end' }}
        >
          <textarea
            ref={textareaRef}
            value={input}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            placeholder="שאל שאלה..."
            rows={inputRows}
            dir="rtl"
            style={{
              flex: 1,
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(255,255,255,0.09)',
              borderRadius: 14,
              padding: '10px 14px',
              color: '#e2e8f0',
              fontFamily: 'var(--font-rubik)',
              fontSize: '0.9rem',
              outline: 'none',
              resize: 'none',
              lineHeight: 1.5,
              transition: 'border-color 0.2s',
            }}
            onFocus={(e) =>
              (e.currentTarget.style.borderColor = 'rgba(0,201,255,0.45)')
            }
            onBlur={(e) =>
              (e.currentTarget.style.borderColor = 'rgba(255,255,255,0.09)')
            }
          />
          <button
            type="submit"
            disabled={!input.trim() || isLoading}
            style={{
              width: 44,
              height: 44,
              borderRadius: 12,
              border: 'none',
              background:
                !input.trim() || isLoading
                  ? 'rgba(0,201,255,0.25)'
                  : 'linear-gradient(135deg, #00c9ff 0%, #3b82f6 100%)',
              color: '#fff',
              fontSize: '1.1rem',
              cursor: !input.trim() || isLoading ? 'not-allowed' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              transition: 'all 0.15s ease',
              boxShadow:
                input.trim() && !isLoading
                  ? '0 0 16px rgba(0,201,255,0.3)'
                  : 'none',
            }}
          >
            {isLoading ? '⏳' : '↑'}
          </button>
        </form>
        <p
          style={{
            fontFamily: 'var(--font-rubik)',
            fontSize: '0.6rem',
            color: 'rgba(255,255,255,0.2)',
            textAlign: 'center',
            marginTop: 6,
          }}
        >
          Enter לשליחה · Shift+Enter לשורה חדשה
        </p>
      </div>

      <style>{`
        @keyframes typingDot {
          0%, 60%, 100% { transform: translateY(0); opacity: 0.4; }
          30% { transform: translateY(-6px); opacity: 1; }
        }
      `}</style>
    </div>
  )
}
