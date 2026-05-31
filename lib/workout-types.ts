export type WorkoutTypeInfo = {
  emoji: string
  gradient: string
  bgColor: string
  borderColor: string
}

export function getWorkoutTypeInfo(dayName: string): WorkoutTypeInfo {
  const n = dayName

  if (/חזה|טריצ|דחיפ|פקטורל/.test(n))
    return {
      emoji: '🏋️',
      gradient: 'linear-gradient(135deg, #f97316 0%, #ef4444 100%)',
      bgColor: 'rgba(239,68,68,0.07)',
      borderColor: 'rgba(239,68,68,0.2)',
    }

  if (/גב|ביצ|משיכ|לאט|רחב|פולי/.test(n))
    return {
      emoji: '💪',
      gradient: 'linear-gradient(135deg, #3b82f6 0%, #6366f1 100%)',
      bgColor: 'rgba(99,102,241,0.07)',
      borderColor: 'rgba(99,102,241,0.2)',
    }

  if (/רגל|ירך|שוק|ישבן|קוואד|המסטר|סקוואט/.test(n))
    return {
      emoji: '🦵',
      gradient: 'linear-gradient(135deg, #22c55e 0%, #16a34a 100%)',
      bgColor: 'rgba(34,197,94,0.07)',
      borderColor: 'rgba(34,197,94,0.2)',
    }

  if (/כתף|טרפז|שכמ|דלת/.test(n))
    return {
      emoji: '🤸',
      gradient: 'linear-gradient(135deg, #a855f7 0%, #7c3aed 100%)',
      bgColor: 'rgba(168,85,247,0.07)',
      borderColor: 'rgba(168,85,247,0.2)',
    }

  if (/בטן|ליבה|אבס|קור/.test(n))
    return {
      emoji: '🔥',
      gradient: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
      bgColor: 'rgba(245,158,11,0.07)',
      borderColor: 'rgba(245,158,11,0.2)',
    }

  if (/סיבולת|קרדיו|ריצ|אירובי/.test(n))
    return {
      emoji: '🫀',
      gradient: 'linear-gradient(135deg, #ec4899 0%, #db2777 100%)',
      bgColor: 'rgba(236,72,153,0.07)',
      borderColor: 'rgba(236,72,153,0.2)',
    }

  if (/גוף מלא|כוח מלא|פונקציונ|כל הגוף/.test(n))
    return {
      emoji: '⚡',
      gradient: 'linear-gradient(135deg, #00c9ff 0%, #3b82f6 100%)',
      bgColor: 'rgba(0,201,255,0.07)',
      borderColor: 'rgba(0,201,255,0.2)',
    }

  return {
    emoji: '💪',
    gradient: 'linear-gradient(135deg, #00c9ff 0%, #3b82f6 100%)',
    bgColor: 'rgba(0,201,255,0.07)',
    borderColor: 'rgba(0,201,255,0.2)',
  }
}
