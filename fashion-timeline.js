(() => {
  "use strict";
  const chapters = [...document.querySelectorAll(".chapter")];
  const chapterLinks = document.querySelectorAll(".chapter-index a");
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let activeChapter;

  function updateParallax() {
    // Move the active chapter's first illustration within its frame on scroll.
    const artwork = activeChapter.querySelector(".artwork");
    const frameTop = artwork.parentElement.getBoundingClientRect().top;
    const offset = Math.max(-40, Math.min(40, (160 - frameTop) * 0.19));
    artwork.style.transform = motion.matches
      ? ""
      : "translateY(" +
        (activeChapter === chapters[0] ? offset * 0.1 : offset) +
        "px)";
  }

  function showChapter(focusHeading) {
    activeChapter =
      chapters.find((chapter) => "#" + chapter.id === location.hash) ||
      chapters[0];
    for (const chapter of chapters) {
      chapter.hidden = chapter !== activeChapter;
    }
    for (const link of chapterLinks) {
      if (link.hash === "#" + activeChapter.id) {
        link.setAttribute("aria-current", "page");
      } else {
        link.removeAttribute("aria-current");
      }
    }
    const heading = activeChapter.querySelector("h1");
    if (focusHeading) {
      heading.focus({ preventScroll: true });
      document.querySelector("main").scrollIntoView();
    }
    updateParallax();
  }

  window.addEventListener("scroll", updateParallax, { passive: true });
  window.addEventListener("resize", updateParallax);
  window.addEventListener("hashchange", () =>
    showChapter(chapters.some((c) => "#" + c.id === location.hash)),
  );
  motion.addListener(updateParallax);
  showChapter(false);

  const hero = document.querySelector(".hero"),
    layers = hero.querySelectorAll("img"),
    title = hero.querySelector(".title"),
    cue = hero.querySelector("a");

  const fly = document.getElementById("fly"),
    wings = document.getElementById("wings");
  let flight = 0,
    away = false,
    last = 0,
    p = 0,
    frame = 0;
  const shore = document.querySelector(".shore"),
    roll = document.querySelector(".roll");
  function copyLayer(i, c) {
    let el = layers[i].cloneNode();
    el.className = c;
    shore.appendChild(el);
    return el;
  }
  const lake = copyLayer(2, "water"),
    cloud = copyLayer(5, "cloud");
  document.body.style.setProperty("--hills", "url(" + layers[1].src + ")");
  const veil = document.createElement("div");
  veil.className = "veil";
  shore.appendChild(veil);
  cloud.className = "";
  veil.appendChild(cloud);
  function draw() {
    p = motion.matches
      ? 0
      : Math.min(
          1,
          Math.max(0, (scrollY - hero.offsetTop) / hero.offsetHeight),
        );
    const progress = Math.max(0, Math.min(1, (p - 0.21) / 0.34));
    const reveal = motion.matches
      ? scrollY > 12
        ? 1
        : 0
      : progress * progress * (3 - 2 * progress);
    veil.style.opacity = 1 - reveal;
    cloud.style.left = -10 + reveal * 9 + "%";
    roll.querySelector(".rod").style.opacity = reveal;

    if (scrollY > 150) away = true;
    if (p === 1) flight = 1;
    if (scrollY < 80 || motion.matches) away = false;

    [28, 14, 0, 0, 0, 1].forEach(
      (v, i) =>
        (layers[i].style.transform =
          "translate3d(" + (i === 5 ? p * 24 : 0) + "%," + v * p + "%,0)"),
    );
    title.style.transform = "translateY(" + -80 * p + "%)";
    title.style.opacity = Math.max(0, 1 - p * 3);
    cue.style.opacity = Math.max(0, 1 - p * 7);
    cancelAnimationFrame(frame);
    animate(performance.now());
  }
  function animate(now) {
    let dt = Math.max(0, (now - last) / 1000);
    last = now;
    let t = motion.matches ? 0 : now / 1000;
    flight = motion.matches
      ? 0
      : Math.max(0, Math.min(1, flight + (away ? dt / 2.1 : -dt / 2.45)));
    const f = flight,
      u = f * f * (3 - 2 * f),
      sway = 0.014 * Math.sin(t * 1.46);
    layers[6].style.transformOrigin = "97.7% 100%";
    layers[6].style.transform = "rotate(" + sway + "rad)";
    let x = 1740 + 185 * sway - 1820 * u,
      y =
        895 -
        136 * sway -
        380 * Math.sin(f * 1.57) -
        270 * u +
        60 * Math.sin(4 * Math.PI * u);
    fly.setAttribute(
      "transform",
      "translate(" +
        x +
        " " +
        y +
        ") rotate(" +
        -14 * Math.sin(f * 8) +
        ") scale(" +
        (!away && f > 0.055 ? -1 : 1) +
        " 1)",
    );
    let flutter =
      f > 0
        ? 0.7 + 0.52 * Math.sin(60 * t)
        : 0.94 +
          0.06 * Math.sin(t * 4) +
          0.46 * Math.pow(Math.max(0, Math.sin(t * 3)), 4) * Math.sin(t * 35);
    wings.setAttribute("transform", "scale(1 " + flutter + ")");
    if (!motion.matches && p < 1) frame = requestAnimationFrame(animate);
  }
  draw();
  addEventListener("scroll", draw, { passive: true });
  addEventListener("resize", draw);
  motion.addListener(draw);
})();
