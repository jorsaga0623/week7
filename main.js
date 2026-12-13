const menuToggle = document.querySelector(".menu-toggle");
const mainNavigation = document.getElementById("main-navigation");
const phoneLayout = window.matchMedia("(width < 600px)");

function closeNavigation() {
  menuToggle.setAttribute("aria-expanded", "false");
}

menuToggle.hidden = false;

menuToggle.addEventListener("click", () => {
  if (menuToggle.getAttribute("aria-expanded") === "true") {
    closeNavigation();
  } else {
    menuToggle.setAttribute("aria-expanded", "true");
  }
});

mainNavigation.addEventListener("click", (event) => {
  if (phoneLayout.matches && event.target.closest("a")) {
    closeNavigation();
    menuToggle.focus({ preventScroll: true });
  }
});

document.addEventListener("keydown", (event) => {
  if (
    event.key === "Escape" &&
    phoneLayout.matches &&
    menuToggle.getAttribute("aria-expanded") === "true"
  ) {
    closeNavigation();
    menuToggle.focus();
  }
});

phoneLayout.addEventListener("change", closeNavigation);

const hero = document.querySelector(".hero");
const heroDots = hero.querySelectorAll(".hero-dots button");
const heroPhotos = hero.querySelectorAll(".hero-photo");

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let currentHeroPhoto = 0;
let heroTimer;

function showHeroPhoto(index) {
  currentHeroPhoto = index;
  heroPhotos.forEach((photo, photoIndex) => {
    photo.classList.toggle("is-active", photoIndex === index);
  });

  heroDots.forEach((dot, dotIndex) => {
    if (dotIndex === index) {
      dot.setAttribute("aria-current", "true");
    } else {
      dot.removeAttribute("aria-current");
    }
  });
}

function restartHeroTimer() {
  window.clearInterval(heroTimer);

  if (!reducedMotion.matches) {
    heroTimer = window.setInterval(() => {
      showHeroPhoto((currentHeroPhoto + 1) % heroPhotos.length);
    }, 5000);
  }
}

heroDots.forEach((dot, index) => {
  dot.addEventListener("click", () => {
    showHeroPhoto(index);
    restartHeroTimer();
  });
});

restartHeroTimer();

function addCardPagination(track, label) {
  const controls = document.createElement("div");
  controls.className = "card-dots";
  controls.setAttribute("role", "group");
  controls.setAttribute("aria-label", label);

  const dots = Array.from(track.children, (card, index) => {
    const dot = document.createElement("button");
    const name =
      card.getAttribute("aria-label") || card.querySelector("h3").textContent;

    dot.type = "button";
    dot.setAttribute("aria-label", "Show " + name);
    dot.setAttribute("aria-controls", track.id);

    dot.addEventListener("click", () => {
      track.scrollTo({
        left: index * track.clientWidth,
        behavior: reducedMotion.matches ? "instant" : "smooth",
      });
    });

    controls.append(dot);
    return dot;
  });

  function updateCurrentDot() {
    if (!phoneLayout.matches || !track.clientWidth) return;

    const index = Math.max(
      0,
      Math.min(
        dots.length - 1,
        Math.round(track.scrollLeft / track.clientWidth),
      ),
    );

    dots.forEach((dot, dotIndex) => {
      if (dotIndex === index) {
        dot.setAttribute("aria-current", "true");
      } else {
        dot.removeAttribute("aria-current");
      }
    });
  }

  track.after(controls);
  track.addEventListener("scroll", updateCurrentDot, { passive: true });
  phoneLayout.addEventListener("change", updateCurrentDot);
  updateCurrentDot();
}

addCardPagination(document.getElementById("history"), "Choose a dynasty");
addCardPagination(
  document.getElementById("subject-slides"),
  "Choose a subject",
);
