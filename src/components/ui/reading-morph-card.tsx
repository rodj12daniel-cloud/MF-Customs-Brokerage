"use client"

import * as React from "react"

export interface ReadingStat {
  value: string
  label: string
  restOnly?: boolean
}

export interface ReadingScene {
  src: string
  alt: string
}

export interface ReadingMorphCardProps {
  title?: string
  author?: string
  synopsis?: string
  stats?: ReadingStat[]
  scenes?: ReadingScene[]
  resumeLabel?: string
  onResume?: () => void
  open?: boolean
  width?: string
  height?: string
  fontHref?: string | null
  className?: string
}

const FONT_HREF = "https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600&display=swap"

export const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x)
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t
export function seg(x: number, a: number, b: number) {
  const t = clamp01((x - a) / (b - a))
  return t * t * (3 - 2 * t)
}
export function springStep(x: number, v: number, target: number, omega: number, dt: number) {
  const d = x - target
  const c = v + omega * d
  const e = Math.exp(-omega * dt)
  return [target + (d + c * dt) * e, (c - omega * (d + c * dt)) * e]
}

type Box = { x: number; y: number; w: number; h: number }
type Geo = {
  frame: [Box, Box]
  title: [Box, Box]
  author: [Box, Box]
  btn: [Box, Box]
  stats: [Box, Box][]
  dividers: Box[]
  synopsis: Box
}

const css = `
.rmc-card{position:relative;flex:none;max-width:100%;overflow:hidden;border-radius:22px;contain:layout paint;isolation:isolate;background:#fff;font-family:"DM Sans","Segoe UI",sans-serif;-webkit-tap-highlight-color:transparent;outline:none;box-shadow:0 28px 60px -24px rgba(0,0,0,.45),0 0 0 1px rgba(0,0,0,.06)}
.rmc-card *,.rmc-card *::before,.rmc-card *::after{box-sizing:border-box}
.rmc-card img{max-width:none}
.rmc-card:focus-visible{box-shadow:0 28px 60px -24px rgba(0,0,0,.45),0 0 0 2px #c63636}
.rmc-ghost{position:absolute;inset:0;visibility:hidden;pointer-events:none;display:flex;flex-direction:column}
.rmc-ghost-a{padding:22px 24px;container-type:inline-size}
.rmc-ghost-a .rmc-head{display:flex;align-items:center;gap:14px}
.rmc-ghost-a .rmc-headtxt{flex:1;min-width:0}
.rmc-ghost-a .rmc-gstats{margin-top:auto;display:grid;grid-template-columns:repeat(3,minmax(0,1fr))}
.rmc-ghost-a .rmc-gstat{padding:0 10px 0 14px}
.rmc-ghost-a .rmc-gstat:first-child{padding-left:0}
.rmc-ghost-b{padding:7px;container-type:inline-size}
.rmc-ghost-b .rmc-gframe{flex:1 1 auto;min-height:96px}
.rmc-ghost-b .rmc-body{flex:none;padding:16px 12px 10px}
.rmc-ghost-b .rmc-foot{display:flex;align-items:center;gap:10px 16px;margin-top:16px}
.rmc-ghost-b .rmc-gstats{display:flex;gap:17px}
.rmc-ghost-b .rmc-gbtn{margin-left:auto}
.rmc-t{display:block;white-space:normal;overflow:visible;overflow-wrap:normal;word-break:normal;text-overflow:clip;font-weight:600;letter-spacing:-.02em;line-height:1.18}
.rmc-a{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:13px;line-height:1.3;margin-top:4px}
.rmc-syn{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:3;overflow:hidden;font-size:13px;line-height:1.5;margin:14px 0 0;color:#76767b;font-weight:400}
.rmc-gs{display:inline-block;vertical-align:top}
.rmc-sv{display:block;font-size:16.5px;line-height:1.2;letter-spacing:-.01em;white-space:nowrap}
.rmc-sl{display:block;font-size:12px;line-height:1.3;margin-top:3px;white-space:nowrap}
.rmc-gbtn{flex:none;display:inline-flex;align-items:center;justify-content:center;border-radius:999px;font-size:13px;line-height:1;white-space:nowrap}
.rmc-ghost-a .rmc-gbtn{height:38px;padding:0 20px}
.rmc-ghost-b .rmc-gbtn{height:42px;padding:0 20px}
.rmc-live{position:absolute;left:0;top:0;will-change:transform}
.rmc-ink>span{display:block}
.rmc-ink>.rmc-inkd{position:absolute;left:0;top:0;width:100%}
.rmc-inkl .rmc-t,.rmc-inkl .rmc-sv{color:#f6f4f0}.rmc-inkd .rmc-t,.rmc-inkd .rmc-sv{color:#141416}
.rmc-inkl .rmc-a{color:rgba(246,244,240,.68)}.rmc-inkd .rmc-a{color:#2a2a2d}
.rmc-inkl .rmc-sl{color:rgba(246,244,240,.62)}.rmc-inkd .rmc-sl{color:#6a6a6f}
.rmc-div{background:rgba(255,255,255,.28)}
.rmc-frame{position:absolute;left:0;top:0;overflow:hidden;background:#1a1c1f;z-index:0}
.rmc-slide{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:center;display:block;user-select:none;-webkit-user-drag:none}
.rmc-scrim{position:absolute;inset:0;pointer-events:none;background:linear-gradient(180deg,rgba(10,12,14,.55) 0%,rgba(10,12,14,0) 30%,rgba(10,12,14,.08) 58%,rgba(8,10,12,.72) 100%)}
.rmc-ctl{position:absolute;inset:0;pointer-events:none}
.rmc-arrow{position:absolute;top:50%;width:34px;height:34px;margin-top:-17px;border-radius:999px;border:1px solid rgba(255,255,255,.34);background:rgba(20,20,24,.28);backdrop-filter:blur(8px);color:#fff;display:grid;place-items:center;cursor:pointer;padding:0}
.rmc-arrow svg{width:15px;height:15px}
.rmc-dots{position:absolute;left:50%;bottom:10px;transform:translateX(-50%);display:flex;gap:2px}
.rmc-dot{width:16px;height:16px;padding:0;border:0;background:none;cursor:pointer;display:grid;place-items:center}
.rmc-dot::before{content:'';width:6px;height:6px;border-radius:999px;background:rgba(255,255,255,.45)}
.rmc-dot[aria-current=true]::before{background:#fff}
.rmc-btn{position:absolute;left:0;top:0;border:0;padding:0;border-radius:999px;cursor:pointer;font:inherit;font-size:13px;line-height:1;white-space:nowrap;display:grid;place-items:center;overflow:hidden;background:none;z-index:3}
.rmc-btn>.rmc-glass{position:absolute;inset:0;border-radius:inherit;background:rgba(255,255,255,.14);box-shadow:inset 0 0 0 1px rgba(255,255,255,.34);backdrop-filter:blur(12px)}
.rmc-btn>.rmc-solid{position:absolute;inset:0;border-radius:inherit;background:linear-gradient(180deg,#f6f6f5,#dedede);box-shadow:inset 0 1px 0 #fff,inset 0 0 0 1px rgba(0,0,0,.06)}
.rmc-btn>.rmc-bl{position:absolute;inset:0;display:grid;place-items:center}.rmc-btn>.rmc-bl-l{color:#fbfaf8}.rmc-btn>.rmc-bl-d{color:#151517}
.rmc-btnshadow{position:absolute;left:0;top:0;border-radius:999px;pointer-events:none;box-shadow:0 10px 22px -8px rgba(0,0,0,.35);z-index:2}
@container (max-width:380px){.rmc-ghost-b .rmc-gbtn{flex:1 1 100%;margin-left:0}}
@media (max-width:767px){.rmc-ghost-a{padding-inline:12px}.rmc-ghost-a .rmc-head{display:block}.rmc-ghost-a .rmc-headtxt{width:100%}.rmc-ghost-a .rmc-gbtn{height:30px;margin-top:8px}.rmc-ghost-a .rmc-gstat{padding-inline:2px}.rmc-ghost-a .rmc-gstat:first-child{padding-left:0}.rmc-sv{font-size:10px}.rmc-sl{font-size:8px}.rmc-ghost-b .rmc-gstats{flex-wrap:wrap;gap:7px}.rmc-ghost-b .rmc-sv{font-size:12px}.rmc-ghost-b .rmc-sl{font-size:9px}.rmc-t{font-size:17px!important;overflow-wrap:break-word}}
`

export default function ReadingMorphCard({
  title = "Cinderwake",
  author = "by Tamsin Ardell",
  synopsis = "Explore a service designed around your cargo, documents and trade requirements.",
  stats = [
    { value: "3", label: "Core Areas" },
    { value: "Fast", label: "Response" },
    { value: "PH", label: "Coverage" },
  ],
  scenes = [],
  resumeLabel = "View Details",
  onResume,
  open,
  width = "460px",
  height = "544px",
  fontHref = FONT_HREF,
  className,
}: ReadingMorphCardProps) {
  const cardRef = React.useRef<HTMLDivElement>(null)
  const ghostA = React.useRef<HTMLDivElement>(null)
  const ghostB = React.useRef<HTMLDivElement>(null)
  const live = React.useRef({
    frame: null as HTMLDivElement | null,
    scrim: null as HTMLDivElement | null,
    ctl: null as HTMLDivElement | null,
    title: null as HTMLDivElement | null,
    author: null as HTMLDivElement | null,
    btn: null as HTMLButtonElement | null,
    btnShadow: null as HTMLDivElement | null,
    glass: null as HTMLSpanElement | null,
    solid: null as HTMLSpanElement | null,
    labelL: null as HTMLSpanElement | null,
    labelD: null as HTMLSpanElement | null,
    syn: null as HTMLParagraphElement | null,
    slides: [] as (HTMLImageElement | null)[],
    stats: [] as (HTMLDivElement | null)[],
    dividers: [] as (HTMLDivElement | null)[],
  })
  const geo = React.useRef<Geo | null>(null)
  const anim = React.useRef({ m: 0, mv: 0, s: 0, sv: 0, raf: 0, last: 0, reduced: false })
  const target = React.useRef({ m: 0, s: 0 })
  const [hovered, setHovered] = React.useState(false)
  const [focusOpen, setFocusOpen] = React.useState(false)
  const [tapped, setTapped] = React.useState(false)
  const [index, setIndex] = React.useState(0)
  const isOpen = open ?? (hovered || focusOpen || tapped)
  const n = Math.max(scenes.length, 1)
  const shownStats = stats.filter((s) => !s.restOnly)

  const draw = React.useCallback(() => {
    const g = geo.current
    const L = live.current
    const card = cardRef.current
    if (!g || !card) return
    const m = seg(anim.current.m, 0, 1)
    const mf = seg(m, 0, 0.78)
    const mt = seg(m, 0.12, 0.95)
    const mb = seg(m, 0.2, 1)
    const at = (p: [Box, Box], k: number) => ({
      x: lerp(p[0].x, p[1].x, k), y: lerp(p[0].y, p[1].y, k),
      w: lerp(p[0].w, p[1].w, k), h: lerp(p[0].h, p[1].h, k),
    })
    const place = (el: HTMLElement, b: Box) => { el.style.transform = `translate3d(${b.x}px,${b.y}px,0)` }
    const ink = (el: HTMLElement, b: Box, fb: number) => {
      const cut = Math.min(Math.max(fb - b.y, 0), b.h)
      const light = el.children[0] as HTMLElement | undefined
      const dark = el.children[1] as HTMLElement | undefined
      if (light) light.style.clipPath = `inset(0 -40px ${b.h - cut}px -40px)`
      if (dark) dark.style.clipPath = `inset(${cut}px -40px 0 -40px)`
    }
    const f = at(g.frame, mf)
    const fb = f.y + f.h
    if (L.frame) {
      place(L.frame, f)
      L.frame.style.width = `${f.w}px`
      L.frame.style.height = `${f.h}px`
      L.frame.style.borderRadius = `${lerp(23, 15, mf)}px`
    }
    if (L.scrim) L.scrim.style.opacity = String(1 - seg(m, 0, 0.5))
    if (L.ctl) {
      L.ctl.style.opacity = String(seg(m, 0.9, 1))
      L.ctl.style.pointerEvents = m > 0.6 ? "auto" : "none"
    }
    L.slides.forEach((img, j) => {
      if (!img) return
      let offset = j - index
      if (offset > n / 2) offset -= n
      if (offset < -n / 2) offset += n
      const near = Math.abs(offset) < 0.999
      img.style.transform = `translate3d(${near ? offset * f.w : 2 * f.w}px,0,0)`
      img.style.visibility = near ? "visible" : "hidden"
    })
    const t = at(g.title, mt)
    if (L.title) {
      place(L.title, t)
      L.title.style.width = `${t.w + 1}px`
      L.title.style.fontSize = `${lerp(25, 29, mt)}px`
      ink(L.title, t, fb)
    }
    const a = at(g.author, mt)
    if (L.author) {
      place(L.author, a)
      L.author.style.width = `${a.w + 1}px`
      ink(L.author, a, fb)
    }
    const b = at(g.btn, mb)
    if (L.btn) {
      place(L.btn, b)
      L.btn.style.width = `${b.w}px`
      L.btn.style.height = `${b.h}px`
    }
    const buttonCut = Math.min(Math.max(fb - b.y, 0), b.h)
    if (L.glass) L.glass.style.clipPath = `inset(0 0 ${buttonCut}px 0)`
    if (L.solid) L.solid.style.clipPath = `inset(${buttonCut}px 0 0 0)`
    if (L.labelL) L.labelL.style.clipPath = `inset(0 0 ${buttonCut}px 0)`
    if (L.labelD) L.labelD.style.clipPath = `inset(${buttonCut}px 0 0 0)`
    if (L.btnShadow) {
      place(L.btnShadow, b)
      L.btnShadow.style.width = `${b.w}px`
      L.btnShadow.style.height = `${b.h}px`
    }
    g.stats.forEach((p, i) => {
      const el = L.stats[i]
      if (!el) return
      const r = at(p, m)
      place(el, r)
      el.style.opacity = String(stats[i]?.restOnly ? 1 - seg(m, 0, 0.25) : 1)
      ink(el, r, fb)
    })
    g.dividers.forEach((d, i) => {
      const el = L.dividers[i]
      if (!el) return
      place(el, d)
      el.style.height = `${d.h}px`
      el.style.opacity = String(1 - seg(m, 0, 0.2))
    })
    if (L.syn) {
      const syn = seg(m, 0.84, 1)
      L.syn.style.transform = `translate3d(${g.synopsis.x}px,${g.synopsis.y + (1 - syn) * 8}px,0)`
      L.syn.style.width = `${g.synopsis.w}px`
      L.syn.style.opacity = String(syn)
    }
  }, [index, n, stats])

  const measure = React.useCallback(() => {
    const card = cardRef.current
    const A = ghostA.current
    const B = ghostB.current
    if (!card || !A || !B) return
    const cr = card.getBoundingClientRect()
    const r = (el: Element | null): Box => {
      if (!el) return { x: 0, y: 0, w: 0, h: 0 }
      const q = el.getBoundingClientRect()
      return { x: q.left - cr.left, y: q.top - cr.top, w: q.width, h: q.height }
    }
    const qa = (root: HTMLElement, sel: string) => Array.from(root.querySelectorAll(sel)) as Element[]
    const statsA = qa(A, ".rmc-gs").map(r)
    const statsBEls = qa(B, ".rmc-gs").map(r)
    let bi = 0
    const pairs = statsA.map((sa, i) => {
      if (stats[i]?.restOnly) return [sa, statsBEls[statsBEls.length - 1] || sa] as [Box, Box]
      return [sa, statsBEls[bi++] || sa] as [Box, Box]
    })
    geo.current = {
      frame: [{ x: -1, y: -1, w: cr.width + 2, h: cr.height + 2 }, r(B.querySelector(".rmc-gframe"))],
      title: [r(A.querySelector(".rmc-t")), r(B.querySelector(".rmc-t"))],
      author: [r(A.querySelector(".rmc-a")), r(B.querySelector(".rmc-a"))],
      btn: [r(A.querySelector(".rmc-gbtn")), r(B.querySelector(".rmc-gbtn"))],
      stats: pairs,
      dividers: qa(A, ".rmc-gdiv").map(r),
      synopsis: r(B.querySelector(".rmc-syn")),
    }
    draw()
  }, [draw, stats])

  const kick = React.useCallback(() => {
    const st = anim.current
    if (st.raf) return
    st.last = 0
    const step = (now: number) => {
      const dt = st.last ? Math.min((now - st.last) / 1000, 1 / 30) : 1 / 60
      st.last = now
      const tg = target.current
      if (st.reduced) {
        st.m = tg.m; st.mv = 0; st.s = tg.s; st.sv = 0
      } else {
        const mm = springStep(st.m, st.mv, tg.m, 6, dt); st.m = mm[0]; st.mv = mm[1]
        const ss = springStep(st.s, st.sv, tg.s, 7.5, dt); st.s = ss[0]; st.sv = ss[1]
      }
      const settled = Math.abs(st.m - tg.m) < 0.0005 && Math.abs(st.mv) < 0.005
      if (settled) { st.m = tg.m; st.mv = 0; st.s = tg.s; st.sv = 0 }
      draw()
      st.raf = settled ? 0 : requestAnimationFrame(step)
    }
    st.raf = requestAnimationFrame(step)
  }, [draw])

  React.useEffect(() => { target.current.m = isOpen ? 1 : 0; kick() }, [isOpen, kick])
  React.useEffect(() => { target.current.s = index; kick() }, [index, kick])

  React.useLayoutEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
    const onMq = () => { anim.current.reduced = mq.matches }
    onMq()
    mq.addEventListener("change", onMq)
    if (open) { anim.current.m = 1; target.current.m = 1 }
    measure()
    const ro = new ResizeObserver(measure)
    if (cardRef.current) ro.observe(cardRef.current)
    return () => {
      ro.disconnect()
      mq.removeEventListener("change", onMq)
      if (anim.current.raf) cancelAnimationFrame(anim.current.raf)
      anim.current.raf = 0
    }
  }, [measure, open])

  React.useEffect(() => {
    if (!tapped) return
    const onDown = (e: PointerEvent) => {
      if (cardRef.current && !cardRef.current.contains(e.target as Node)) setTapped(false)
    }
    document.addEventListener("pointerdown", onDown)
    return () => document.removeEventListener("pointerdown", onDown)
  }, [tapped])

  const go = (d: number) => setIndex((i) => (i + d + n) % n)
  const statBlock = (s: ReadingStat) => (
    <>
      <span className="rmc-sv">{s.value}</span>
      <span className="rmc-sl">{s.label}</span>
    </>
  )

  return (
    <div
      ref={cardRef}
      className={"rmc-card" + (className ? " " + className : "")}
      style={{ width, height }}
      tabIndex={0}
      role="group"
      aria-label={title}
      data-open={isOpen ? "true" : "false"}
      onPointerEnter={(e) => { if (e.pointerType === "mouse") setHovered(true) }}
      onPointerLeave={(e) => { if (e.pointerType === "mouse") setHovered(false) }}
      onPointerUp={(e) => {
        if (e.pointerType === "mouse" || (e.target as Element).closest("button")) return
        setTapped((v) => !v)
      }}
      onFocus={(e) => { if ((e.target as Element).matches(":focus-visible")) setFocusOpen(true) }}
      onBlur={(e) => { if (!cardRef.current?.contains(e.relatedTarget as Node)) setFocusOpen(false) }}
      onKeyDown={(e) => {
        if (e.key === "Escape") { setFocusOpen(false); setTapped(false); return }
        if (e.key === "ArrowRight") { e.preventDefault(); go(1) }
        if (e.key === "ArrowLeft") { e.preventDefault(); go(-1) }
      }}
    >
      <style>{css}</style>
      {fontHref ? <link rel="stylesheet" href={fontHref} /> : null}

      <div ref={ghostA} className="rmc-ghost rmc-ghost-a" aria-hidden="true">
        <div className="rmc-head">
          <div className="rmc-headtxt">
            <span className="rmc-t" style={{ fontSize: 25 }}>{title}</span>
            {author ? <span className="rmc-a">{author}</span> : null}
          </div>
          <span className="rmc-gbtn">{resumeLabel}</span>
        </div>
        <div className="rmc-gstats">
          {stats.map((s, i) => (
            <div key={i} style={{ position: "relative" }}>
              {i > 0 ? <span className="rmc-gdiv" style={{ position: "absolute", left: 0, top: 2, bottom: 2, width: 1 }} /> : null}
              <div className="rmc-gstat"><span className="rmc-gs">{statBlock(s)}</span></div>
            </div>
          ))}
        </div>
      </div>
      <div ref={ghostB} className="rmc-ghost rmc-ghost-b" aria-hidden="true">
        <div className="rmc-gframe" />
        <div className="rmc-body">
          <span className="rmc-t" style={{ fontSize: 29 }}>{title}</span>
          {author ? <span className="rmc-a">{author}</span> : null}
          <p className="rmc-syn">{synopsis}</p>
          <div className="rmc-foot">
            <div className="rmc-gstats">
              {shownStats.map((s, i) => (
                <div key={i} className="rmc-gstat"><span className="rmc-gs">{statBlock(s)}</span></div>
              ))}
            </div>
            <span className="rmc-gbtn">{resumeLabel}</span>
          </div>
        </div>
      </div>

      <div className="rmc-frame" ref={(el) => { live.current.frame = el }}>
        {scenes.map((sc, j) => (
          <img key={sc.src + j} ref={(el) => { live.current.slides[j] = el }} className="rmc-slide" src={sc.src} alt={j === index ? sc.alt : ""} aria-hidden={j === index ? undefined : true} loading="eager" draggable={false} />
        ))}
        <div className="rmc-scrim" ref={(el) => { live.current.scrim = el }} />
        {scenes.length > 1 ? <div className="rmc-ctl" ref={(el) => { live.current.ctl = el }} style={{ opacity: 0 }}>
          <button type="button" className="rmc-arrow" style={{ left: 10 }} aria-label="Previous scene" onClick={() => go(-1)}>
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M10 3.5 5.5 8l4.5 4.5" /></svg>
          </button>
          <button type="button" className="rmc-arrow" style={{ right: 10 }} aria-label="Next scene" onClick={() => go(1)}>
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M6 3.5 10.5 8 6 12.5" /></svg>
          </button>
          <div className="rmc-dots">
            {scenes.map((_, j) => (
              <button key={j} type="button" className="rmc-dot" aria-label={`Show scene ${j + 1}`} aria-current={j === index ? "true" : "false"} onClick={() => setIndex(j)} />
            ))}
          </div>
        </div> : null}
      </div>

      <div className="rmc-live rmc-ink" ref={(el) => { live.current.title = el }} style={{ zIndex: 2 }}>
        <span className="rmc-inkl"><span className="rmc-t" style={{ fontSize: "inherit" }}>{title}</span></span>
        <span className="rmc-inkd" aria-hidden="true"><span className="rmc-t" style={{ fontSize: "inherit" }}>{title}</span></span>
      </div>
      {author ? <div className="rmc-live rmc-ink" ref={(el) => { live.current.author = el }} style={{ zIndex: 2 }}>
        <span className="rmc-inkl"><span className="rmc-a" style={{ marginTop: 0 }}>{author}</span></span>
        <span className="rmc-inkd" aria-hidden="true"><span className="rmc-a" style={{ marginTop: 0 }}>{author}</span></span>
      </div> : null}
      <p className="rmc-live rmc-syn" ref={(el) => { live.current.syn = el }} style={{ margin: 0, opacity: 0, zIndex: 1 }}>{synopsis}</p>
      {stats.map((s, i) => (
        <div key={i} className="rmc-live rmc-ink" ref={(el) => { live.current.stats[i] = el }} style={{ zIndex: 2 }}>
          <span className="rmc-inkl">{statBlock(s)}</span>
          <span className="rmc-inkd" aria-hidden="true">{statBlock(s)}</span>
        </div>
      ))}
      {stats.slice(1).map((_, i) => (
        <div key={i} className="rmc-live rmc-div" ref={(el) => { live.current.dividers[i] = el }} style={{ width: 1, zIndex: 2 }} aria-hidden="true" />
      ))}
      <div className="rmc-btnshadow" ref={(el) => { live.current.btnShadow = el }} aria-hidden="true" />
      <button type="button" className="rmc-btn" ref={(el) => { live.current.btn = el }} onClick={() => onResume?.()}>
        <span className="rmc-glass" ref={(el) => { live.current.glass = el }} />
        <span className="rmc-solid" ref={(el) => { live.current.solid = el }} />
        <span className="rmc-bl rmc-bl-l" ref={(el) => { live.current.labelL = el }}>{resumeLabel}</span>
        <span className="rmc-bl rmc-bl-d" ref={(el) => { live.current.labelD = el }} aria-hidden="true">{resumeLabel}</span>
      </button>
    </div>
  )
}
