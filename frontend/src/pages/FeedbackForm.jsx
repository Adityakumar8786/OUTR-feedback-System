import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import api from '../utils/api'
import Navbar from '../components/Navbar'

const QUESTIONS = [
  { id: 1, label: 'Teaching Clarity',      text: 'The teacher explains concepts clearly and in an understandable manner.' },
  { id: 2, label: 'Preparation',           text: 'The teacher is well-prepared and organized for each lecture.' },
  { id: 3, label: 'Student Engagement',    text: 'The teacher encourages student participation and questions in class.' },
  { id: 4, label: 'Feedback Quality',      text: 'The teacher provides helpful and constructive feedback on assignments.' },
  { id: 5, label: 'Subject Knowledge',     text: 'The teacher demonstrates thorough knowledge of the subject matter.' },
  { id: 6, label: 'Real-World Examples',   text: 'The teacher uses relevant examples and real-world applications effectively.' },
  { id: 7, label: 'Punctuality',           text: 'The teacher is punctual and makes good use of class time.' },
  { id: 8, label: 'Teaching Pace',         text: 'The teaching pace is appropriate for student comprehension.' },
  { id: 9, label: 'Approachability',       text: 'The teacher is approachable and available for help outside class hours.' },
  { id: 10, label: 'Overall Satisfaction', text: 'Overall, I am satisfied with the quality of teaching for this subject.' }
]

const SCALE = [
  { value: 1, emoji: '😞', label: 'Poor',      color: '#c0311e', bg: '#fde8e4' },
  { value: 2, emoji: '😕', label: 'Fair',      color: '#b06a10', bg: '#fef0d8' },
  { value: 3, emoji: '🙂', label: 'Good',      color: '#7a6010', bg: '#fefbd8' },
  { value: 4, emoji: '😊', label: 'Very Good', color: '#1a7a50', bg: '#d8f5e8' },
  { value: 5, emoji: '🤩', label: 'Excellent', color: '#1a3f7a', bg: '#d8e8f5' }
]

export default function FeedbackForm() {
  const { state } = useLocation()
  const navigate = useNavigate()
  const assignment = state?.assignment
  const feedbackWindow = state?.window

  const [ratings, setRatings] = useState(Array(10).fill(0))
  const [comment, setComment] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [loading, setLoading] = useState(false)
  const [hoveredRating, setHoveredRating] = useState({ q: null, v: null })

  if (!assignment || !feedbackWindow) {
    return (
      <div style={{ minHeight:'100vh', background:'var(--bg)' }}>
        <Navbar />
        <div className="container" style={{ padding:'80px 24px', textAlign:'center' }}>
          <div style={{ fontSize:56, marginBottom:16 }}>⚠️</div>
          <h2 style={{ fontFamily:'Crimson Pro, serif', color:'var(--navy)', marginBottom:12 }}>No feedback data found</h2>
          <button className="btn btn-primary" onClick={() => navigate('/student')}>← Back to Dashboard</button>
        </div>
      </div>
    )
  }

  const handleRate = (qIndex, value) => {
    const updated = [...ratings]
    updated[qIndex] = value
    setRatings(updated)
  }

  const rated = ratings.filter(r => r > 0).length
  const allRated = rated === 10

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!allRated) { setError('Please rate all 10 questions before submitting.'); return }
    setLoading(true)
    setError('')
    try {
      await api.post('/student/feedback', {
        assignment_id: assignment.id,
        window_id: feedbackWindow.id,
        q1: ratings[0], q2: ratings[1], q3: ratings[2], q4: ratings[3], q5: ratings[4],
        q6: ratings[5], q7: ratings[6], q8: ratings[7], q9: ratings[8], q10: ratings[9],
        comment: comment.trim() || null
      })
      setSuccess(true)
      setTimeout(() => navigate('/student'), 3000)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit feedback')
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <div style={{ minHeight:'100vh', background:'var(--bg)' }}>
        <Navbar />
        <div className="container" style={{ padding:'80px 24px', textAlign:'center', maxWidth:600 }}>
          <div style={{
            background:'linear-gradient(135deg, #0d2d5e, #1a7fa0)',
            borderRadius:20, padding:'60px 40px',
            boxShadow:'0 12px 40px rgba(13,45,94,0.3)'
          }}>
            <div style={{ fontSize:72, marginBottom:20 }}>✅</div>
            <h2 style={{ fontFamily:'Crimson Pro, serif', fontSize:30, color:'#fff', marginBottom:12 }}>
              Feedback Submitted!
            </h2>
            <p style={{ color:'#9db5d8', fontSize:15, lineHeight:1.7 }}>
              Thank you for your valuable feedback on <strong style={{ color:'#fff' }}>{assignment.subject_name}</strong>.
              Your response helps improve teaching quality at OUTR.
            </p>
            <div style={{ marginTop:24, height:4, background:'rgba(255,255,255,0.1)', borderRadius:2, overflow:'hidden' }}>
              <div style={{ height:'100%', background:'#b5742a', borderRadius:2, animation:'progressBar 3s linear forwards' }} />
            </div>
            <p style={{ color:'#7a8fb5', fontSize:13, marginTop:10 }}>Redirecting to dashboard...</p>
          </div>
          <style>{`@keyframes progressBar{from{width:0}to{width:100%}}`}</style>
        </div>
      </div>
    )
  }

  return (
    <div style={{ minHeight:'100vh', background:'var(--bg)' }}>
      <Navbar />

      {/* Header */}
      <div style={{
        background:'linear-gradient(135deg, #081d3f 0%, #0d2d5e 70%, #1a3f7a 100%)',
        padding:'24px 0', borderBottom:'3px solid #b5742a'
      }}>
        <div className="container" style={{ maxWidth:800 }}>
          <button
            onClick={() => navigate('/student')}
            style={{ background:'rgba(255,255,255,0.1)', border:'1px solid rgba(255,255,255,0.2)', color:'#c8d8f0', padding:'6px 14px', borderRadius:8, cursor:'pointer', fontSize:13, fontFamily:'DM Sans, sans-serif', marginBottom:14 }}
          >
            ← Back to Dashboard
          </button>
          <h1 style={{ fontFamily:'Crimson Pro, serif', fontSize:26, color:'#fff', marginBottom:6 }}>
            {assignment.subject_name}
          </h1>
          <div style={{ display:'flex', gap:12, flexWrap:'wrap' }}>
            <span style={{ fontSize:13, color:'#9db5d8' }}>👨‍🏫 {assignment.teacher_name}</span>
            <span style={{ color:'#4a6a9a' }}>·</span>
            <span style={{ fontSize:13, color:'#9db5d8' }}>{assignment.subject_code}</span>
            <span style={{ color:'#4a6a9a' }}>·</span>
            <span style={{ fontSize:13, color:'#b5742a', fontWeight:600 }}>📋 {feedbackWindow.title}</span>
          </div>
        </div>
      </div>

      <div className="container" style={{ padding:'28px 24px', maxWidth:800 }}>

        {/* Progress Bar */}
        <div style={{ marginBottom:24 }}>
          <div style={{ display:'flex', justifyContent:'space-between', marginBottom:8 }}>
            <span style={{ fontSize:13, fontWeight:600, color:'var(--navy)' }}>Progress</span>
            <span style={{ fontSize:13, color:'var(--text2)' }}>{rated}/10 questions rated</span>
          </div>
          <div style={{ height:8, background:'var(--border)', borderRadius:4, overflow:'hidden' }}>
            <div style={{
              height:'100%', width:`${(rated / 10) * 100}%`,
              background:'linear-gradient(90deg, var(--navy), var(--teal))',
              borderRadius:4, transition:'width 0.3s ease'
            }} />
          </div>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          {QUESTIONS.map((q, i) => {
            const selected = ratings[i]
            const selectedScale = SCALE.find(s => s.value === selected)
            return (
              <div
                key={i}
                className="card"
                style={{
                  marginBottom:16,
                  borderLeft:`4px solid ${selected > 0 ? (SCALE.find(s=>s.value===selected)?.color || 'var(--navy)') : 'var(--border)'}`,
                  transition:'border-color 0.2s'
                }}
              >
                <div style={{ marginBottom:16 }}>
                  <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:6 }}>
                    <span style={{
                      fontSize:11, fontWeight:700, color:'var(--teal)',
                      textTransform:'uppercase', letterSpacing:'0.07em'
                    }}>
                      Q{i + 1} · {q.label}
                    </span>
                    {selected > 0 && (
                      <span style={{
                        fontSize:12, fontWeight:600, color: selectedScale?.color,
                        background: selectedScale?.bg, padding:'3px 10px', borderRadius:20
                      }}>
                        {selectedScale?.emoji} {selectedScale?.label} ({selected}/5)
                      </span>
                    )}
                  </div>
                  <p style={{ fontSize:15, color:'var(--text)', lineHeight:1.6, fontWeight:400 }}>
                    {q.text}
                  </p>
                </div>

                <div style={{ display:'flex', gap:10, flexWrap:'wrap' }}>
                  {SCALE.map(s => {
                    const isSelected = ratings[i] === s.value
                    const isHovered = hoveredRating.q === i && hoveredRating.v === s.value
                    return (
                      <button
                        key={s.value}
                        type="button"
                        onClick={() => handleRate(i, s.value)}
                        onMouseEnter={() => setHoveredRating({ q: i, v: s.value })}
                        onMouseLeave={() => setHoveredRating({ q: null, v: null })}
                        style={{
                          flex:1, minWidth:70, padding:'12px 8px',
                          border:`2px solid ${isSelected ? s.color : isHovered ? s.color + '80' : 'var(--border)'}`,
                          borderRadius:12,
                          background: isSelected ? s.bg : isHovered ? s.bg + '60' : 'transparent',
                          cursor:'pointer', transition:'all 0.15s', fontFamily:'DM Sans, sans-serif',
                          transform: isSelected ? 'scale(1.05)' : 'scale(1)',
                          boxShadow: isSelected ? `0 4px 12px ${s.color}30` : 'none'
                        }}
                      >
                        <div style={{ fontSize:24, marginBottom:4 }}>{s.emoji}</div>
                        <div style={{
                          fontSize:12, fontWeight:isSelected ? 700 : 400,
                          color: isSelected ? s.color : 'var(--text2)'
                        }}>
                          {s.label}
                        </div>
                      </button>
                    )
                  })}
                </div>
              </div>
            )
          })}

          {/* Comment Box */}
          <div className="card" style={{ marginBottom:24 }}>
            <div className="card-header" style={{ marginBottom:14 }}>
              <span className="card-title">Additional Comments</span>
              <span style={{ fontSize:12, color:'var(--text3)' }}>Optional</span>
            </div>
            <textarea
              className="form-input"
              rows={4}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share any additional thoughts, suggestions, or feedback about this course..."
              style={{ resize:'vertical', fontFamily:'DM Sans, sans-serif' }}
            />
          </div>

          {/* Submit */}
          <div style={{ display:'flex', gap:12, justifyContent:'flex-end', alignItems:'center' }}>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => navigate('/student')}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || !allRated}
              style={{
                padding:'12px 32px', fontSize:15, fontWeight:600,
                background: allRated
                  ? 'linear-gradient(135deg, #0d2d5e, #1a3f7a)'
                  : 'var(--border)',
                color: allRated ? '#fff' : 'var(--text3)',
                border:'none', borderRadius:10, cursor: allRated ? 'pointer' : 'not-allowed',
                fontFamily:'DM Sans, sans-serif',
                boxShadow: allRated ? '0 4px 16px rgba(13,45,94,0.3)' : 'none',
                transition:'all 0.18s'
              }}
            >
              {loading ? 'Submitting...' : allRated ? 'Submit Feedback ✓' : `Rate ${10 - rated} more question${10 - rated !== 1 ? 's' : ''}`}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
