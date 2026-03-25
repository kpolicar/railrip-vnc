import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import ScrollReveal from '../ScrollReveal'

const antiCheats = [
  'EasyAntiCheat',
  'Riot Vanguard',
  'Valve Anti-Cheat (VAC)',
  'FairFight',
  'BattlEye',
]

const swapPairs = [
  { original: 'win32api', replacement: 'railrip.win32' },
  { original: 'scapy.all', replacement: 'railrip.scapy' },
]

export default function Audience() {
  const { t } = useTranslation()
  const [showRailrip, setShowRailrip] = useState(false)
  const line1Ref = useRef<HTMLSpanElement>(null)
  const line2Ref = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const interval = setInterval(() => {
      setShowRailrip((prev) => {
        const next = !prev

        const refs = [line1Ref.current, line2Ref.current]
        refs.forEach((el) => {
          if (!el) return
          el.classList.remove('plug-swap-highlight-win32', 'plug-swap-highlight-rr')
          void el.offsetWidth
          el.classList.add(next ? 'plug-swap-highlight-rr' : 'plug-swap-highlight-win32')
          setTimeout(() => {
            el.classList.remove('plug-swap-highlight-win32', 'plug-swap-highlight-rr')
          }, 800)
        })

        return next
      })
    }, 2200)

    return () => clearInterval(interval)
  }, [])

  const mod1 = showRailrip ? swapPairs[0].replacement : swapPairs[0].original
  const mod2 = showRailrip ? swapPairs[1].replacement : swapPairs[1].original

  return (
    <section className="section" id="audience">
      <div className="container">
        <ScrollReveal>
          <div className="text-center">
            <p className="section-label">{t('audience.label')}</p>
            <h2 className="section-title">
              {t('audience.title')} <span className="highlight">{t('audience.titleHighlight')}</span>
            </h2>
            <p className="section-subtitle mx-auto">
              {t('audience.subtitle')}
            </p>
          </div>
        </ScrollReveal>

        <div className="grid grid-cols-2 gap-8 mt-12 max-[900px]:grid-cols-1">
          {/* Left card: Cheat Developers */}
          <ScrollReveal direction="left">
            <div className="bg-bg-card border border-border rounded-2xl px-8 py-9">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-[rgba(255,107,53,0.1)] border border-[rgba(255,107,53,0.25)] text-accent text-[1.2rem] mb-[18px]">
                <i className="fas fa-code" />
              </div>
              <div className="text-[1.3rem] font-bold text-text-primary mb-4">{t('audience.cheatDevTitle')}</div>
              <div className="text-[0.92rem] text-text-secondary leading-[1.7] mb-5">
                {t('audience.cheatDevDesc')}
              </div>

              <div className="bg-[rgba(248,113,113,0.06)] border border-[rgba(248,113,113,0.2)] rounded-[10px] px-[18px] py-[14px] mb-5">
                <div className="text-[0.8rem] font-bold text-rr-red mb-1.5 uppercase tracking-[0.5px]">
                  <i className="fas fa-exclamation-triangle mr-1.5" /> {t('audience.warningTitle')}
                </div>
                <div className="text-[0.82rem] text-text-muted leading-normal">
                  {t('audience.warningDesc')}
                </div>
              </div>

              <div className="mt-1">
                <div className="text-[0.75rem] font-semibold text-text-muted mb-2.5 uppercase tracking-[1px]">
                  {t('audience.worksAgainst')}
                </div>
                <div className="flex flex-wrap gap-2">
                  {antiCheats.map((ac) => (
                    <span key={ac} className="inline-flex items-center gap-[5px] px-3 py-[5px] rounded-full text-[0.75rem] font-semibold bg-[rgba(74,222,128,0.08)] border border-[rgba(74,222,128,0.25)] text-rr-green">
                      <i className="fas fa-check text-rr-green text-[0.65rem]" />
                      {ac}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </ScrollReveal>

          {/* Right card: Plug-and-Play Integration */}
          <ScrollReveal direction="right">
            <div className="bg-bg-card border border-border rounded-2xl px-8 py-9">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-[rgba(255,107,53,0.1)] border border-[rgba(255,107,53,0.25)] text-accent text-[1.2rem] mb-[18px]">
                <i className="fas fa-plug" />
              </div>
              <div className="text-[1.3rem] font-bold text-text-primary mb-4">{t('audience.plugPlayTitle')}</div>
              <div className="text-[0.92rem] text-text-secondary leading-[1.7] mb-4">
                {t('audience.plugPlayDesc')}
              </div>

              <div className="code-editor">
                <div className="code-titlebar">
                  <span className="code-dot red" />
                  <span className="code-dot yellow" />
                  <span className="code-dot green" />
                  <span className="code-filename">{t('audience.codeFilename')}</span>
                </div>
                <div className="code-body min-h-0 px-5 py-4">
                  {/* Comment */}
                  <div className="line typed">
                    <span className="code-comment">{t('audience.codeComment')}</span>
                  </div>
                  {/* Blank */}
                  <div className="line typed">&nbsp;</div>
                  {/* import win32api/railrip.win32 as win32 */}
                  <div className="line typed">
                    <span className="plug-swap-line" ref={line1Ref}>
                      <span className="code-keyword">import </span>
                      <span
                        className={
                          showRailrip
                            ? 'plug-swap-module plug-swap-railrip'
                            : 'plug-swap-module'
                        }
                      >
                        {mod1}
                      </span>
                      <span className="code-keyword"> as </span>
                      <span className="code-variable">win32</span>
                    </span>
                  </div>
                  {/* import scapy.all/railrip.scapy as scapy */}
                  <div className="line typed">
                    <span className="plug-swap-line" ref={line2Ref}>
                      <span className="code-keyword">import </span>
                      <span
                        className={
                          showRailrip
                            ? 'plug-swap-module plug-swap-railrip'
                            : 'plug-swap-module'
                        }
                      >
                        {mod2}
                      </span>
                      <span className="code-keyword"> as </span>
                      <span className="code-variable">scapy</span>
                    </span>
                  </div>
                  {/* Blank */}
                  <div className="line typed">&nbsp;</div>
                  {/* Comment */}
                  <div className="line typed">
                    <span className="code-comment">{t('audience.codeComment2')}</span>
                  </div>
                  {/* win32.SendMessage(...) */}
                  <div className="line typed">
                    <span className="code-variable">win32</span>.
                    <span className="code-function">SendMessage</span>(
                    <span className="code-variable">hwnd</span>,{' '}
                    <span className="code-variable">WM_KEYDOWN</span>,{' '}
                    <span className="code-variable">VK_W</span>,{' '}
                    <span className="code-number">0</span>)
                  </div>
                  {/* Blank */}
                  <div className="line typed">&nbsp;</div>
                  {/* def process_packet(pkt): */}
                  <div className="line typed">
                    <span className="code-keyword">def </span>
                    <span className="code-function">process_packet</span>(
                    <span className="code-variable">pkt</span>):
                  </div>
                  {/* print(pkt.summary()) */}
                  <div className="line typed">
                    {'    '}<span className="code-variable">print</span>(
                    <span className="code-variable">pkt</span>.
                    <span className="code-function">summary</span>())
                  </div>
                  {/* scapy.sniff(...) */}
                  <div className="line typed">
                    <span className="code-variable">scapy</span>.
                    <span className="code-function">sniff</span>(
                    <span className="code-variable">prn</span>=
                    <span className="code-variable">process_packet</span>,{' '}
                    <span className="code-variable">count</span>=
                    <span className="code-number">10</span>)
                  </div>
                </div>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  )
}
