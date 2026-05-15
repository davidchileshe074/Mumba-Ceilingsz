"use strict";

(function () {
  const body = document.body;
  const preloader = document.querySelector("[data-preloader]");
  const header = document.querySelector(".site-header");
  const navToggle = document.querySelector("[data-nav-toggle]");
  const navMenu = document.querySelector("[data-nav-menu]");
  const scrollTopBtn = document.querySelector("[data-scroll-top]");

  const toggleMenu = (open) => {
    if (!navMenu || !navToggle) return;
    const shouldOpen = typeof open === "boolean" ? open : !navMenu.classList.contains("open");
    navMenu.classList.toggle("open", shouldOpen);
    navToggle.setAttribute("aria-expanded", String(shouldOpen));
    body.classList.toggle("menu-open", shouldOpen);
  };

  if (navToggle && navMenu) {
    navToggle.addEventListener("click", () => toggleMenu());

    navMenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => toggleMenu(false));
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth >= 860) toggleMenu(false);
    });
  }

  const updateHeaderOnScroll = () => {
    const scrolled = window.scrollY > 18;
    if (header) header.classList.toggle("scrolled", scrolled);
    if (scrollTopBtn) scrollTopBtn.classList.toggle("visible", window.scrollY > 500);
  };

  window.addEventListener("scroll", updateHeaderOnScroll, { passive: true });
  updateHeaderOnScroll();

  if (scrollTopBtn) {
    scrollTopBtn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  if (preloader) {
    window.addEventListener("load", () => {
      setTimeout(() => preloader.classList.add("is-hidden"), 260);
    });
  }

  const setActiveNavLink = () => {
    const currentPath = window.location.pathname.split("/").pop() || "index.html";
    document.querySelectorAll(".nav-link").forEach((link) => {
      const href = link.getAttribute("href");
      if (!href) return;
      const page = href.split("#")[0];
      if (
        page &&
        (page === currentPath ||
          (page === "index.html" && currentPath === "") ||
          (page === "index.html" && currentPath === "index.html"))
      ) {
        link.classList.add("active");
      }
    });
  };
  setActiveNavLink();

  if (window.AOS) {
    window.AOS.init({
      duration: 780,
      once: true,
      offset: 60,
      easing: "ease-out-cubic",
      disable: "phone",
    });
  }

  if (window.Swiper && document.querySelector(".hero-swiper")) {
    new window.Swiper(".hero-swiper", {
      loop: true,
      speed: 1100,
      effect: "fade",
      autoplay: {
        delay: 4200,
        disableOnInteraction: false,
      },
      pagination: {
        el: ".hero-pagination",
        clickable: true,
      },
    });
  }

  if (window.Swiper && document.querySelector(".testimonial-swiper")) {
    new window.Swiper(".testimonial-swiper", {
      loop: true,
      speed: 750,
      autoplay: {
        delay: 4600,
        disableOnInteraction: false,
      },
      spaceBetween: 16,
      pagination: {
        el: ".testimonial-pagination",
        clickable: true,
      },
      breakpoints: {
        720: {
          slidesPerView: 2,
        },
        1080: {
          slidesPerView: 3,
        },
      },
    });
  }

  const animateCounter = (el) => {
    const target = Number(el.dataset.counter || 0);
    const suffix = el.dataset.suffix || "";
    const duration = 1500;
    let startTime = null;

    const frame = (ts) => {
      if (!startTime) startTime = ts;
      const progress = Math.min((ts - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = Math.round(eased * target);
      el.textContent = `${value}${suffix}`;
      if (progress < 1) requestAnimationFrame(frame);
    };

    requestAnimationFrame(frame);
  };

  const counterEls = document.querySelectorAll("[data-counter]");
  if (counterEls.length) {
    const counterObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          animateCounter(entry.target);
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.5 }
    );
    counterEls.forEach((el) => counterObserver.observe(el));
  }

  document.querySelectorAll(".faq-item").forEach((item) => {
    const btn = item.querySelector(".faq-question");
    const answer = item.querySelector(".faq-answer");
    if (!btn || !answer) return;
    btn.addEventListener("click", () => {
      const isOpen = item.classList.contains("open");
      item.parentElement?.querySelectorAll(".faq-item.open").forEach((openItem) => {
        if (openItem !== item) {
          openItem.classList.remove("open");
          const openAnswer = openItem.querySelector(".faq-answer");
          if (openAnswer) openAnswer.style.maxHeight = "0px";
        }
      });
      item.classList.toggle("open", !isOpen);
      answer.style.maxHeight = !isOpen ? `${answer.scrollHeight}px` : "0px";
    });
  });

  document.querySelectorAll("[data-filter-group]").forEach((group) => {
    const targetSelector = group.getAttribute("data-target");
    if (!targetSelector) return;
    const items = document.querySelectorAll(targetSelector);
    const buttons = group.querySelectorAll("[data-filter]");

    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const filter = btn.getAttribute("data-filter") || "all";
        buttons.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");

        items.forEach((item) => {
          const categories = (item.getAttribute("data-category") || "")
            .split("|")
            .map((value) => value.trim());
          const show = filter === "all" || categories.includes(filter);
          item.classList.toggle("hidden", !show);
        });
      });
    });
  });

  const galleryModal = document.querySelector("[data-gallery-modal]");
  const galleryModalImage = document.querySelector("[data-gallery-modal-image]");
  const galleryModalClose = document.querySelector("[data-gallery-modal-close]");

  const closeModal = () => {
    if (!galleryModal) return;
    galleryModal.classList.remove("open");
    body.style.overflow = "";
  };

  if (galleryModal && galleryModalImage) {
    document.querySelectorAll("[data-gallery-item]").forEach((item) => {
      item.addEventListener("click", () => {
        const source = item.getAttribute("data-full") || item.querySelector("img")?.src;
        if (!source) return;
        galleryModalImage.src = source;
        galleryModal.classList.add("open");
        body.style.overflow = "hidden";
      });
    });

    galleryModalClose?.addEventListener("click", closeModal);
    galleryModal.addEventListener("click", (event) => {
      if (event.target === galleryModal) closeModal();
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeModal();
    });
  }

  document.querySelectorAll("[data-compare]").forEach((card) => {
    const range = card.querySelector("[data-compare-range]");
    const afterLayer = card.querySelector(".comparison-after");
    const handle = card.querySelector(".comparison-handle");
    if (!range || !afterLayer || !handle) return;

    const updateComparison = () => {
      const percent = Number(range.value);
      afterLayer.style.clipPath = `inset(0 ${100 - percent}% 0 0)`;
      handle.style.left = `${percent}%`;
    };

    range.addEventListener("input", updateComparison);
    updateComparison();
  });

  const notify = (message, type = "success") => {
    const el = document.querySelector("[data-notify]");
    if (!el) return;
    el.textContent = message;
    el.classList.remove("success", "error");
    el.classList.add(type, "show");
    setTimeout(() => el.classList.remove("show"), 3200);
  };

  document.querySelectorAll("[data-ajax-form]").forEach((form) => {
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      const submitBtn = form.querySelector('[type="submit"]');
      const initialText = submitBtn ? submitBtn.textContent : "";

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Sending...";
      }

      try {
        await new Promise((resolve) => setTimeout(resolve, 1100));
        form.reset();
        const successMessage =
          form.dataset.successMessage || "Your request was sent successfully.";
        notify(successMessage, "success");
      } catch (error) {
        notify("Submission failed. Please try again.", "error");
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = initialText;
        }
      }
    });
  });

  const fileInput = document.querySelector("[data-file-input]");
  const fileNote = document.querySelector("[data-file-note]");
  if (fileInput && fileNote) {
    fileInput.addEventListener("change", () => {
      const count = fileInput.files ? fileInput.files.length : 0;
      fileNote.textContent =
        count > 0 ? `${count} file(s) selected for quote request.` : "Upload project photos (optional).";
    });
  }

  const estimator = document.querySelector("[data-estimator]");
  if (estimator) {
    const serviceField = estimator.querySelector("[data-estimate-service]");
    const sizeField = estimator.querySelector("[data-estimate-size]");
    const finishField = estimator.querySelector("[data-estimate-finish]");
    const button = estimator.querySelector("[data-estimate-btn]");
    const output = estimator.querySelector("[data-estimate-output]");

    const baseRates = {
      gypsum: 520,
      pvc: 420,
      paint: 340,
      renovation: 760,
      build: 1200,
    };

    const finishMultipliers = {
      standard: 1,
      premium: 1.2,
      luxury: 1.45,
    };

    const formatter = new Intl.NumberFormat("en-US");

    if (button && serviceField && sizeField && finishField && output) {
      button.addEventListener("click", () => {
        const service = serviceField.value || "gypsum";
        const size = Number(sizeField.value);
        const finish = finishField.value || "standard";

        if (!size || size < 10) {
          output.textContent = "Enter a valid project size (minimum 10 m²).";
          return;
        }

        const rate = (baseRates[service] || baseRates.gypsum) * (finishMultipliers[finish] || 1);
        const low = Math.round(size * rate * 0.85);
        const high = Math.round(size * rate * 1.15);

        output.innerHTML = `Estimated range: <strong>ZMW ${formatter.format(low)} - ZMW ${formatter.format(
          high
        )}</strong>. Final cost depends on site conditions, design complexity, and material selection.`;
      });
    }
  }

  document.querySelectorAll("[data-year]").forEach((el) => {
    el.textContent = String(new Date().getFullYear());
  });
})();
