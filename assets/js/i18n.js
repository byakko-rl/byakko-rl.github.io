(function () {
  const STORAGE_KEY = "byakko_lang";

  function detectDefaultLang() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === "ru" || saved === "en") return saved;
    } catch (_) {}
    const navLang = (navigator.language || "en").toLowerCase();
    return navLang.startsWith("ru") ? "ru" : "en";
  }

  function applyLang(lang) {
    document.documentElement.setAttribute("data-active-lang", lang);
    document.documentElement.setAttribute("lang", lang);
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch (_) {}

    document.querySelectorAll(".lang-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.setLang === lang);
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    applyLang(detectDefaultLang());

    document.querySelectorAll(".lang-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        applyLang(btn.dataset.setLang);
      });
    });

    // Lightbox for screenshots
    const lightbox = document.getElementById("lightbox");
    const lightboxImg = document.getElementById("lightbox-img");
    if (lightbox && lightboxImg) {
      document.querySelectorAll(".shot-card").forEach((card) => {
        card.addEventListener("click", () => {
          const img = card.querySelector("img");
          if (!img) return;
          lightboxImg.src = img.src;
          lightboxImg.alt = img.alt || "";
          lightbox.classList.add("open");
        });
      });

      lightbox.addEventListener("click", () => {
        lightbox.classList.remove("open");
        lightboxImg.src = "";
      });

      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && lightbox.classList.contains("open")) {
          lightbox.classList.remove("open");
          lightboxImg.src = "";
        }
      });
    }
  });
})();
