"use client";

import { useEffect, useRef } from "react";

const CITIES = [
  { letter: "T", tz: "America/Los_Angeles", city: "San Francisco" },
  { letter: "I", tz: "America/Chicago", city: "Chicago" },
  { letter: "M", tz: "America/New_York", city: "New York" },
  { letter: "E", tz: "Asia/Kolkata", city: "New Delhi" },
];

function parts(tz: string) {
  try {
    const now = new Date();
    const f = new Intl.DateTimeFormat("en-US", { timeZone: tz, hour: "numeric", minute: "2-digit", hour12: true, weekday: "short" });
    const g = new Intl.DateTimeFormat("en-US", { timeZone: tz, hourCycle: "h23", hour: "numeric", minute: "numeric", second: "numeric" });
    const o: Record<string, number> = {};
    g.formatToParts(now).forEach((x) => { o[x.type] = Number(x.value); });
    const weekday = f.formatToParts(now).find((x) => x.type === "weekday");
    return { text: f.format(now).replace(/^\w+,?\s*/, ""), h: o.hour % 24, m: o.minute, s: o.second, day: weekday ? weekday.value : "" };
  } catch {
    return { text: "", h: 0, m: 0, s: 0, day: "" };
  }
}

function face(h: number, m: number, s: number) {
  const ha = ((h % 12) + m / 60) * 30, ma = m * 6 + s * 0.1, sa = s * 6;
  let ticks = "";
  for (let i = 0; i < 12; i++) {
    const a = (i * 30 * Math.PI) / 180, r1 = i % 3 ? 40 : 36, r2 = 45;
    ticks += `<line x1="${(50 + r1 * Math.sin(a)).toFixed(1)}" y1="${(50 - r1 * Math.cos(a)).toFixed(1)}" x2="${(50 + r2 * Math.sin(a)).toFixed(1)}" y2="${(50 - r2 * Math.cos(a)).toFixed(1)}" stroke="${i % 3 ? "#8fa3cf" : "#F4A725"}" stroke-width="${i % 3 ? 2 : 3}" stroke-linecap="round"/>`;
  }
  return `<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="48" fill="#0F1F40" stroke="#F4A725" stroke-width="2.5"/>${ticks}`
    + `<line x1="50" y1="50" x2="50" y2="26" stroke="#fff" stroke-width="5" stroke-linecap="round" transform="rotate(${ha} 50 50)"/>`
    + `<line x1="50" y1="50" x2="50" y2="14" stroke="#fff" stroke-width="3.5" stroke-linecap="round" transform="rotate(${ma} 50 50)"/>`
    + `<line x1="50" y1="56" x2="50" y2="12" stroke="#F4A725" stroke-width="1.6" stroke-linecap="round" transform="rotate(${sa} 50 50)"/>`
    + `<circle cx="50" cy="50" r="3.5" fill="#F4A725"/></svg>`;
}

/**
 * i4iSciences "TIME" widget. Hover or focus a block for its city and time; click for the four clocks.
 * Click outside or press Esc to close. Time comes from the visitor's own device clock.
 * Styles are in app/i4i-time.css. Keep it the last child of the site header.
 */
export default function TimeWidget() {
  const rootRef = useRef<HTMLDivElement>(null);
  const tipRef = useRef<HTMLDivElement>(null);
  const trayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current, tip = tipRef.current, tray = trayRef.current;
    if (!root || !tip || !tray) return;
    const btns = Array.from(root.querySelectorAll<HTMLButtonElement>(".i4i-time__b"));
    let timer: ReturnType<typeof setInterval> | undefined;

    const labels = () => btns.forEach((b) => b.setAttribute("aria-label", `${b.dataset.city} time, ${parts(b.dataset.tz!).text}`));
    const drawTray = () => {
      tray.innerHTML = btns.map((b) => {
        const p = parts(b.dataset.tz!), night = p.h < 6 || p.h >= 19;
        return `<div class="i4i-time__card">${face(p.h, p.m, p.s)}<div class="i4i-time__city">${b.dataset.city}</div><div class="i4i-time__clock">${p.text}</div><div class="i4i-time__sub">${p.day} · ${night ? "night" : "day"}</div></div>`;
      }).join("");
    };
    const openTray = () => {
      tray.hidden = false; tip.hidden = true;
      btns.forEach((b) => b.setAttribute("aria-expanded", "true"));
      drawTray(); clearInterval(timer); timer = setInterval(drawTray, 1000);
    };
    const closeTray = () => {
      tray.hidden = true;
      btns.forEach((b) => b.setAttribute("aria-expanded", "false"));
      clearInterval(timer);
    };
    const showTip = (b: HTMLButtonElement) => {
      if (!tray.hidden) return;
      tip.innerHTML = `<b>${b.dataset.city}</b> · ${parts(b.dataset.tz!).text}`;
      tip.hidden = false;
    };
    const hideTip = () => { tip.hidden = true; };

    const listeners = new AbortController();
    const { signal } = listeners;
    btns.forEach((b) => {
      b.addEventListener("mouseenter", () => showTip(b), { signal });
      b.addEventListener("focus", () => showTip(b), { signal });
      b.addEventListener("mouseleave", hideTip, { signal });
      b.addEventListener("blur", hideTip, { signal });
      b.addEventListener("click", () => (tray.hidden ? openTray() : closeTray()), { signal });
    });
    document.addEventListener("click", (e) => { if (!root.contains(e.target as Node)) closeTray(); }, { signal });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeTray(); }, { signal });
    labels();
    const labelTimer = setInterval(labels, 30000);

    return () => { listeners.abort(); closeTray(); hideTip(); clearInterval(labelTimer); };
  }, []);

  return (
    <div className="i4i-time" id="i4iTime" ref={rootRef}>
      <div className="i4i-time__blocks" role="group" aria-label="Current time in four cities">
        {CITIES.map((c) => (
          <button key={c.letter} type="button" className="i4i-time__b" data-tz={c.tz} data-city={c.city} aria-expanded="false" aria-controls="i4iTray">{c.letter}</button>
        ))}
      </div>
      <div className="i4i-time__tip" id="i4iTip" role="status" hidden ref={tipRef} />
      <div className="i4i-time__tray" id="i4iTray" hidden ref={trayRef} />
    </div>
  );
}
