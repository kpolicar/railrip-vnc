const sceneryItems = [
  { left: '5%', icon: 'fas fa-tree' },
  { left: '14%', icon: 'fas fa-seedling' },
  { left: '28%', icon: 'fas fa-tree' },
  { left: '38%', icon: 'fas fa-house' },
  { left: '50%', icon: 'fas fa-tree' },
  { left: '55%', icon: 'fas fa-tree' },
  { left: '68%', icon: 'fas fa-seedling' },
  { left: '78%', icon: 'fas fa-tree' },
  { left: '88%', icon: 'fas fa-house' },
  { left: '95%', icon: 'fas fa-tree' },
  { left: '105%', icon: 'fas fa-tree' },
  { left: '114%', icon: 'fas fa-seedling' },
  { left: '128%', icon: 'fas fa-tree' },
  { left: '138%', icon: 'fas fa-house' },
  { left: '150%', icon: 'fas fa-tree' },
  { left: '155%', icon: 'fas fa-tree' },
  { left: '168%', icon: 'fas fa-seedling' },
  { left: '178%', icon: 'fas fa-tree' },
  { left: '188%', icon: 'fas fa-house' },
  { left: '195%', icon: 'fas fa-tree' },
]

export default function TrainBanner() {
  return (
    <div className="train-banner">
      <div className="scenery">
        {sceneryItems.map((item, i) => (
          <span key={i} className="scenery-item" style={{ left: item.left }}>
            <i className={item.icon} />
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
          <div className="train-car bg-[#e67e22]">
            <div className="train-wheel w1" />
            <div className="train-wheel w2" />
          </div>
          <div className="train-car bg-[#e74c3c]">
            <div className="train-wheel w1" />
            <div className="train-wheel w2" />
          </div>
        </div>
      </div>
    </div>
  )
}
