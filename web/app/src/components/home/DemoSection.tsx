import { useEffect, useRef, useState, useCallback } from 'react'
import ScrollReveal from '../ScrollReveal'

/* ------------------------------------------------------------------ */
/*  Syntax-highlighted code lines (JSX spans)                         */
/* ------------------------------------------------------------------ */
const codeLines: React.ReactNode[] = [
  // Line 0: # Subscribe to game events via RailRip API
  <><span className="code-comment"># Subscribe to game events via RailRip API</span></>,
  // Line 1: import railrip
  <><span className="code-keyword">import</span> railrip</>,
  // Line 2: (blank)
  <></>,
  // Line 3: rr = railrip.Client(api_key="your-key")
  <>
    <span className="code-variable">rr</span>{' '}
    <span className="code-operator">=</span> railrip.
    <span className="code-function">Client</span>(
    <span className="code-variable">api_key</span>
    <span className="code-operator">=</span>
    <span className="code-string">"your-key"</span>)
  </>,
  // Line 4: (blank)
  <></>,
  // Line 5: # Define where we want the player to go
  <><span className="code-comment"># Define where we want the player to go</span></>,
  // Line 6: target_pos = {"x": 400, "y": 250}
  <>
    <span className="code-variable">target_pos</span>{' '}
    <span className="code-operator">=</span>{' '}
    {'{'}<span className="code-string">"x"</span>
    <span className="code-operator">:</span>{' '}
    <span className="code-number">400</span>
    <span className="code-operator">,</span>{' '}
    <span className="code-string">"y"</span>
    <span className="code-operator">:</span>{' '}
    <span className="code-number">250</span>
    {'}'}
  </>,
  // Line 7: (blank)
  <></>,
  // Line 8: # Listen for player movement packets
  <><span className="code-comment"># Listen for player movement packets</span></>,
  // Line 9: @rr.on("packet:PlayerMove")
  <>
    <span className="code-operator">@</span>
    <span className="code-variable">rr</span>.
    <span className="code-function">on</span>(
    <span className="code-string">"packet:PlayerMove"</span>)
  </>,
  // Line 10: def on_player_move(pkt):
  <>
    <span className="code-keyword">def</span>{' '}
    <span className="code-function">on_player_move</span>(
    <span className="code-variable">pkt</span>):
  </>,
  // Line 11:     x, y = pkt.player.x, pkt.player.y
  <>
    {'    '}<span className="code-variable">x</span>
    <span className="code-operator">,</span>{' '}
    <span className="code-variable">y</span>{' '}
    <span className="code-operator">=</span>{' '}
    <span className="code-variable">pkt</span>.
    <span className="code-property">player</span>.
    <span className="code-property">x</span>
    <span className="code-operator">,</span>{' '}
    <span className="code-variable">pkt</span>.
    <span className="code-property">player</span>.
    <span className="code-property">y</span>
  </>,
  // Line 12:     direction = pkt.player.direction
  <>
    {'    '}<span className="code-variable">direction</span>{' '}
    <span className="code-operator">=</span>{' '}
    <span className="code-variable">pkt</span>.
    <span className="code-property">player</span>.
    <span className="code-property">direction</span>
  </>,
  // Line 13: (blank)
  <></>,
  // Line 14:     # If player is heading the wrong way,
  <><span className="code-comment">{'    '}# If player is heading the wrong way,</span></>,
  // Line 15:     # inject a mouse click to correct course
  <><span className="code-comment">{'    '}# inject a mouse click to correct course</span></>,
  // Line 16:     if direction != get_desired_dir(target_pos):
  <>
    {'    '}<span className="code-keyword">if</span>{' '}
    <span className="code-variable">direction</span>{' '}
    <span className="code-operator">!=</span>{' '}
    <span className="code-function">get_desired_dir</span>(
    <span className="code-variable">target_pos</span>):
  </>,
  // Line 17:         rr.inject_mouse(target_pos["x"], target_pos["y"])
  <>
    {'        '}<span className="code-variable">rr</span>.
    <span className="code-function">inject_mouse</span>(
    <span className="code-variable">target_pos</span>[
    <span className="code-string">"x"</span>],{' '}
    <span className="code-variable">target_pos</span>[
    <span className="code-string">"y"</span>])
  </>,
]

/* ------------------------------------------------------------------ */
/*  Game constants                                                     */
/* ------------------------------------------------------------------ */
const PLAYER_SPEED = 1.5
const PLAYER_SIZE = 16
const PLAYER_COLOR = '#60a5fa'
const MAX_PARTICLES = 80
const GRID_SPACING = 40
const DIRECTION_CHANGE_INTERVAL = 3500

const DIRECTIONS = [
  { x: 1, y: 0 },
  { x: 0.7, y: 0.7 },
  { x: 0, y: 1 },
  { x: -0.7, y: 0.7 },
  { x: -1, y: 0 },
  { x: -0.7, y: -0.7 },
  { x: 0, y: -1 },
  { x: 0.7, y: -0.7 },
]

interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  decay: number
  size: number
  color: string
}

/* ------------------------------------------------------------------ */
/*  DemoSection Component                                              */
/* ------------------------------------------------------------------ */
export default function DemoSection() {
  /* ---------- typing animation state ---------- */
  const [typedCount, setTypedCount] = useState(0)
  const [typing, setTyping] = useState(false)
  const sectionRef = useRef<HTMLDivElement>(null)
  const hasStarted = useRef(false)

  /* start typing when scrolled into view */
  useEffect(() => {
    const el = sectionRef.current
    if (!el) return
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !hasStarted.current) {
            hasStarted.current = true
            setTyping(true)
          }
        })
      },
      { threshold: 0.2 },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  /* type lines one-by-one */
  useEffect(() => {
    if (!typing) return
    if (typedCount >= codeLines.length) {
      setTyping(false)
      return
    }
    const el = codeLines[typedCount] as React.ReactElement<{ children?: React.ReactNode }>
    const isBlank = el && el.props?.children == null
    const delay = isBlank ? 80 : 120
    const timer = setTimeout(() => setTypedCount((c) => c + 1), delay)
    return () => clearTimeout(timer)
  }, [typing, typedCount])

  /* ---------- canvas game ---------- */
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const cursorRef = useRef<HTMLDivElement>(null)
  const ringRef = useRef<HTMLDivElement>(null)

  const playerRef = useRef({
    x: 0,
    y: 0,
    dir: { x: 1, y: 0 },
  })
  const particlesRef = useRef<Particle[]>([])
  const dirIndexRef = useRef(0)
  const showCursorRef = useRef(false)
  const animFrameRef = useRef(0)

  const spawnParticle = useCallback(() => {
    const particles = particlesRef.current
    const player = playerRef.current
    if (particles.length >= MAX_PARTICLES) return
    particles.push({
      x: player.x + (Math.random() - 0.5) * 8,
      y: player.y + (Math.random() - 0.5) * 8,
      vx: -player.dir.x * (0.5 + Math.random() * 1),
      vy: -player.dir.y * (0.5 + Math.random() * 1),
      life: 1,
      decay: 0.008 + Math.random() * 0.012,
      size: 2 + Math.random() * 3,
      color: Math.random() > 0.5 ? '#4ade80' : '#86efac',
    })
  }, [])

  /* game loop */
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let w = 0
    let h = 0
    const resize = () => {
      const rect = canvas.parentElement!.getBoundingClientRect()
      w = rect.width
      h = rect.height
      canvas.width = w * devicePixelRatio
      canvas.height = h * devicePixelRatio
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(canvas.parentElement!)

    const player = playerRef.current
    const particles = particlesRef.current

    /* direction change with cursor animation */
    const changeDirection = () => {
      dirIndexRef.current = (dirIndexRef.current + 1) % DIRECTIONS.length
      if (
        DIRECTIONS[dirIndexRef.current].x === player.dir.x &&
        DIRECTIONS[dirIndexRef.current].y === player.dir.y
      ) {
        dirIndexRef.current = (dirIndexRef.current + 1) % DIRECTIONS.length
      }

      const newDir = DIRECTIONS[dirIndexRef.current]
      const cx = w / 2
      const cy = h / 2
      const offset = 60 + Math.random() * 40
      const cursorX = cx + newDir.x * offset
      const cursorY = cy + newDir.y * offset

      showCursorRef.current = true
      if (cursorRef.current) {
        cursorRef.current.style.left = `${cursorX}px`
        cursorRef.current.style.top = `${cursorY}px`
        cursorRef.current.style.opacity = '1'
      }

      setTimeout(() => {
        if (ringRef.current) {
          ringRef.current.style.left = `${cursorX}px`
          ringRef.current.style.top = `${cursorY}px`
          ringRef.current.classList.remove('active')
          void ringRef.current.offsetWidth
          ringRef.current.classList.add('active')
        }

        setTimeout(() => {
          player.dir.x = newDir.x
          player.dir.y = newDir.y
        }, 150)
      }, 850)

      setTimeout(() => {
        if (cursorRef.current) {
          cursorRef.current.style.opacity = '0'
        }
        showCursorRef.current = false
      }, 1800)
    }

    const dirInterval = setInterval(changeDirection, DIRECTION_CHANGE_INTERVAL)
    const initialTimeout = setTimeout(changeDirection, 1500)

    const loop = () => {
      ctx.save()
      ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0)

      // Clear with dark background
      ctx.fillStyle = '#0f1923'
      ctx.fillRect(0, 0, w, h)

      // Camera follows player — player always at center
      const camX = player.x - w / 2
      const camY = player.y - h / 2

      // Grid dots
      ctx.fillStyle = 'rgba(255,255,255,0.04)'
      const startGX = Math.floor(camX / GRID_SPACING) * GRID_SPACING
      const startGY = Math.floor(camY / GRID_SPACING) * GRID_SPACING
      for (let gx = startGX; gx < camX + w + GRID_SPACING; gx += GRID_SPACING) {
        for (let gy = startGY; gy < camY + h + GRID_SPACING; gy += GRID_SPACING) {
          ctx.beginPath()
          ctx.arc(gx - camX, gy - camY, 1.5, 0, Math.PI * 2)
          ctx.fill()
        }
      }

      // Update & draw particles
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i]
        p.x += p.vx
        p.y += p.vy
        p.vx *= 0.98
        p.vy *= 0.98
        p.life -= p.decay
        if (p.life <= 0) {
          particles.splice(i, 1)
          continue
        }
        const sx = p.x - camX
        const sy = p.y - camY
        ctx.globalAlpha = p.life * 0.6
        ctx.fillStyle = p.color
        ctx.beginPath()
        ctx.arc(sx, sy, p.size * p.life, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.globalAlpha = 1

      // Move player
      player.x += player.dir.x * PLAYER_SPEED
      player.y += player.dir.y * PLAYER_SPEED

      // Spawn particles
      if (Math.random() > 0.3) spawnParticle()

      // Player is always at center of screen
      const px = w / 2
      const py = h / 2

      // Player shadow
      ctx.fillStyle = 'rgba(0,0,0,0.3)'
      ctx.beginPath()
      ctx.ellipse(px, py + PLAYER_SIZE + 3, PLAYER_SIZE * 0.9, 4, 0, 0, Math.PI * 2)
      ctx.fill()

      // Player body
      ctx.fillStyle = PLAYER_COLOR
      ctx.beginPath()
      ctx.arc(px, py, PLAYER_SIZE, 0, Math.PI * 2)
      ctx.fill()

      // Player inner glow
      const grad = ctx.createRadialGradient(px - 3, py - 4, 0, px, py, PLAYER_SIZE)
      grad.addColorStop(0, 'rgba(255,255,255,0.2)')
      grad.addColorStop(1, 'rgba(255,255,255,0)')
      ctx.fillStyle = grad
      ctx.beginPath()
      ctx.arc(px, py, PLAYER_SIZE, 0, Math.PI * 2)
      ctx.fill()

      // Player eyes (looking in direction of movement)
      const eyeAngle = Math.atan2(player.dir.y, player.dir.x)
      const eyeDist = 5
      const eyeSize = 3.5
      const ex1 = px + Math.cos(eyeAngle - 0.5) * eyeDist
      const ey1 = py + Math.sin(eyeAngle - 0.5) * eyeDist
      const ex2 = px + Math.cos(eyeAngle + 0.5) * eyeDist
      const ey2 = py + Math.sin(eyeAngle + 0.5) * eyeDist

      ctx.fillStyle = '#fff'
      ctx.beginPath()
      ctx.arc(ex1, ey1, eyeSize, 0, Math.PI * 2)
      ctx.fill()
      ctx.beginPath()
      ctx.arc(ex2, ey2, eyeSize, 0, Math.PI * 2)
      ctx.fill()

      // Pupils
      const pupilOff = 1.5
      ctx.fillStyle = '#1a1a2e'
      ctx.beginPath()
      ctx.arc(ex1 + Math.cos(eyeAngle) * pupilOff, ey1 + Math.sin(eyeAngle) * pupilOff, 1.8, 0, Math.PI * 2)
      ctx.fill()
      ctx.beginPath()
      ctx.arc(ex2 + Math.cos(eyeAngle) * pupilOff, ey2 + Math.sin(eyeAngle) * pupilOff, 1.8, 0, Math.PI * 2)
      ctx.fill()

      // Direction indicator (dashed line)
      ctx.strokeStyle = 'rgba(96, 165, 250, 0.3)'
      ctx.lineWidth = 2
      ctx.setLineDash([4, 4])
      ctx.beginPath()
      ctx.moveTo(px + player.dir.x * (PLAYER_SIZE + 5), py + player.dir.y * (PLAYER_SIZE + 5))
      ctx.lineTo(px + player.dir.x * (PLAYER_SIZE + 25), py + player.dir.y * (PLAYER_SIZE + 25))
      ctx.stroke()
      ctx.setLineDash([])

      // HUD overlay
      ctx.fillStyle = 'rgba(255,255,255,0.5)'
      ctx.font = '10px Inter, sans-serif'
      ctx.fillText(`pos: (${Math.round(player.x)}, ${Math.round(player.y)})`, 12, 20)
      ctx.fillText(`dir: (${player.dir.x.toFixed(1)}, ${player.dir.y.toFixed(1)})`, 12, 34)

      // Status indicator (dot + text)
      const isCorrecting = showCursorRef.current
      ctx.fillStyle = isCorrecting ? 'rgba(255,107,53,0.8)' : 'rgba(74,222,128,0.8)'
      ctx.beginPath()
      ctx.arc(w - 20, 20, 5, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = 'rgba(255,255,255,0.5)'
      ctx.textAlign = 'right'
      ctx.fillText(isCorrecting ? 'CORRECTING' : 'ON TRACK', w - 32, 24)
      ctx.textAlign = 'left'

      ctx.restore()
      animFrameRef.current = requestAnimationFrame(loop)
    }

    animFrameRef.current = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(animFrameRef.current)
      clearInterval(dirInterval)
      clearTimeout(initialTimeout)
      ro.disconnect()
    }
  }, [spawnParticle])

  /* ---------------------------------------------------------------- */
  /*  Render                                                           */
  /* ---------------------------------------------------------------- */
  return (
    <section
      ref={sectionRef}
      id="demo"
      style={{
        background: 'var(--bg-secondary)',
        padding: 'var(--section-gap) 0',
        position: 'relative',
      }}
    >
      <div className="container" style={{ maxWidth: 'var(--max-width)', margin: '0 auto', padding: '0 24px' }}>
        {/* Section header */}
        <div style={{ textAlign: 'center', marginBottom: '64px' }}>
          <p className="section-label">Example</p>
          <h2 className="section-title">
            See it in <span className="highlight">action</span>
          </h2>
          <p className="section-subtitle" style={{ margin: '0 auto' }}>
            Subscribe to game events, detect the player's movement, and inject corrective mouse input — all through the RailRip API.
          </p>
        </div>

        {/* Two-column grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '40px',
            alignItems: 'start',
          }}
        >
          {/* Left: code editor */}
          <ScrollReveal direction="left">
            <div className="code-editor">
              <div className="code-titlebar">
                <span className="code-dot red" />
                <span className="code-dot yellow" />
                <span className="code-dot green" />
                <span className="code-filename">cheat.py — RailRip SDK</span>
              </div>
              <div className="code-body">
                {codeLines.map((line, i) => (
                  <div
                    key={i}
                    className={`line${i < typedCount ? ' typed' : ''}`}
                  >
                    {line}
                    {i === typedCount - 1 && typing && (
                      <span className="code-cursor" />
                    )}
                  </div>
                ))}
                {/* show cursor at end when done */}
                {!typing && typedCount >= codeLines.length && (
                  <span className="code-cursor" />
                )}
              </div>
            </div>
          </ScrollReveal>

          {/* Right: canvas game demo */}
          <ScrollReveal direction="right">
            <div className="browser-window">
              {/* Win11 title bar */}
              <div className="win11-titlebar">
                <div className="win11-title">
                  <i className="fas fa-gamepad" style={{ fontSize: '12px', color: '#60a5fa' }} />
                  Road Runner
                </div>
                <div className="win11-controls">
                  <div className="win11-btn">&#x2013;</div>
                  <div className="win11-btn">&#9723;</div>
                  <div className="win11-btn" style={{ borderRadius: '0 14px 0 0' }}>&#10005;</div>
                </div>
              </div>

              {/* Canvas area */}
              <div className="browser-canvas-wrap">
                <canvas ref={canvasRef} id="demoCanvas" />

                {/* RailRip cursor */}
                <div ref={cursorRef} className="demo-cursor" style={{ opacity: 0, left: -60, top: -60 }}>
                  <svg viewBox="0 0 24 24" fill="none">
                    <path
                      d="M5.5 3.21V20.8c0 .45.54.67.86.35l4.86-4.86h6.29c.44 0 .66-.54.35-.85L5.85 3.21c-.31-.32-.85-.1-.85.35l.5-.35z"
                      fill="#fff"
                      stroke="#000"
                      strokeWidth="1"
                    />
                  </svg>
                  <span className="cursor-label">RailRip</span>
                </div>

                {/* Click ring */}
                <div ref={ringRef} className="cursor-click-ring" />
              </div>
            </div>
          </ScrollReveal>
        </div>
      </div>

      {/* Responsive */}
      <style>{`
        @media (max-width: 900px) {
          #demo .container > div:last-child {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </section>
  )
}
