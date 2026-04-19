export default function Modal({ title, children, onClose, footer }) {
  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:20 }}>
          <h2 className="modal-title">{title}</h2>
          <button
            onClick={onClose}
            style={{
              background:'none', border:'none', fontSize:22, cursor:'pointer',
              color:'#7a8fb5', lineHeight:1, padding:'4px 8px', borderRadius:6,
              transition:'all 0.15s'
            }}
            onMouseEnter={e => { e.target.style.background='#fee2e2'; e.target.style.color='#c0311e'; }}
            onMouseLeave={e => { e.target.style.background='none'; e.target.style.color='#7a8fb5'; }}
          >×</button>
        </div>
        {children}
        {footer && <div className="modal-footer">{footer}</div>}
      </div>
    </div>
  )
}
