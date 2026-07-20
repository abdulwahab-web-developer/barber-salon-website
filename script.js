/* ============================================
   GSAP + Lenis setup
   Registered once, up top, so every section below
   can rely on `gsap`, `ScrollTrigger` and `lenis`.
   ============================================ */
var lenis, reduceMotion;

(function () {
  "use strict";

  reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  gsap.registerPlugin(ScrollTrigger);

  lenis = new Lenis({
    smoothWheel: !reduceMotion,
    syncTouch: false
  });

  // Keep ScrollTrigger's scroll position in sync with Lenis' smoothed scroll,
  // and drive Lenis from GSAP's ticker so both stay on the same frame clock.
  lenis.on("scroll", ScrollTrigger.update);

  gsap.ticker.add(function (time) {
    lenis.raf(time * 1000);
  });
  gsap.ticker.lagSmoothing(0);
}());


(function () {
  "use strict";

  var hero = document.getElementById("bs144-hero");
  var bg = document.getElementById("h-bg");
  var ham = document.getElementById("h-ham");
  var menu = document.getElementById("h-mobile-menu");
  var closeBtn = document.getElementById("h-close");

  function activate() {
    hero.classList.add("active");
    setTimeout(function () {
      bg.classList.add("zoomed");
    }, 150);
  }

  if (document.readyState === "complete") {
    activate();
  } else {
    window.addEventListener("load", activate);
  }

  if (window.innerWidth > 900) {
    document.addEventListener("mousemove", function (e) {
      var px = (e.clientX / window.innerWidth - .5) * 10;
      var py = (e.clientY / window.innerHeight - .5) * 6;
      bg.style.transform = "scale(1.05) translate(" + px + "px," + py + "px)";
    });
  }

  function openMenu() {
    menu.classList.add("open");
    menu.removeAttribute("aria-hidden");
    ham.classList.add("open");
    ham.setAttribute("aria-expanded", "true");
  }

  function closeMenu() {
    menu.classList.remove("open");
    menu.setAttribute("aria-hidden", "true");
    ham.classList.remove("open");
    ham.setAttribute("aria-expanded", "false");
  }

  if (ham) {
    ham.addEventListener("click", function () {
      if (menu.classList.contains("open")) {
        closeMenu();
      } else {
        openMenu();
      }
    });
  }

  if (closeBtn) {
    closeBtn.addEventListener("click", closeMenu);
  }

  if (menu) {
    menu.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeMenu);
    });
  }
}());


(function(){
  const section = document.querySelector("#bs144-about");
  const revealEls = section.querySelectorAll(".ab-reveal");
  const counters = section.querySelectorAll("[data-target]");

  if(!("IntersectionObserver" in window)){
    revealEls.forEach(function(el){ el.classList.add("ab-in"); });
    counters.forEach(function(el){
      el.textContent = el.getAttribute("data-target") + (el.getAttribute("data-suffix") || "");
    });
    return;
  }

  const revealObs = new IntersectionObserver(function(entries){
    entries.forEach(function(entry){
      if(entry.isIntersecting){
        entry.target.classList.add("ab-in");
        revealObs.unobserve(entry.target);
      }
    });
  },{threshold:.12});

  revealEls.forEach(function(el){ revealObs.observe(el); });

  const counterObs = new IntersectionObserver(function(entries){
    entries.forEach(function(entry){
      if(!entry.isIntersecting) return;

      const el = entry.target;
      const end = parseInt(el.getAttribute("data-target"),10);
      const suffix = el.getAttribute("data-suffix") || "";
      const duration = 1500;
      let start = null;

      function tick(time){
        if(!start) start = time;
        const progress = Math.min((time - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.round(end * eased) + suffix;

        if(progress < 1){
          requestAnimationFrame(tick);
        }else{
          el.textContent = end + suffix;
        }
      }

      requestAnimationFrame(tick);
      counterObs.unobserve(el);
    });
  },{threshold:.5});

  counters.forEach(function(el){ counterObs.observe(el); });
})();


(function () {
  'use strict';

  if (!('IntersectionObserver' in window)) {

    document.querySelectorAll(
      '#bs144-services .sv-reveal, #bs144-services .sv-card'
    ).forEach(function (el) {
      el.classList.add('sv-visible');
    });
    return;
  }

  /* Header reveals */
  var revealObs = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('sv-visible');
        revealObs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  document.querySelectorAll('#bs144-services .sv-reveal')
    .forEach(function (el) { revealObs.observe(el); });

  /* Card reveals */
  var cardObs = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('sv-visible');
        cardObs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08 });

  document.querySelectorAll('#bs144-services .sv-card')
    .forEach(function (el) { cardObs.observe(el); });

}());


/* ============================================
   Gallery — standout moment #1
   Desktop (>1000px): GSAP ScrollTrigger pins the
   thumbnail row and scrubs the track horizontally as
   the page scrolls vertically — the classic "agency
   site" scroll-driven reveal. Only the row itself
   pins, not the whole section, so the header and
   feature photos scroll normally before it.
   Mobile/tablet: keeps the original continuous
   auto-scrolling marquee, since pinned horizontal
   scroll-jacking is unreliable on touch.
   Wrapped defensively so a failure here can never
   block the sections below it from initializing.
   ============================================ */
(function () {
  try {
    const gallery = document.querySelector("#bs144-gallery");
    const viewport = gallery.querySelector(".viewport");
    const track = gallery.querySelector(".track");
    const leftBtn = gallery.querySelector(".left");
    const rightBtn = gallery.querySelector(".right");
    const baseItems = Array.from(track.children);

    function resetTrack() {
      track.innerHTML = "";
      gsap.set(track, { clearProps: "transform" });
    }

    // ---- Mobile / tablet: continuous auto-scroll marquee ----
    function setupMarquee() {
      resetTrack();
      baseItems.forEach(function (item) { track.appendChild(item.cloneNode(true)); });
      baseItems.forEach(function (item) { track.appendChild(item.cloneNode(true)); });

      let pos = 0;
      let speed = 0.24;
      let targetSpeed = 0.24;
      let raf = null;

      function animate() {
        speed += (targetSpeed - speed) * 0.06;
        pos += speed;

        const half = track.scrollWidth / 2;
        if (pos >= half) pos = 0;
        if (pos < 0) pos = half - 1;

        track.style.transform = "translateX(" + (-pos) + "px)";
        raf = requestAnimationFrame(animate);
      }

      function onEnter() { targetSpeed = 0.05; }
      function onLeave() { targetSpeed = 0.24; }
      function onLeftClick() { pos -= 360; }
      function onRightClick() { pos += 360; }

      track.addEventListener("mouseenter", onEnter);
      track.addEventListener("mouseleave", onLeave);
      leftBtn.addEventListener("click", onLeftClick);
      rightBtn.addEventListener("click", onRightClick);

      if (!reduceMotion) raf = requestAnimationFrame(animate);

      return function cleanup() {
        if (raf) cancelAnimationFrame(raf);
        track.removeEventListener("mouseenter", onEnter);
        track.removeEventListener("mouseleave", onLeave);
        leftBtn.removeEventListener("click", onLeftClick);
        rightBtn.removeEventListener("click", onRightClick);
      };
    }

    // ---- Desktop: pinned scroll-scrub, scoped to the viewport only ----
    function setupScrub() {
      resetTrack();
      baseItems.forEach(function (item) { track.appendChild(item.cloneNode(true)); });

      function distance() {
        return Math.max(0, track.scrollWidth - viewport.clientWidth);
      }

      const trigger = ScrollTrigger.create({
        trigger: viewport,
        start: "top top",
        end: function () { return "+=" + (distance() + window.innerHeight * 0.35); },
        pin: true,
        scrub: 1,
        invalidateOnRefresh: true,
        onUpdate: function (self) {
          gsap.set(track, { x: -distance() * self.progress });
        }
      });

      function step(dir) {
        const target = gsap.utils.clamp(0, 1, trigger.progress + dir * 0.22);
        const y = trigger.start + (trigger.end - trigger.start) * target;
        lenis.scrollTo(y, { duration: 0.9 });
      }

      function onLeftClick() { step(-1); }
      function onRightClick() { step(1); }

      leftBtn.addEventListener("click", onLeftClick);
      rightBtn.addEventListener("click", onRightClick);

      return function cleanup() {
        trigger.kill();
        leftBtn.removeEventListener("click", onLeftClick);
        rightBtn.removeEventListener("click", onRightClick);
      };
    }

    ScrollTrigger.matchMedia({
      "(min-width: 1001px)": function () {
        try {
          return setupScrub();
        } catch (err) {
          console.error("Gallery scrub setup failed, falling back to marquee:", err);
          return setupMarquee();
        }
      },
      "(max-width: 1000px)": function () {
        return setupMarquee();
      }
    });
  } catch (err) {
    console.error("Gallery init failed:", err);
  }
})();


/* ============================================
   Pillars — standout moment #2
   GSAP timeline per pillar: the numeral scales in
   first, then the content slides up behind it,
   triggered as each row crosses into view.
   Wrapped defensively — if GSAP/ScrollTrigger fails
   here for any reason, we fall back to just making
   everything visible rather than leaving it hidden.
   ============================================ */
(function () {
  const section = document.querySelector("#bs144-pillars");
  if (!section) return;

  const intro = section.querySelector(".intro");
  const pillars = gsap.utils.toArray(section.querySelectorAll(".pillar"));

  function showAllImmediately() {
    gsap.set(intro, { opacity: 1, y: 0 });
    pillars.forEach(function (pillar) {
      gsap.set(pillar, { opacity: 1, y: 0 }); // neutralize CSS .reveal default
      gsap.set(pillar.querySelector(".num"), { opacity: 1, scale: 1 });
      gsap.set(pillar.querySelector(".content"), { opacity: 1, y: 0 });
    });
  }

  if (reduceMotion || !("IntersectionObserver" in window)) {
    showAllImmediately();
    return;
  }

  try {
    gsap.set(intro, { opacity: 0, y: 28 });
    gsap.to(intro, {
      opacity: 1,
      y: 0,
      duration: 1,
      ease: "power3.out",
      scrollTrigger: { trigger: intro, start: "top 82%" }
    });

    pillars.forEach(function (pillar) {
      const num = pillar.querySelector(".num");
      const content = pillar.querySelector(".content");

      // The pillar itself still carries the old CSS ".reveal" class
      // (opacity:0 by default) — force it visible immediately since
      // GSAP now owns the reveal via the inner .num/.content instead.
      gsap.set(pillar, { opacity: 1, y: 0 });

      gsap.set(num, { opacity: 0, scale: 1.25 });
      gsap.set(content, { opacity: 0, y: 34 });

      const tl = gsap.timeline({
        scrollTrigger: { trigger: pillar, start: "top 80%" }
      });

      tl.to(num, { opacity: 1, scale: 1, duration: .9, ease: "power3.out" })
        .to(content, { opacity: 1, y: 0, duration: .9, ease: "power3.out" }, "-=0.65");
    });
  } catch (err) {
    console.error("Pillars animation setup failed, showing content immediately:", err);
    showAllImmediately();
  }
})();


//cta

(function () {
  const section = document.querySelector("#bs144-cta .reveal");

  if(!section){
    return;
  }

  if(!("IntersectionObserver" in window)){
    section.classList.add("show");
    return;
  }

  const obs = new IntersectionObserver(function(entries){
    entries.forEach(function(entry){
      if(entry.isIntersecting){
        entry.target.classList.add("show");
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.18 });

  obs.observe(section);
})();

//footer

(function(){
  "use strict";

  var footer = document.querySelector("#bs144-footer");
  var items = footer.querySelectorAll(".ft-reveal");

  if(!("IntersectionObserver" in window)){
    items.forEach(function(el){
      el.classList.add("ft-in");
    });
    return;
  }

  var obs = new IntersectionObserver(function(entries){
    entries.forEach(function(entry){
      if(entry.isIntersecting){
        entry.target.classList.add("ft-in");
        obs.unobserve(entry.target);
      }
    });
  },{threshold:.08});

  items.forEach(function(el){
    obs.observe(el);
  });
})();

window.addEventListener("load", function () {
  ScrollTrigger.refresh();
});