"use client";

import { useLayoutEffect, useEffect, useRef, type CSSProperties } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { site } from "@/config/site";
import type { PortfolioMedia } from "@/lib/portfolio";
import { waLink } from "@/lib/whatsapp";
import Nav from "./Nav";
import Footer from "./Footer";

const useIso = typeof window !== "undefined" ? useLayoutEffect : useEffect;

/** Wrap each word of a string in a rising span for kinetic reveals. */
function Kinetic({ text, className }: { text: string; className?: string }) {
  return (
    <span className={`kin ${className ?? ""}`}>
      {text.split(" ").map((w, i) => (
        <span className="kin-word" key={i}>
          {w}
        </span>
      ))}
    </span>
  );
}

export default function Home({ media }: { media: Record<string, PortfolioMedia> }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);

  useIso(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // ---- Part 1: every entry starts at the top (fresh, refresh, back-nav) ----
    // Reinforces the layout's early script, and forces the top for all visitors —
    // including reduced-motion, who return before the intro is built.
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    window.scrollTo(0, 0);
    const onPageShow = (e: PageTransitionEvent) => {
      if (!e.persisted) return; // only a bfcache restore (back/forward navigation)
      window.scrollTo(0, 0);
    };
    window.addEventListener("pageshow", onPageShow);

    // Portrait mobile posters (when present) replace the landscape video poster
    // on small screens, including reduced-motion where the clip never plays.
    if (window.matchMedia("(max-width: 820px)").matches) {
      rootRef.current?.querySelectorAll<HTMLVideoElement>("video.pf-video").forEach((v) => {
        const mobilePoster = v.dataset.posterMobile;
        if (mobilePoster) v.poster = mobilePoster;
      });
    }

    if (reduce) {
      // CSS renders everything final; dot hidden, static period shown.
      return () => window.removeEventListener("pageshow", onPageShow);
    }

    gsap.registerPlugin(ScrollTrigger);
    const dot = dotRef.current!;
    const isMobile = window.matchMedia("(max-width: 820px)").matches;
    document.body.classList.add("dot-live"); // hide the static period; the travelling dot takes over

    const ctx = gsap.context(() => {
      const heroSlot = document.querySelector<HTMLElement>('[data-dot-anchor="hero"]')!;
      const dotSize = () => dot.offsetWidth || 14;
      const posOf = (el: HTMLElement) => {
        const r = el.getBoundingClientRect();
        const s = dotSize();
        return { x: r.left + r.width / 2 - s / 2, y: r.top + r.height / 2 - s / 2 };
      };

      // ---- the dot: transforms only, continuous rAF lerp toward the active
      // anchor (closes ~14% of the remaining distance each frame). This flows
      // smoothly during momentum scrolling with no snapping — never top/left. ----
      let active: HTMLElement = heroSlot;
      let cx = 0;
      let cy = 0;
      let rafId = 0;
      let ticking = false;
      const applyDot = () => {
        dot.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
      };
      const tick = () => {
        const p = posOf(active);
        cx += (p.x - cx) * 0.14;
        cy += (p.y - cy) * 0.14;
        applyDot();
        rafId = requestAnimationFrame(tick);
      };
      const startFollow = () => {
        if (ticking) return;
        ticking = true;
        dot.style.opacity = "1";
        rafId = requestAnimationFrame(tick);
      };

      // ---- reveals: transform + opacity only ----
      // Mobile collapses each split headline to ONE fade-up (no dozens of animated
      // word spans / compositor layers); desktop keeps the word-by-word rise.
      if (isMobile) {
        gsap.utils.toArray<HTMLElement>(".kin").forEach((k) => {
          gsap.set(k, { y: 16, opacity: 0 });
          ScrollTrigger.create({
            trigger: k,
            start: "top 88%",
            once: true,
            onEnter: () => gsap.to(k, { y: 0, opacity: 1, duration: 0.5, ease: "power2.out", force3D: true }),
          });
        });
      } else {
        gsap.utils.toArray<HTMLElement>(".kin").forEach((k) => {
          const words = k.querySelectorAll(".kin-word");
          // 140% (not 115) keeps the rising words below the mask's descender padding.
          gsap.set(words, { yPercent: 140 });
          ScrollTrigger.create({
            trigger: k,
            start: "top 78%",
            once: true,
            onEnter: () => gsap.to(words, { yPercent: 0, duration: 0.55, stagger: 0.08, ease: "power3.out", force3D: true }),
          });
        });
      }
      gsap.utils.toArray<HTMLElement>(".reveal-fade").forEach((el) => {
        gsap.set(el, { y: 18, opacity: 0 });
        ScrollTrigger.create({
          trigger: el,
          start: "top 85%",
          once: true,
          onEnter: () => gsap.to(el, { y: 0, opacity: 1, duration: 0.6, ease: "power2.out", force3D: true }),
        });
      });
      // Parallax frame treatment — the browser-framed clip drifts a few percent
      // as the project passes (transform only, force3D). Desktop-only: on mobile
      // the frame stays put so the video is the only thing moving (performance).
      if (!isMobile) {
        gsap.utils.toArray<HTMLElement>(".pf-frame").forEach((frame) => {
          gsap.fromTo(
            frame,
            { yPercent: -4 },
            {
              yPercent: 4,
              ease: "none",
              force3D: true,
              scrollTrigger: { trigger: frame.closest(".pf"), start: "top bottom", end: "bottom top", scrub: true },
            }
          );
        });
      }
      // Ghost watermark parallax — desktop only (static on mobile). GSAP OWNS the
      // centering (xPercent/yPercent -50) and drifts a separate pixel axis, so it
      // can never drop the translate(-50%,-50%) centering the way animating
      // yPercent directly would — the word stays centred and faint behind content.
      if (!isMobile) {
        gsap.utils.toArray<HTMLElement>(".watermark").forEach((w) => {
          gsap.set(w, { xPercent: -50, yPercent: -50 });
          gsap.fromTo(
            w,
            { y: -36 },
            {
              y: 36,
              ease: "none",
              force3D: true,
              scrollTrigger: { trigger: w.closest(".section, .pf"), start: "top bottom", end: "bottom top", scrub: true },
            }
          );
        });
      }
      const tintLayer = document.querySelector<HTMLElement>(".tint-layer")!;
      gsap.utils.toArray<HTMLElement>("[data-tint]").forEach((sec) => {
        const color = sec.getAttribute("data-tint")!;
        const to = (c: string) => gsap.to(tintLayer, { backgroundColor: c, duration: 0.8, ease: "power1.out" });
        ScrollTrigger.create({
          trigger: sec,
          start: "top 55%",
          end: "bottom 45%",
          onEnter: () => to(color),
          onEnterBack: () => to(color),
          onLeave: () => to("#F6F4EF"),
          onLeaveBack: () => to("#F6F4EF"),
        });
      });

      // ---- dot docking anchors ----
      let breathed = false;
      const breathe = () => {
        if (breathed) return;
        breathed = true;
        gsap.fromTo(".close-cta .btn", { scale: 1 }, { scale: 1.05, duration: 0.5, yoyo: true, repeat: 1, ease: "sine.inOut" });
      };
      const attachDotScroll = () => {
        active = heroSlot;
        startFollow();
        gsap.utils.toArray<HTMLElement>("[data-dot-anchor]").forEach((el) => {
          const section = el.closest<HTMLElement>(".pf, .section, .hero, .close") || el;
          const isClose = el.getAttribute("data-dot-anchor") === "close";
          ScrollTrigger.create({
            trigger: section,
            start: "top 58%",
            end: "bottom 42%",
            onEnter: () => {
              active = el;
              if (isClose) breathe();
            },
            onEnterBack: () => {
              active = el;
            },
          });
        });
        ScrollTrigger.refresh();
      };

      // ---- intro: the dot writes the wordmark — once per session, ≤0.8s ----
      // The headline, offer, CTA and work strip are visible from the first paint;
      // only the wordmark letters animate, on top. Any tap/scroll/key skips it.
      const letters = gsap.utils.toArray<HTMLElement>(".hm-l");
      const mark = document.querySelector<HTMLElement>(".hero-mark")!;
      const s = dotSize();
      const end = posOf(heroSlot);
      let seen = false;
      try {
        seen = sessionStorage.getItem("ws-intro") === "1";
        sessionStorage.setItem("ws-intro", "1");
      } catch {
        /* storage blocked: just play it */
      }
      if (seen) {
        cx = end.x;
        cy = end.y;
        applyDot();
        attachDotScroll();
        const refreshSeen = () => ScrollTrigger.refresh();
        window.addEventListener("resize", refreshSeen, { passive: true });
        window.addEventListener("load", refreshSeen, { once: true });
        return () => {
          cancelAnimationFrame(rafId);
          window.removeEventListener("resize", refreshSeen);
        };
      }
      const mr = mark.getBoundingClientRect();
      gsap.set(letters, { yPercent: 125, opacity: 0 });
      cx = mr.left - 30;
      cy = mr.top + mr.height * 0.52 - s / 2;
      applyDot();
      dot.style.opacity = "1";

      const finish = () => attachDotScroll();
      const proxy = { x: cx, y: cy };
      const sync = () => {
        cx = proxy.x;
        cy = proxy.y;
        applyDot();
      };
      // The dot writes the wordmark and settles as the period: ~0.75s total.
      const tl = gsap.timeline({ onUpdate: sync, onComplete: finish });
      tl.to(letters, { yPercent: 0, opacity: 1, duration: 0.36, stagger: 0.035, ease: "back.out(1.6)", force3D: true }, 0.02);
      tl.to(proxy, { x: end.x, y: end.y, duration: 0.55, ease: "power2.inOut" }, 0);
      tl.to(proxy, { x: end.x + s * 0.5, duration: 0.06, ease: "power2.out" }, 0.55);
      tl.to(proxy, { x: end.x, duration: 0.14, ease: "power2.out" }, ">");

      const revealAll = () => {
        gsap.set(letters, { yPercent: 0, opacity: 1 });
      };
      const skip = () => {
        if (tl.progress() < 1) {
          tl.progress(1);
          tl.kill();
          revealAll();
          cx = end.x;
          cy = end.y;
          applyDot();
          finish();
        }
        removeSkip();
      };
      // Register skip listeners one frame late, so the forced scroll-to-top above
      // (Part 1) can never be mistaken for a user scroll that skips the intro.
      const evts = ["pointerdown", "touchstart", "keydown", "wheel", "scroll"];
      const removeSkip = () => evts.forEach((e) => window.removeEventListener(e, skip));
      const armId = requestAnimationFrame(() => {
        evts.forEach((e) => window.addEventListener(e, skip, { once: true, passive: true }));
      });

      // ---- recalc anchor positions on resize and after the page settles ----
      // The frames reserve their space via a fixed aspect-ratio (no CLS), so a
      // resize + a post-load refresh keep every dock anchor accurate.
      const refresh = () => ScrollTrigger.refresh();
      window.addEventListener("resize", refresh, { passive: true });
      window.addEventListener("load", refresh, { once: true });

      return () => {
        cancelAnimationFrame(rafId);
        cancelAnimationFrame(armId);
        window.removeEventListener("resize", refresh);
        removeSkip();
      };
    }, rootRef);

    // ---- portfolio videos: every near-viewport clip plays simultaneously ----
    // A clip starts playing as it approaches (rootMargin, slightly before it
    // enters) and pauses once it leaves, so all visible project videos run at once
    // while scrolling. Sources are lazy (preload="none", set on approach) with the
    // mobile size on small screens; the poster shows until playback. On mobile we
    // cap concurrent playback to the two nearest clips (a mid-range-phone safeguard
    // against multi-decode scroll stutter); desktop plays all that are visible.
    // Skipped under reduced motion (the effect returns early above) — poster only.
    const mqMobile = window.matchMedia("(max-width: 820px)");
    const maxPlaying = mqMobile.matches ? 2 : Infinity;
    const videos: HTMLVideoElement[] = rootRef.current
      ? Array.from(rootRef.current.querySelectorAll<HTMLVideoElement>("video.pf-video"))
      : [];
    const pickSrc = (v: HTMLVideoElement) => {
      const size = mqMobile.matches ? "mobile" : "desktop";
      const canWebm = v.canPlayType('video/webm; codecs="vp9"') !== "";
      return v.dataset[canWebm ? `${size}Webm` : `${size}Mp4`] || "";
    };
    const ensureSrc = (v: HTMLVideoElement) => {
      if (!v.getAttribute("src")) {
        const src = pickSrc(v);
        if (src) {
          v.src = src;
          v.load();
        }
      }
    };
    let io: IntersectionObserver | null = null;
    let selRaf = 0;
    let touchArmed = false;
    let onScroll: (() => void) | null = null;
    if (videos.length && "IntersectionObserver" in window) {
      const visible = new Set<HTMLVideoElement>(); // clips currently in/near the viewport
      const armTouch = () => {
        if (touchArmed) return;
        touchArmed = true;
        const h = () => {
          touchArmed = false;
          apply();
        };
        window.addEventListener("touchstart", h, { once: true, passive: true });
        window.addEventListener("pointerdown", h, { once: true, passive: true });
      };
      // Play the visible clips (capped to `maxPlaying`, keeping the nearest to the
      // viewport centre); pause everything else. A rejected play() retries on tap.
      const apply = () => {
        selRaf = 0;
        let playing: HTMLVideoElement[] = [...visible];
        if (playing.length > maxPlaying) {
          const mid = window.innerHeight / 2;
          const dist = (v: HTMLVideoElement) => {
            const r = v.getBoundingClientRect();
            return Math.abs(r.top + r.height / 2 - mid);
          };
          playing = playing.sort((a, b) => dist(a) - dist(b)).slice(0, maxPlaying);
        }
        const play = new Set(playing);
        for (const v of videos) {
          if (play.has(v)) {
            ensureSrc(v);
            if (v.paused) v.play().catch(() => armTouch());
          } else if (!v.paused) {
            v.pause();
          }
        }
      };
      const schedule = () => {
        if (!selRaf) selRaf = requestAnimationFrame(apply);
      };
      io = new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            const v = e.target as HTMLVideoElement;
            if (e.isIntersecting) {
              visible.add(v);
              ensureSrc(v); // buffer on approach; decode happens only on play()
            } else {
              visible.delete(v);
            }
          }
          schedule();
        },
        { rootMargin: "300px 0px", threshold: 0 } // start slightly before it enters
      );
      videos.forEach((v) => io!.observe(v));
      // Only needed when capping (mobile): keep the two nearest updated as you
      // scroll, not just at IntersectionObserver crossings. Cheap: ≤3 rects/frame.
      if (Number.isFinite(maxPlaying)) {
        onScroll = () => {
          if (visible.size > maxPlaying) schedule();
        };
        window.addEventListener("scroll", onScroll, { passive: true });
      }
    }

    // ---- magnetic buttons (desktop, fine pointer) ----
    const fine = window.matchMedia("(pointer:fine)").matches;
    const magnets: Array<() => void> = [];
    if (fine) {
      rootRef.current?.querySelectorAll<HTMLElement>("[data-magnetic]").forEach((btn) => {
        const move = (e: PointerEvent) => {
          const r = btn.getBoundingClientRect();
          gsap.to(btn, { x: (e.clientX - (r.left + r.width / 2)) * 0.25, y: (e.clientY - (r.top + r.height / 2)) * 0.3, duration: 0.3, ease: "power2.out" });
        };
        const reset = () => gsap.to(btn, { x: 0, y: 0, duration: 0.4, ease: "power3.out" });
        btn.addEventListener("pointermove", move);
        btn.addEventListener("pointerleave", reset);
        magnets.push(() => {
          btn.removeEventListener("pointermove", move);
          btn.removeEventListener("pointerleave", reset);
        });
      });
    }

    return () => {
      ctx.revert();
      io?.disconnect();
      if (selRaf) cancelAnimationFrame(selRaf);
      if (onScroll) window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pageshow", onPageShow);
      magnets.forEach((fn) => fn());
      document.body.classList.remove("dot-live");
    };
  }, []);

  const { hero, portfolio, packages, about, process, close, offer, websites, receptionist } = site;

  return (
    <div ref={rootRef}>
      <div className="tint-layer" aria-hidden="true" />
      <div className="dot" ref={dotRef} aria-hidden="true" />
      <Nav />

      <main>
        {/* HERO */}
        <section className="hero wrap" id="top">
          <h1 className="hero-mark" aria-label="Websmith">
            <span className="hm-letters" aria-hidden="true">
              {"Websmith".split("").map((c, i) => (
                <span className="hm-l" key={i}>
                  {c}
                </span>
              ))}
            </span>
            <span className="hm-slot" aria-hidden="true">
              <span className="dot-anchor" data-dot-anchor="hero" />
              <span className="hm-static-dot">.</span>
            </span>
          </h1>
          <p className="hero-tagline">{hero.tagline}</p>
          <p className="hero-offer">{offer.line}</p>
          <div className="hero-cta">
            <a className="btn" data-magnetic href={waLink()} target="_blank" rel="noopener noreferrer">
              {hero.cta}
            </a>
            <a className="tlink sweep" href="#websites">
              Websites
            </a>
            <a className="tlink sweep" href="#receptionists">
              AI Concierge
            </a>
            <a className="tlink sweep" href="#work">
              See the work
            </a>
          </div>
          {/* The work, in the first screen: real stills of the client sites. */}
          <div className="hero-strip" aria-label="Selected work">
            {portfolio.map((p) => {
              const m = media[p.slug];
              return (
                <a className="hs-item" href={`#work-${p.slug}`} key={p.slug}>
                  <span className="hs-frame">
                    {m?.has ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={m.poster} alt={`${p.name} website`} width={m.width} height={m.height} />
                    ) : (
                      <span style={{ background: p.tint, display: "block", width: "100%", height: "100%" }} />
                    )}
                  </span>
                  <span className="hs-cap">
                    {p.name} <em>{p.kind ?? "Client"}</em>
                  </span>
                </a>
              );
            })}
          </div>
        </section>

        {/* PORTFOLIO */}
        <div id="work">
          {portfolio.map((p, i) => {
            const m = media[p.slug];
            const ratio = m?.has ? `${m.width} / ${m.height}` : "1400 / 670";
            const mobileRatio = m?.posterMobile ? `${m.mobileWidth} / ${m.mobileHeight}` : ratio;
            return (
              <section className="pf" id={`work-${p.slug}`} data-tint={p.tint} key={p.slug}>
                <div className="wrap pf-grid">
                  <div className="pf-info">
                    <div className="pf-index">
                      <span className="dot-anchor" data-dot-anchor={p.slug} />
                      {`${String(i + 1).padStart(2, "0")} — ${p.kind ?? "Selected work"}`}
                    </div>
                    <h2 className="pf-name">{p.name}</h2>
                    <p className="pf-blurb reveal-fade">{p.blurb}</p>
                    {p.liveUrl ? (
                      <a className="pf-live sweep" href={p.liveUrl} target="_blank" rel="noopener noreferrer">
                        Visit live site <span className="arw">→</span>
                      </a>
                    ) : null}
                  </div>
                  <div className="pf-frame">
                    <div className="pf-bar" aria-hidden="true">
                      <i />
                      <i />
                      <i />
                    </div>
                    {/* The poster (a still frame of the real site) shows until the
                        IntersectionObserver lazy-loads and plays the video on
                        approach; it also stays put under reduced motion or if a
                        source fails. Sizes/ratio are fixed so there is no CLS. */}
                    <div
                      className="pf-view"
                      style={
                        m?.posterMobile
                          ? ({ aspectRatio: ratio, ["--pf-mobile-ratio"]: mobileRatio } as CSSProperties)
                          : { aspectRatio: ratio }
                      }
                      data-mobile-ratio={m?.posterMobile ? "" : undefined}
                    >
                      {m?.video ? (
                        <video
                          className="pf-video"
                          poster={m.poster}
                          muted
                          loop
                          playsInline
                          preload="none"
                          aria-label={`${p.name} — website preview`}
                          data-desktop-webm={m.video.desktopWebm}
                          data-desktop-mp4={m.video.desktopMp4}
                          data-mobile-webm={m.video.mobileWebm}
                          data-mobile-mp4={m.video.mobileMp4}
                          data-poster-mobile={m.posterMobile || undefined}
                        />
                      ) : m?.has ? (
                        <>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            className={`pf-video${m.posterMobile ? " pf-still-desk" : ""}`}
                            src={m.poster}
                            alt={`${p.name} — website`}
                            width={m.width}
                            height={m.height}
                            loading="lazy"
                          />
                          {m.posterMobile ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              className="pf-video pf-still-mob"
                              src={m.posterMobile}
                              alt={`${p.name} — website on mobile`}
                              width={m.mobileWidth}
                              height={m.mobileHeight}
                              loading="lazy"
                            />
                          ) : null}
                        </>
                      ) : (
                        <div className="pf-video" style={{ background: p.tint }} />
                      )}
                    </div>
                  </div>
                </div>
              </section>
            );
          })}
        </div>

        {/* WEBSITES */}
        <section className="section wrap" id="websites" data-section>
          <span id="packages" className="anchor-alias" aria-hidden="true" />
          <div className="sec-head">
            <span className="label">Websites</span>
            <span className="dot-anchor" data-dot-anchor="websites" />
            <span className="idx">02</span>
          </div>
          <h2 className="sec-title">
            <Kinetic text={websites.title} />
          </h2>
          <div className="svc-chips reveal-fade">
            {websites.chips.map((chip) => (
              <span className="svc-chip" key={chip}>
                {chip}
              </span>
            ))}
          </div>
          <div className="pkg-grid">
            {packages.map((pk) => (
              <div className="pkg reveal-fade" key={pk.name}>
                <div className="pk-name serif">{pk.name}</div>
                <div className="pk-price">
                  <span className="pk-amount">{pk.price}</span>
                  {pk.priceMeta ? <span className="pk-meta">{pk.priceMeta}</span> : null}
                </div>
                <ul className="pk-bullets">
                  {pk.bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
                <a className="tlink sweep" href={waLink(pk.subject)} target="_blank" rel="noopener noreferrer">
                  Ask for a quote →
                </a>
              </div>
            ))}
          </div>
        </section>

        {/* AI CONCIERGE */}
        <section className="section wrap" id="receptionists" data-section>
          <div className="sec-head">
            <span className="label">AI Concierge</span>
            <span className="dot-anchor" data-dot-anchor="receptionists" />
            <span className="idx">03</span>
          </div>
          <h2 className="sec-title">
            <Kinetic text={receptionist.title} />
          </h2>
          <div className="svc-chips reveal-fade">
            {receptionist.chips.map((chip) => (
              <span className="svc-chip" key={chip}>
                {chip}
              </span>
            ))}
          </div>
          <div className="rx-show reveal-fade">
            <div className="rx-phone" aria-label="AI Concierge demo">
              <div className="rx-phone-bar">
                <span className="rx-phone-dot" />
                {receptionist.demo.name}
              </div>
              <div className="rx-chat">
                {receptionist.demo.lines.map((line, i) => (
                  <p className={`rx-bubble ${line.from}`} key={i}>
                    {line.text}
                  </p>
                ))}
              </div>
            </div>
            <div className="rx-show-cta">
              <a className="btn" data-magnetic href={waLink("Starter", "receptionist")} target="_blank" rel="noopener noreferrer">
                {receptionist.cta}
              </a>
              <a className="tlink sweep" href={`mailto:${site.email}?subject=${encodeURIComponent("AI Concierge demo")}`}>
                Email {site.email}
              </a>
            </div>
          </div>
          <div className="pkg-grid">
            {receptionist.packages.map((pk) => (
              <div className="pkg reveal-fade" key={pk.name}>
                <div className="pk-name serif">{pk.name}</div>
                <div className="pk-price">
                  <span className="pk-amount">{pk.price}</span>
                  {pk.priceMeta ? <span className="pk-meta">{pk.priceMeta}</span> : null}
                </div>
                {pk.lead ? <p className="pk-lead">{pk.lead}</p> : null}
                <ul className="pk-bullets">
                  {pk.bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
                <a
                  className="tlink sweep"
                  href={waLink(pk.subject, "receptionist")}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Ask for a quote →
                </a>
              </div>
            ))}
          </div>
        </section>

        {/* ABOUT / PROCESS */}
        <section className="section wrap" id="studio" data-section>
          <div className="sec-head">
            <span className="label">The studio</span>
            <span className="dot-anchor" data-dot-anchor="studio" />
            <span className="idx">04</span>
          </div>
          <h2 className="sec-title">
            <Kinetic text={about.title} />
          </h2>
          <div className="steps">
            {process.map((s) => (
              <div className="step reveal-fade" key={s.label}>
                <div className="d">{s.label}</div>
                <h4>{s.title}</h4>
                <p>{s.text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* CLOSE */}
        <section className="close wrap" id="contact">
          <h2 className="close-title">
            <Kinetic text={close.title} />
          </h2>
          <div className="close-cta">
            <a className="btn" data-magnetic href={waLink()} target="_blank" rel="noopener noreferrer">
              <span className="slot" data-dot-anchor="close" aria-hidden="true" />
              {close.cta}
            </a>
          </div>
          <div className="close-contact reveal-fade">
            <a className="sweep" href="/wa">WhatsApp {site.whatsappNumber}</a>
            <a className="sweep" href="/call">Call {site.whatsappNumber}</a>
            <a className="sweep" href={`mailto:${site.email}`}>{site.email}</a>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
