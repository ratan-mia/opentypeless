import { useEffect, useRef } from 'react'
import { useReducedMotion } from 'framer-motion'
import { useAppStore } from '../../stores/appStore'
import { waveformLevel } from '../../lib/waveformLevel'

/** Even count so the wave mirrors left/right like a voice equalizer. */
const BAR_COUNT = 12
const MIN_HEIGHT = 3
const MAX_HEIGHT = 22
const UPDATE_MS = 32
const ATTACK = 0.58
const DECAY = 0.72
const IDLE_BREATH = 0.18

export function Waveform({ dim = false }: { dim?: boolean }) {
  const barsRef = useRef<(HTMLDivElement | null)[]>([])
  const levels = useRef<number[]>(Array(BAR_COUNT).fill(0))
  const phase = useRef(0)
  const reduced = useReducedMotion()

  useEffect(() => {
    const apply = () => {
      barsRef.current.forEach((bar, i) => {
        if (!bar) return
        const level = levels.current[i]
        bar.style.height = `${MIN_HEIGHT + (MAX_HEIGHT - MIN_HEIGHT) * level}px`
        bar.style.opacity = String(0.35 + level * 0.65)
      })
    }

    const center = (BAR_COUNT - 1) / 2
    const timer = window.setInterval(() => {
      phase.current += 0.22
      const volume = waveformLevel(useAppStore.getState().audioVolume)
      const speaking = volume > 0.04
      levels.current = levels.current.map((previous, i) => {
        const distance = Math.abs(i - center) / center
        const envelope = 1 - distance * 0.48
        const ripple =
          speaking && !reduced
            ? 0.18 * Math.sin(phase.current * 1.2 + i * 0.85) * (0.35 + distance * 0.65)
            : 0
        const breath = reduced
          ? 0
          : IDLE_BREATH * (0.5 + 0.5 * Math.sin(phase.current + i * 0.5 + distance))
        const idle = !speaking && previous < 0.05 ? 0 : breath * (1 - distance * 0.35)
        const target = Math.min(1, Math.max(idle, volume * envelope + ripple))
        if (reduced) return Math.min(1, Math.max(0, volume * envelope))
        const rate = target > previous ? ATTACK : DECAY
        return previous + (target - previous) * rate
      })
      apply()
    }, UPDATE_MS)
    return () => window.clearInterval(timer)
  }, [reduced])

  return (
    <div
      className={`capsule-waveform ${dim ? 'is-dim' : ''}`}
      aria-hidden="true"
      data-waveform=""
    >
      <span className="capsule-waveform-live" data-waveform-live="" />
      <div className="capsule-waveform-bars">
        {Array.from({ length: BAR_COUNT }).map((_, i) => (
          <div
            key={i}
            ref={(el) => {
              barsRef.current[i] = el
            }}
            data-waveform-bar=""
            className="capsule-waveform-bar"
            style={{ height: MIN_HEIGHT, opacity: 0.35 }}
          />
        ))}
      </div>
    </div>
  )
}
