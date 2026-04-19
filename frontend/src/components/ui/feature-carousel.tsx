import {
  forwardRef,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react"
import clsx from "clsx"
import { AnimatePresence, motion } from "framer-motion"
import Balancer from "react-wrap-balancer"
import { cn } from "@/lib/utils"

// ─── Types ────────────────────────────────────────────────────────────────────

interface Step {
  id: string
  name: string
  title: string
  description: string
}

export interface FeatureCarouselProps {
  steps: readonly Step[]
  images: {
    /** Two images side-by-side (steps 0 & 1) */
    primary: string
    secondary?: string
    alt: string
  }[]
  bgClass?: string
}

// ─── Auto-cycler hook ─────────────────────────────────────────────────────────

function useNumberCycler(total: number, interval = 4500) {
  const [current, setCurrent] = useState(0)
  const timer = useRef<ReturnType<typeof setTimeout>>()

  const reset = useCallback(() => {
    clearTimeout(timer.current)
    timer.current = setTimeout(() => {
      setCurrent((p) => (p + 1) % total)
    }, interval)
  }, [total, interval])

  const advance = useCallback(
    (to?: number) => {
      setCurrent(to !== undefined ? to : (p) => (p + 1) % total)
      reset()
    },
    [total, reset]
  )

  useEffect(() => {
    reset()
    return () => clearTimeout(timer.current)
  }, [reset])

  return { current, advance }
}

// ─── Step pill indicators ─────────────────────────────────────────────────────

function StepPills({
  steps,
  current,
  onSelect,
}: {
  steps: readonly Step[]
  current: number
  onSelect: (i: number) => void
}) {
  return (
    <div className="flex items-center gap-2 flex-wrap">
      {steps.map((step, i) => {
        const done = i < current
        const active = i === current
        return (
          <button
            key={step.id}
            onClick={() => onSelect(i)}
            className={cn(
              "flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-medium transition-all duration-300 cursor-pointer",
              done && "bg-white/20 text-white/70",
              active && "bg-blue-600/80 text-white shadow-lg shadow-blue-500/30",
              !done && !active && "bg-white/5 text-white/30"
            )}
          >
            {done ? (
              <svg
                viewBox="0 0 16 16"
                fill="currentColor"
                className="w-3.5 h-3.5 text-green-400"
              >
                <path d="M13.78 4.22a.75.75 0 0 1 0 1.06l-7.25 7.25a.75.75 0 0 1-1.06 0L2.22 9.28a.75.75 0 0 1 1.06-1.06L6 10.94l6.72-6.72a.75.75 0 0 1 1.06 0Z" />
              </svg>
            ) : (
              <span
                className={cn(
                  "flex h-3.5 w-3.5 items-center justify-center rounded-full text-[10px] font-bold",
                  active ? "bg-white/20" : "bg-white/10"
                )}
              >
                {i + 1}
              </span>
            )}
            {step.name}
          </button>
        )
      })}
    </div>
  )
}

// ─── Image slot ───────────────────────────────────────────────────────────────

const ScreenShot = forwardRef<
  HTMLImageElement,
  {
    src: string
    alt: string
    className?: string
    style?: React.CSSProperties
  }
>(({ src, alt, className, style }, ref) => (
  <img
    ref={ref}
    src={src}
    alt={alt}
    className={cn(
      "absolute rounded-2xl border border-white/10 shadow-2xl shadow-black/50 object-cover object-top pointer-events-none",
      className
    )}
    style={style}
  />
))
ScreenShot.displayName = "ScreenShot"

const AnimatedShot = motion(ScreenShot)

// ─── Main component ───────────────────────────────────────────────────────────

export function FeatureCarousel({
  steps,
  images,
  bgClass,
}: FeatureCarouselProps) {
  const { current, advance } = useNumberCycler(steps.length)
  const img = images[current]
  const hasSecondary = !!img?.secondary

  return (
    <div
      className={cn(
        "relative w-full overflow-hidden rounded-3xl border border-white/10 min-h-[480px]",
        "bg-gradient-to-br from-neutral-950 via-neutral-900 to-neutral-800",
        bgClass
      )}
      onClick={() => advance()}
    >
      {/* ── Content ── */}
      <div className="relative z-10 p-8 md:p-10 flex flex-col gap-4 max-w-sm">
        {/* Step pills */}
        <StepPills steps={steps} current={current} onSelect={advance} />

        {/* Text */}
        <AnimatePresence mode="wait">
          <motion.div
            key={current}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.35, ease: [0.23, 1, 0.32, 1] }}
            className="flex flex-col gap-2"
          >
            <h2 className="text-2xl md:text-3xl font-bold text-white tracking-tight">
              {steps[current].title}
            </h2>
            <p className="text-neutral-400 text-base leading-relaxed">
              <Balancer>{steps[current].description}</Balancer>
            </p>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* ── Floating screenshots ── */}
      <AnimatePresence mode="wait">
        <motion.div
          key={current}
          className="absolute inset-0 pointer-events-none"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4 }}
        >
          {/* Primary image */}
          {img?.primary && (
            <AnimatedShot
              src={img.primary}
              alt={img.alt}
              initial={{ opacity: 0, x: 40, scale: 0.97 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.5, ease: [0.23, 1, 0.32, 1] }}
              className={cn(
                "w-[52%]",
                hasSecondary
                  ? "left-[36%] top-[14%] h-[80%]"
                  : "left-[38%] top-[8%] h-[88%]"
              )}
            />
          )}

          {/* Secondary image */}
          {img?.secondary && (
            <AnimatedShot
              src={img.secondary}
              alt={img.alt}
              initial={{ opacity: 0, x: 60, scale: 0.95 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{
                duration: 0.5,
                delay: 0.1,
                ease: [0.23, 1, 0.32, 1],
              }}
              className="w-[38%] left-[61%] top-[28%] h-[68%]"
            />
          )}
        </motion.div>
      </AnimatePresence>

      {/* ── Gradient fade on right edge over images ── */}
      <div className="absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-neutral-950/60 to-transparent pointer-events-none z-20" />
      <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-neutral-950/70 to-transparent pointer-events-none z-20" />

      {/* Click hint */}
      <div className="absolute bottom-5 right-6 z-30 text-xs text-white/25 select-none">
        Click to advance →
      </div>
    </div>
  )
}

FeatureCarousel.displayName = "FeatureCarousel"
