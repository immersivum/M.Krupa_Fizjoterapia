const yearlyNode = document.querySelector("#year");
if (yearlyNode) {
  yearlyNode.textContent = new Date().getFullYear();
}

const themeToggle = document.querySelector(".theme-toggle");
const themeIcon = document.querySelector(".theme-toggle-icon");
const themeText = document.querySelector(".theme-toggle-text");
const THEME_STORAGE_KEY = "mateusz-krupa-theme";

const applyTheme = (theme) => {
  const isDark = theme === "dark";
  if (isDark) {
    document.documentElement.setAttribute("data-theme", "dark");
  } else {
    document.documentElement.removeAttribute("data-theme");
  }

  if (themeToggle) {
    themeToggle.setAttribute("aria-pressed", String(isDark));
    themeToggle.setAttribute(
      "aria-label",
      isDark ? "Przełącz na jasny motyw" : "Przełącz na ciemny motyw"
    );
  }
  if (themeIcon) {
    themeIcon.textContent = isDark ? "☀️" : "🌙";
  }
  if (themeText) {
    themeText.textContent = isDark ? "Jasny" : "Ciemny";
  }
};

let savedTheme = "light";
try {
  const fromStorage = window.localStorage.getItem(THEME_STORAGE_KEY);
  if (fromStorage === "dark" || fromStorage === "light") {
    savedTheme = fromStorage;
  }
} catch (error) {
  savedTheme = "light";
}
applyTheme(savedTheme);

themeToggle?.addEventListener("click", () => {
  const isDark = document.documentElement.getAttribute("data-theme") === "dark";
  const nextTheme = isDark ? "light" : "dark";
  applyTheme(nextTheme);
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
  } catch (error) {
    // Ignore storage errors (private mode / blocked storage).
  }
});

const menuToggle = document.querySelector(".menu-toggle");
const mainNav = document.querySelector(".main-nav");
if (menuToggle && mainNav) {
  menuToggle.addEventListener("click", () => {
    const expanded = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!expanded));
    mainNav.classList.toggle("is-open");
  });

  mainNav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      menuToggle.setAttribute("aria-expanded", "false");
      mainNav.classList.remove("is-open");
    });
  });
}

const revealElements = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) {
          return;
        }
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.12 }
  );

  revealElements.forEach((element) => revealObserver.observe(element));
} else {
  revealElements.forEach((element) => element.classList.add("is-visible"));
}

const numberFormatter = new Intl.NumberFormat("pl-PL", {
  notation: "compact",
  compactDisplay: "short",
  maximumFractionDigits: 1
});

const statNodes = document.querySelectorAll(".stat-value[data-counter]");
const animateValue = (node, finalValue) => {
  const duration = 1300;
  const start = performance.now();
  const value = Number(finalValue);

  const step = (now) => {
    const progress = Math.min((now - start) / duration, 1);
    const current = Math.floor(progress * value);
    node.textContent = numberFormatter.format(current);
    if (progress < 1) {
      requestAnimationFrame(step);
    } else {
      node.textContent = numberFormatter.format(value);
    }
  };

  requestAnimationFrame(step);
};

if ("IntersectionObserver" in window) {
  const counterObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) {
          return;
        }
        const finalValue = entry.target.getAttribute("data-counter");
        animateValue(entry.target, finalValue);
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.35 }
  );
  statNodes.forEach((node) => counterObserver.observe(node));
} else {
  statNodes.forEach((node) => {
    const finalValue = Number(node.getAttribute("data-counter"));
    node.textContent = numberFormatter.format(finalValue);
  });
}

const slides = Array.from(document.querySelectorAll(".slide"));
const prevButton = document.querySelector(".slider-btn.prev");
const nextButton = document.querySelector(".slider-btn.next");
let slideIndex = 0;
let sliderInterval;

const showSlide = (index) => {
  if (!slides.length) {
    return;
  }
  slideIndex = (index + slides.length) % slides.length;
  slides.forEach((slide, idx) => {
    slide.classList.toggle("is-active", idx === slideIndex);
  });
};

const startSlider = () => {
  sliderInterval = window.setInterval(() => showSlide(slideIndex + 1), 5500);
};

const restartSlider = () => {
  window.clearInterval(sliderInterval);
  startSlider();
};

if (slides.length) {
  showSlide(0);
  startSlider();
  prevButton?.addEventListener("click", () => {
    showSlide(slideIndex - 1);
    restartSlider();
  });
  nextButton?.addEventListener("click", () => {
    showSlide(slideIndex + 1);
    restartSlider();
  });
}

const sessionInput = document.querySelector("#sessions");
const sessionCount = document.querySelector("#session-count");
const totalCost = document.querySelector("#total-cost");

const calculatePlan = () => {
  if (!sessionInput || !sessionCount || !totalCost) {
    return;
  }

  const visits = Number(sessionInput.value);
  const basePrice = 150;
  const total = visits * basePrice;
  sessionCount.textContent = String(visits);
  totalCost.textContent = `${Math.round(total)} zł`;
};

sessionInput?.addEventListener("input", calculatePlan);
calculatePlan();

const faqItems = document.querySelectorAll(".faq details");
faqItems.forEach((item) => {
  item.addEventListener("toggle", () => {
    if (!item.open) {
      return;
    }
    faqItems.forEach((other) => {
      if (other !== item) {
        other.open = false;
      }
    });
  });
});

const form = document.querySelector("#contact-form");
const formStatus = document.querySelector("#form-status");

const setStatus = (message, variant) => {
  if (!formStatus) {
    return;
  }
  formStatus.textContent = message;
  formStatus.classList.remove("success", "error");
  if (variant) {
    formStatus.classList.add(variant);
  }
};

form?.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!(form instanceof HTMLFormElement)) {
    return;
  }

  const data = new FormData(form);
  const name = String(data.get("name") || "").trim();
  const phone = String(data.get("phone") || "").trim();
  const email = String(data.get("email") || "").trim();
  const message = String(data.get("message") || "").trim();

  if (!name || !phone || !email || !message) {
    setStatus("Uzupełnij wszystkie pola formularza.", "error");
    return;
  }

  const subject = encodeURIComponent(`Zapytanie ze strony ${name}`);
  const body = encodeURIComponent(
    [
      `Imię i nazwisko: ${name}`,
      `Telefon: ${phone}`,
      `E-mail: ${email}`,
      "",
      "Wiadomość:",
      message
    ].join("\n")
  );

  window.location.href = `mailto:mateuszkrupa1998@gmail.com?subject=${subject}&body=${body}`;
  setStatus(
    "Dziękujemy. Otworzył się Twój klient poczty z gotową wiadomością. Możesz ją teraz wysłać.",
    "success"
  );
  form.reset();
  calculatePlan();
});
