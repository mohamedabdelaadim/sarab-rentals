import "@fontsource/unbounded/latin-500.css";
import "@fontsource/manrope/latin-400.css";
import "@fontsource/manrope/latin-600.css";
import "@fontsource/changa/arabic-400.css";
import "@fontsource/changa/arabic-600.css";
import "./base.css";
import "./style.css";
import { boot, gsap, ScrollTrigger, reduced, lang, onLang } from "./core.js";
import { days } from "./quote.js";

const lenis = boot();
const $ = (s) => document.querySelector(s);

// Dates: the hero picker feeds the booking form, and the estimate follows both.
const today = new Date().toLocaleDateString("en-CA");
for (const id of ["#q-from", "#q-to", "#from", "#to"]) $(id).min = today;
const quote = () => {
  const n = days($("#from").value, $("#to").value), rate = +$("#car").selectedOptions[0].dataset.rate;
  const fmt = (v) => v.toLocaleString(lang() === "ar" ? "ar-AE" : "en-AE");
  $(".total").textContent = !n ? "" : lang() === "ar"
    ? `${fmt(n)} أيام · نحو ${fmt(n * rate)} درهم (سعر تجريبي)`
    : `${n} ${n === 1 ? "day" : "days"} · about AED ${fmt(n * rate)} (sample price)`;
};
$(".quick").addEventListener("submit", (e) => {
  e.preventDefault();
  $("#from").value = $("#q-from").value;
  $("#to").value = $("#q-to").value;
  quote();
  lenis ? lenis.scrollTo("#fleet") : $("#fleet").scrollIntoView();
});
for (const id of ["#car", "#from", "#to"]) $(id).addEventListener("input", quote);
$("form[data-demo]").addEventListener("reset", () => setTimeout(quote));
onLang(quote);
for (const a of document.querySelectorAll("[data-pick]")) a.addEventListener("click", () => { $("#car").value = a.dataset.pick; quote(); });

const SPECS = {
  roadster: { en: ["2 + 2", "4.0 s", "Automatic", "2 small cases"], ar: ["٢ + ٢", "٤٫٠ ثانية", "أوتوماتيك", "حقيبتان صغيرتان"] },
  tail: { en: ["2", "3.2 s", "Automatic", "1 soft bag"], ar: ["٢", "٣٫٢ ثانية", "أوتوماتيك", "حقيبة قماشية واحدة"] },
  coupe: { en: ["4", "5.1 s", "Automatic", "3 cases"], ar: ["٤", "٥٫١ ثانية", "أوتوماتيك", "٣ حقائب"] },
  suv: { en: ["7", "6.8 s", "Automatic", "5 cases"], ar: ["٧", "٦٫٨ ثانية", "أوتوماتيك", "٥ حقائب"] },
};
const LABELS = { en: ["Seats", "0 to 100 km/h", "Gearbox", "Luggage"], ar: ["المقاعد", "من ٠ إلى ١٠٠", "ناقل الحركة", "الأمتعة"] };
const sheet = $(".sheet");
let car;
const fill = () => {
  $("#s-h").textContent = $(`[data-car="${car}"] h3`).textContent;
  sheet.querySelector("dl").innerHTML = SPECS[car][lang()].map((v, i) => `<div><dt>${LABELS[lang()][i]}</dt><dd>${v}</dd></div>`).join("");
};
for (const b of document.querySelectorAll("[data-info]"))
  b.addEventListener("click", () => { car = b.dataset.info; fill(); sheet.showModal(); lenis?.stop(); });
sheet.addEventListener("close", () => lenis?.start());

if (!reduced) {
  // Ignition: the photo comes up out of the dark like headlights catching it.
  gsap.timeline()
    .from(".hero img", { filter: "brightness(0)", duration: 0.12 }, 0.15)
    .to(".hero img", { keyframes: { filter: ["brightness(.7)", "brightness(.15)", "brightness(1)"] }, duration: 0.7 }, 0.3)
    .from(".hero img", { scale: 1.14, duration: 2.2, ease: "expo.out" }, 0.3)
    .from(".hero h1, .quick", { opacity: 0, y: 30, duration: 0.9, stagger: 0.12, ease: "power3.out" }, 0.6);

  // Wide screens: the fleet drives sideways while the page scrolls down; the dial reads the scroll speed.
  gsap.matchMedia().add("(min-width:861px)", () => {
    const rail = $(".rail"), dial = $(".gauge b"), cars = gsap.utils.toArray(".rail article img");
    const skew = gsap.quickTo(cars, "skewX", { duration: 0.4, ease: "power3" });
    const dist = () => rail.scrollWidth - innerWidth;
    let idle;
    gsap.to(rail, {
      x: () => (document.documentElement.dir === "rtl" ? dist() : -dist()), ease: "none",
      scrollTrigger: {
        trigger: ".fleet", pin: true, scrub: 0.6, start: "top top", end: () => "+=" + dist(), invalidateOnRefresh: true,
        onUpdate: (s) => {
          const v = s.getVelocity();
          dial.textContent = Math.min(320, Math.round(Math.abs(v) / 12));
          skew(gsap.utils.clamp(-7, 7, v / 400) * (document.documentElement.dir === "rtl" ? 1 : -1));
          clearTimeout(idle);
          idle = setTimeout(() => { dial.textContent = 0; skew(0); }, 140);
        },
      },
    });
  });
  onLang(() => ScrollTrigger.refresh());
}
