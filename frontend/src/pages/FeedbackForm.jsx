import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import api from '../utils/api'
import Navbar from '../components/Navbar'

const QUESTIONS = [
  'The teacher explains concepts clearly and effectively.',
  'The teacher is well-prepared and organized for lectures.',
  'The teacher encourages student participation and questions.',
  'The teacher provides helpful feedback on assignments.',
  'The teacher demonstrates deep subject knowledge.',
  'The teacher uses examples and real-world applications well.',
  'The teacher is punctual and respects class time.',
  'The teaching pace is appropriate for understanding.',
  'The teacher is approachable and available for help.',
  'Overall, I am satisfied with the teaching quality.'
]

export default function FeedbackForm() {
  const { state } = useLocation()
  const navigate = useNavigate()
  const assignment = state?.assignment
  const window = state?.window

  const [ratings, setRatings] = useState(Array(10).fill(0))
  const [comment, setComment] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [loading, setLoading] = useState(false)

  if (!assignment || !window) {
    return (
      <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
        <Navbar />
        <div className="container" style={{ padding: '60px 24px', textAlign: 'center' }}>
          <p style={{ color: '#6b7280' }}>No feedback form data. <button className="btn btn-outline" onClick={() => navigate('/student')}>Go Back</button></p>
        </div>
      </div>
    )
  }

  const handleRate = (qIndex, value) => {
    const updated = [...ratings]
    updated[qIndex] = value
    setRatings(updated)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (ratings.some(r => r === 0)) {
      setError('Please rate all 10 questions before submitting.')
      return
    }
    setLoading(true)
    setError('')
    try {
      await api.post('/student/feedback', {
        assignment_id: assignment.id,
        window_id: window.id,
        q1: ratings[0], q2: ratings[1], q3: ratings[2], q4: ratings[3], q5: ratings[4],
        q6: ratings[5], q7: ratings[6], q8: ratings[7], q9: ratings[8], q10: ratings[9],
        comment: comment || null
      })
      setSuccess(true)
      setTimeout(() => navigate('/student'), 2500)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit feedback')
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
        <Navbar />
        <div className="container" style={{ padding: '80px 24px', textAlign: 'center' }}>
          <div style={{ fontSize: 64, marginBottom: 16 }}>✅</div>
          <h2 style={{ fontSize: 24, fontWeight: 700, marginBottom: 8 }}>Feedback Submitted!</h2>
          <p style={{ color: '#6b7280' }}>Thank you for your feedback. Redirecting to dashboard...</p>
        </div>
      </div>
    )
  }

  const LABELS = ['', 'Poor', 'Fair', 'Good', 'Very Good', 'Excellent']
  const COLORS = ['', '#dc2626', '#d97706', '#ca8a04', '#16a34a', '#15803d']

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      <Navbar />
      <div className="container" style={{ padding: '32px 24px', maxWidth: 800 }}>
        <div style={{ marginBottom: 24 }}>
          <button className="btn btn-ghost btn-sm" onClick={() => navigate('/student')}>← Back</button>
        </div>
        <div className="card" style={{ marginBottom: 20, background: 'linear-gradient(135deg, #dbeafe, #eff6ff)' }}>
          <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 6 }}>{assignment.subject_name}</h2>
          <p style={{ color: '#374151', fontSize: 14 }}>
            <strong>Teacher:</strong> {assignment.teacher_name} &nbsp;·&nbsp;
            <strong>Code:</strong> {assignment.subject_code} &nbsp;·&nbsp;
            <strong>Window:</strong> {window.title}
          </p>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          {QUESTIONS.map((q, i) => (
            <div key={i} className="card" style={{ marginBottom: 16 }}>
              <div style={{ marginBottom: 14 }}>
                <span style={{ fontSize: 12, fontWeight: 600, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Question {i + 1}</span>
                <p style={{ marginTop: 4, fontWeight: 500, color: '#111827', fontSize: 15, lineHeight: 1.5 }}>{q}</p>
              </div>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                {[1, 2, 3, 4, 5].map(val => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => handleRate(i, val)}
                    style={{
                      width: 80,
                      padding: '10px 0',
                      border: `2px solid ${ratings[i] === val ? COLORS[val] : '#e1e4e8'}`,
                      borderRadius: 10,
                      background: ratings[i] === val ? COLORS[val] + '18' : 'transparent',
                      color: ratings[i] === val ? COLORS[val] : '#6b7280',
                      fontWeight: ratings[i] === val ? 700 : 400,
                      cursor: 'pointer',
                      transition: 'all 0.15s',
                      fontFamily: 'inherit',
                      fontSize: 13
                    }}
                  >
                    <div style={{ fontSize: 20 }}>{['😞','😐','🙂','😊','🤩'][val - 1]}</div>
                    <div style={{ marginTop: 2 }}>{LABELS[val]}</div>
                  </button>
                ))}
              </div>
              {ratings[i] > 0 && (
                <div style={{ marginTop: 10, fontSize: 13, color: COLORS[ratings[i]], fontWeight: 600 }}>
                  You selected: {LABELS[ratings[i]]} ({ratings[i]}/5)
                </div>
              )}
            </div>
          ))}

          <div className="card">
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" style={{ fontSize: 15, fontWeight: 600, color: '#374151' }}>Additional Comments (Optional)</label>
              <textarea
                className="form-input"
                rows={4}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share any additional thoughts or suggestions..."
                style={{ resize: 'vertical' }}
              />
            </div>
          </div>

          <div style={{ marginTop: 24, display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
            <button type="button" className="btn btn-ghost" onClick={() => navigate('/student')}>Cancel</button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading || ratings.some(r => r === 0)}
              style={{ padding: '10px 28px' }}
            >
              {loading ? 'Submitting...' : `Submit Feedback (${ratings.filter(r => r > 0).length}/10 rated)`}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
