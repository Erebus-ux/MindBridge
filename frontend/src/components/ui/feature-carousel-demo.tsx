import { FeatureCarousel } from "./feature-carousel"

import dashboardImg from "../../assets/feat-dashboard.png"
import weeklyImg     from "../../assets/feat-weekly.png"
import journalImg    from "../../assets/feat-journal.png"
import growthImg     from "../../assets/feat-growth.png"

const steps = [
  {
    id: "1",
    name: "Dashboard",
    title: "Insightful Dashboard",
    description:
      "Your emotional health at a glance. See mood trends, daily highlights, and personalized insights the moment you open the app.",
  },
  {
    id: "2",
    name: "Reports",
    title: "Weekly Mood Reports",
    description:
      "Deep-dive analysis of your emotional patterns. Our AI summarizes your week, highlights breakthroughs, and flags areas to watch.",
  },
  {
    id: "3",
    name: "Journal",
    title: "Smart Mood Journal",
    description:
      "Write freely. Our on-device SLM reads your context, predicts your emotional state, and replies with empathy - no cloud needed.",
  },
  {
    id: "4",
    name: "Growth",
    title: "Journey to Wellness",
    description:
      "Track your progress with streak calendars, milestone badges, and a rising wellness score that shows how far you have come.",
  },
] as const

const images = [
  { primary: dashboardImg, secondary: weeklyImg,  alt: "Dashboard and weekly report preview" },
  { primary: weeklyImg,    secondary: dashboardImg, alt: "Weekly mood report" },
  { primary: journalImg,   secondary: undefined,   alt: "Mood journal chat interface" },
  { primary: growthImg,    secondary: undefined,   alt: "Wellness growth tracker" },
]

const FeatureCarouselDemo = () => (
  <div className="w-full max-w-6xl mx-auto py-16 px-4">
    {/* Section heading */}
    <div className="text-center mb-12">
      <span className="inline-block mb-3 text-xs font-semibold tracking-widest uppercase text-blue-400 border border-blue-500/30 rounded-full px-4 py-1 bg-blue-500/10">
        Product Tour
      </span>
      <h2 className="text-4xl md:text-5xl font-bold text-white tracking-tight mb-4">
        Everything you need,{" "}
        <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-teal-400">
          in one place
        </span>
      </h2>
      <p className="text-neutral-400 text-lg max-w-2xl mx-auto">
        From real-time emotional support to long-term wellness tracking —
        MindBridge has you covered at every step.
      </p>
    </div>

    {/* Carousel */}
    <div className="rounded-[36px] bg-white/5 p-2 border border-white/10 shadow-2xl shadow-black/40 backdrop-blur-sm">
      <FeatureCarousel steps={steps} images={images} />
    </div>
  </div>
)

export default FeatureCarouselDemo
