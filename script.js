(function () {
  "use strict";

  // ===== Dark mode toggle =====
  const root = document.documentElement;
  const THEME_KEY = "sv-theme";

  function applyTheme(theme) {
    if (theme === "dark") root.setAttribute("data-theme", "dark");
    else root.removeAttribute("data-theme");
  }

  function initTheme() {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === "dark" || saved === "light") {
      applyTheme(saved === "dark" ? "dark" : "light");
    } else {
      // default follow system
      const prefersDark =
        window.matchMedia &&
        window.matchMedia("(prefers-color-scheme: dark)").matches;
      applyTheme(prefersDark && prefersDark.matches ? "dark" : "light");
    }
  }

  function toggleTheme() {
    const isDark = root.getAttribute("data-theme") === "dark";
    const next = isDark ? "light" : "dark";
    localStorage.setItem(THEME_KEY, next);
    applyTheme(next);
  }

  // ===== Sticky navbar scroll =====
  function initNavbarScroll() {
    const nav = document.querySelector(".navbar");
    if (!nav) return;

    const onScroll = () => {
      if (window.scrollY > 20) nav.classList.add("scrolled");
      else nav.classList.remove("scrolled");
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  // ===== Catalog filter =====
  function initCatalogFilter() {
    const buttons = document.querySelectorAll("[data-filter]");
    const products = document.querySelectorAll("[data-category]");
    if (!buttons.length || !products.length) return;

    const normalize = (s) =>
      String(s || "")
        .trim()
        .toLowerCase();

    const showOnly = (value) => {
      const v = normalize(value);
      products.forEach((p) => {
        const cat = normalize(p.getAttribute("data-category"));
        const match = v === "all" || cat === v;
        p.style.display = match ? "" : "none";
      });
    };

    buttons.forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();

        const filter = btn.getAttribute("data-filter");

        buttons.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");

        // Filter utama: summer -> data-category="summer", winter -> data-category="winter"
        showOnly(filter);

        // Simpan pilihan agar konsisten saat reload
        localStorage.setItem("sv-catalog-filter", normalize(filter));
      });
    });

    // Auto-apply filter dari localStorage
    const saved = localStorage.getItem("sv-catalog-filter");
    if (saved) {
      const targetBtn = document.querySelector(`[data-filter="${saved}"]`);
      if (targetBtn) targetBtn.click();
      else showOnly("all");
    }
  }

  // ===== Form validation (Bootstrap style) =====
  function initValidatedForms() {
    const forms = document.querySelectorAll("form.needs-validation");
    if (!forms.length) return;

    Array.from(forms).forEach((form) => {
      form.addEventListener("submit", (event) => {
        if (!form.checkValidity()) {
          event.preventDefault();
          event.stopPropagation();
        }
        form.classList.add("was-validated");
      });
    });
  }

  // ===== WhatsApp order builder =====
  function initWhatsApp() {
    const btn = document.querySelector("[data-ws-send]");
    if (!btn) return;

    btn.addEventListener("click", (e) => {
      e.preventDefault();

      const itemsEl = document.querySelector("[data-order-items]");
      const name = document.querySelector('[name="nama"]')?.value || "";
      const addr = document.querySelector('[name="alamat"]')?.value || "";
      const wa = document.querySelector('[name="whatsapp"]')?.value || "";
      const courier = document.querySelector('[name="kurir"]')?.value || "";

      const orderItems = itemsEl ? itemsEl.textContent.trim() : "";
      const totalEl = document.querySelector("[data-order-total]");
      const total = totalEl ? totalEl.textContent.trim() : "";

      const msg = [
        "Halo SeasonalVibe! Saya ingin konfirmasi pesanan:",
        "",
        `Nama: ${name}`,
        `Alamat: ${addr}`,
        `No. WhatsApp: ${wa}`,
        `Kurir: ${courier}`,
        "",
        "Item:",
        orderItems || "(tidak ada)",
        "",
        `Total: ${total}`,
      ].join("\n");

      const phone = btn.getAttribute("data-ws-phone") || "";
      if (!phone) {
        alert("Nomor WhatsApp belum diatur (data-ws-phone).");
        return;
      }

      const url = `https://wa.me/${phone}?text=${encodeURIComponent(msg)}`;
      window.open(url, "_blank", "noopener");
    });
  }

  // ===== Init all =====
  document.addEventListener("DOMContentLoaded", () => {
    initTheme();
    initNavbarScroll();
    initCatalogFilter();
    initValidatedForms();
    initWhatsApp();

    const toggleBtn = document.querySelector("[data-theme-toggle]");
    if (toggleBtn) toggleBtn.addEventListener("click", () => toggleTheme());
  });
})();
