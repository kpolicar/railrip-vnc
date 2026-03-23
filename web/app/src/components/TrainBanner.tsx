const sceneryItems = [
  { left: '5%', emoji: '\u{1F332}' },
  { left: '14%', emoji: '\u{1F33F}' },
  { left: '28%', emoji: '\u{1F332}' },
  { left: '38%', emoji: '\u{1F3E0}' },
  { left: '50%', emoji: '\u{1F332}' },
  { left: '55%', emoji: '\u{1F332}' },
  { left: '68%', emoji: '\u{1F33F}' },
  { left: '78%', emoji: '\u{1F332}' },
  { left: '88%', emoji: '\u{1F3E0}' },
  { left: '95%', emoji: '\u{1F332}' },
  { left: '105%', emoji: '\u{1F332}' },
  { left: '114%', emoji: '\u{1F33F}' },
  { left: '128%', emoji: '\u{1F332}' },
  { left: '138%', emoji: '\u{1F3E0}' },
  { left: '150%', emoji: '\u{1F332}' },
  { left: '155%', emoji: '\u{1F332}' },
  { left: '168%', emoji: '\u{1F33F}' },
  { left: '178%', emoji: '\u{1F332}' },
  { left: '188%', emoji: '\u{1F3E0}' },
  { left: '195%', emoji: '\u{1F332}' },
]

export default function TrainBanner() {
  return (
    <div className="train-banner">
      <div className="scenery">
        {sceneryItems.map((item, i) => (
          <span key={i} className="scenery-item" style={{ left: item.left }}>
            {item.emoji}
          </span>
        ))}
      </div>
      <div className="train-tracks" />
      <div className="train-wrapper">
        <div className="smoke-container">
          <div className="smoke-puff" />
          <div className="smoke-puff" />
          <div className="smoke-puff" />
        </div>
        <div className="train-engine">
          <div className="train-loco">
            <div className="train-window" />
            <div className="train-wheel w1" />
            <div className="train-wheel w2" />
          </div>
          <div className="train-car">
            <div className="train-wheel w1" />
            <div className="train-wheel w2" />
          </div>
          <div className="train-car" style={{ background: '#e67e22' }}>
            <div className="train-wheel w1" />
            <div className="train-wheel w2" />
          </div>
          <div className="train-car" style={{ background: '#e74c3c' }}>
            <div className="train-wheel w1" />
            <div className="train-wheel w2" />
          </div>
        </div>
      </div>
    </div>
  )
}
