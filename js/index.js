document.addEventListener("DOMContentLoaded", () => {
  // ============================================
  // 1. إعدادات الثيم (Dark / Light Mode) وحفظها في LocalStorage
  // ============================================
  const themeToggleBtn = document.getElementById("theme-toggle-button");
  const htmlElement = document.documentElement;
  const THEME_STORAGE_KEY = "portfolio_theme_mode";

  const applyThemeMode = (mode) => {
    const isDark = mode === "dark";
    htmlElement.classList.toggle("dark", isDark);
    if (themeToggleBtn) {
      themeToggleBtn.setAttribute("aria-pressed", String(isDark));
    }
    localStorage.setItem(THEME_STORAGE_KEY, mode);
  };

  const savedTheme =
    localStorage.getItem(THEME_STORAGE_KEY) || (htmlElement.classList.contains("dark") ? "dark" : "light");
  applyThemeMode(savedTheme);

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener("click", () => {
      const nextMode = htmlElement.classList.contains("dark") ? "light" : "dark";
      applyThemeMode(nextMode);
    });
  }

  // ============================================
  // 2. لوحة تخصيص المظهر (الخطوط + ألوان الثيم + حركة الترس مع السايد بار)
  // ============================================
  const settingsToggle = document.getElementById("settings-toggle");
  const settingsSidebar = document.getElementById("settings-sidebar");
  const closeSettingsBtn = document.getElementById("close-settings");
  const resetSettingsBtn = document.getElementById("reset-settings");
  const fontOptions = document.querySelectorAll(".font-option");
  const colorsGrid = document.getElementById("theme-colors-grid");

  const FONT_STORAGE_KEY = "portfolio_selected_font";
  const COLOR_STORAGE_KEY = "portfolio_selected_color";

  // قائمة الألوان المتاحة للثيم
  const themePalettes = [
    { name: "Indigo", primary: "#6366f1", secondary: "#8b5cf6", accent: "#a855f7" },
    { name: "Emerald", primary: "#10b981", secondary: "#059669", accent: "#14b8a6" },
    { name: "Rose", primary: "#f43f5e", secondary: "#ec4899", accent: "#fb7185" },
    { name: "Sky", primary: "#0ea5e9", secondary: "#0284c7", accent: "#38bdf8" },
    { name: "Amber", primary: "#f59e0b", secondary: "#d97706", accent: "#fbbf24" },
    { name: "Violet", primary: "#8b5cf6", secondary: "#7c3aed", accent: "#c084fc" },
    { name: "Orange", primary: "#f97316", secondary: "#ea580c", accent: "#fb923c" },
    { name: "Teal", primary: "#14b8a6", secondary: "#0d9488", accent: "#2dd4bf" },
  ];

  const DEFAULT_FONT = "tajawal";
  const DEFAULT_PALETTE = themePalettes[0];

  // [تعديل 1]: إضافة كلاس "is-open" لزرار الترس عند فتح السايد بار لكي يتحرك معها بسلاسة
  const setSidebarState = (isOpen) => {
    if (!settingsSidebar || !settingsToggle) return;
    settingsSidebar.classList.toggle("translate-x-full", !isOpen);
    settingsToggle.classList.toggle("is-open", isOpen);
    settingsSidebar.setAttribute("aria-hidden", String(!isOpen));
    settingsToggle.setAttribute("aria-expanded", String(isOpen));
  };

  if (settingsToggle) {
    settingsToggle.addEventListener("click", (e) => {
      e.stopPropagation();
      const isCurrentlyOpen = !settingsSidebar.classList.contains("translate-x-full");
      setSidebarState(!isCurrentlyOpen);
    });
  }

  if (closeSettingsBtn) {
    closeSettingsBtn.addEventListener("click", () => setSidebarState(false));
  }

  // إغلاق السايد بار عند الضغط خارجها
  document.addEventListener("click", (e) => {
    if (
      settingsSidebar &&
      !settingsSidebar.classList.contains("translate-x-full") &&
      !settingsSidebar.contains(e.target) &&
      !settingsToggle?.contains(e.target)
    ) {
      setSidebarState(false);
    }
  });

  // إغلاق السايد بار عند الضغط على زر Escape
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      setSidebarState(false);
    }
  });

  const applyFont = (fontKey) => {
    const validFonts = ["alexandria", "tajawal", "cairo"];
    const selectedFont = validFonts.includes(fontKey) ? fontKey : DEFAULT_FONT;

    validFonts.forEach((f) => document.body.classList.remove(`font-${f}`));
    document.body.classList.add(`font-${selectedFont}`);

    fontOptions.forEach((btn) => {
      const isSelected = btn.dataset.font === selectedFont;
      btn.classList.toggle("active", isSelected);
      btn.classList.toggle("border-primary", isSelected);
      btn.setAttribute("aria-checked", String(isSelected));
    });

    localStorage.setItem(FONT_STORAGE_KEY, selectedFont);
  };

  fontOptions.forEach((btn) => {
    btn.addEventListener("click", () => {
      applyFont(btn.dataset.font);
    });
  });

  // تمييز زر اللون النشط حالياً
  const highlightActiveColorButton = (paletteName) => {
    if (!colorsGrid) return;
    const buttons = colorsGrid.querySelectorAll("button[data-color-name]");
    buttons.forEach((btn) => {
      const isActive = btn.dataset.colorName === paletteName;
      btn.setAttribute("aria-pressed", String(isActive));
      btn.style.transform = isActive ? "scale(1.12)" : "scale(1)";
      btn.style.boxShadow = isActive
        ? "0 0 0 3px #ffffff, 0 0 0 5px var(--color-primary)"
        : "0 4px 10px rgba(0, 0, 0, 0.2)";
      btn.style.borderColor = isActive ? "#ffffff" : "rgba(255, 255, 255, 0.25)";
    });
  };

  // تحديث متغيرات CSS الخاصة بالألوان وحفظها
  const applyColorPalette = (palette) => {
    const root = document.documentElement;
    root.style.setProperty("--color-primary", palette.primary);
    root.style.setProperty("--color-secondary", palette.secondary);
    root.style.setProperty("--color-accent", palette.accent);

    highlightActiveColorButton(palette.name);
    localStorage.setItem(COLOR_STORAGE_KEY, JSON.stringify(palette));
  };

  // إنشاء أزرار الألوان داخل شبكة الألوان
  if (colorsGrid) {
    colorsGrid.innerHTML = "";
    colorsGrid.style.display = "grid";
    colorsGrid.style.gridTemplateColumns = "repeat(4, minmax(0, 1fr))";
    colorsGrid.style.gap = "12px";

    themePalettes.forEach((palette) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.dataset.colorName = palette.name;
      btn.setAttribute("aria-label", `لون الثيم ${palette.name}`);
      btn.setAttribute("aria-pressed", "false");

      btn.style.width = "100%";
      btn.style.height = "44px";
      btn.style.minHeight = "44px";
      btn.style.borderRadius = "9999px";
      btn.style.background = `linear-gradient(135deg, ${palette.primary}, ${palette.secondary})`;
      btn.style.border = "2px solid rgba(255, 255, 255, 0.25)";
      btn.style.cursor = "pointer";
      btn.style.transition = "transform 0.2s ease, box-shadow 0.2s ease";
      btn.style.display = "block";

      btn.addEventListener("mouseenter", () => {
        if (btn.getAttribute("aria-pressed") !== "true") {
          btn.style.transform = "scale(1.06)";
        }
      });

      btn.addEventListener("mouseleave", () => {
        if (btn.getAttribute("aria-pressed") !== "true") {
          btn.style.transform = "scale(1)";
        }
      });

      btn.addEventListener("click", () => applyColorPalette(palette));
      colorsGrid.appendChild(btn);
    });
  }

  // إعادة الخط واللون إلى الإعدادات الافتراضية
  if (resetSettingsBtn) {
    resetSettingsBtn.addEventListener("click", () => {
      applyFont(DEFAULT_FONT);
      applyColorPalette(DEFAULT_PALETTE);
    });
  }

  // استرجاع الخط واللون المحفوظين عند تحميل الصفحة
  const savedFont = localStorage.getItem(FONT_STORAGE_KEY) || DEFAULT_FONT;
  applyFont(savedFont);

  let savedPalette = DEFAULT_PALETTE;
  try {
    const parsed = JSON.parse(localStorage.getItem(COLOR_STORAGE_KEY));
    if (parsed && parsed.primary && parsed.secondary) {
      savedPalette = parsed;
    }
  } catch {
    savedPalette = DEFAULT_PALETTE;
  }
  applyColorPalette(savedPalette);

  // ============================================
  // 3. زر الصعود للأعلى بعد تجاوز الصفحة الرئيسية
  // ============================================
  const scrollToTopBtn = document.getElementById("scroll-to-top");
  const heroSection = document.getElementById("hero-section");

  const toggleScrollToTopButton = () => {
    if (!scrollToTopBtn) return;
    const heroHeight = heroSection ? heroSection.offsetHeight : window.innerHeight;
    const threshold = Math.max(heroHeight * 0.85, window.innerHeight);
    const shouldShow = window.scrollY >= threshold;

    scrollToTopBtn.classList.toggle("opacity-0", !shouldShow);
    scrollToTopBtn.classList.toggle("invisible", !shouldShow);
    scrollToTopBtn.classList.toggle("opacity-100", shouldShow);
    scrollToTopBtn.classList.toggle("visible", shouldShow);
  };

  if (scrollToTopBtn) {
    scrollToTopBtn.addEventListener("click", () => {
      const icon = scrollToTopBtn.querySelector("i");
      if (icon) {
        icon.style.transition = "transform 0.45s ease-in";
        icon.style.transform = "rotate(-45deg) translate(12px, -12px)";
        setTimeout(() => {
          icon.style.transform = "rotate(-45deg) translate(0, 0)";
        }, 500);
      }

      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    });
  }

  // ============================================
  // 4. السكرول إسباي (ScrollSpy) لتحديد القسم النشط في النافبار
  // ============================================
  const navLinks = document.querySelectorAll('.nav-links a[href^="#"]');
  const sections = Array.from(navLinks)
    .map((link) => {
      const id = link.getAttribute("href")?.slice(1);
      return id ? document.getElementById(id) : null;
    })
    .filter(Boolean);

  const updateScrollSpy = () => {
    if (!sections.length || !navLinks.length) return;

    const scrollPosition = window.scrollY + 140;
    let currentSectionId = sections[0].id;

    sections.forEach((section) => {
      const sectionTop = section.offsetTop;
      const sectionHeight = section.offsetHeight;
      if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
        currentSectionId = section.id;
      }
    });

    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 20) {
      currentSectionId = sections[sections.length - 1].id;
    }

    navLinks.forEach((link) => {
      const targetId = link.getAttribute("href")?.slice(1);
      link.classList.toggle("active", targetId === currentSectionId);
    });
  };

  let isTicking = false;
  const onScrollOrResize = () => {
    if (!isTicking) {
      window.requestAnimationFrame(() => {
        toggleScrollToTopButton();
        updateScrollSpy();
        isTicking = false;
      });
      isTicking = true;
    }
  };

  window.addEventListener("scroll", onScrollOrResize, { passive: true });
  window.addEventListener("resize", onScrollOrResize, { passive: true });

  toggleScrollToTopButton();
  updateScrollSpy();

  // ============================================
  // 5. فلترة المشاريع (Portfolio Filter)
  // ============================================
  const filterButtons = document.querySelectorAll(".portfolio-filter");
  const portfolioItems = document.querySelectorAll(".portfolio-item");

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const selectedFilter = btn.dataset.filter;

      filterButtons.forEach((b) => {
        const isActive = b === btn;
        b.classList.toggle("active", isActive);
        b.setAttribute("aria-pressed", String(isActive));
        if (isActive) {
          b.classList.add(
            "bg-linear-to-r",
            "from-primary",
            "to-secondary",
            "text-white",
            "shadow-lg",
            "shadow-primary/50",
          );
          b.classList.remove("bg-white", "dark:bg-slate-800", "text-slate-600", "dark:text-slate-300");
        } else {
          b.classList.remove(
            "bg-linear-to-r",
            "from-primary",
            "to-secondary",
            "text-white",
            "shadow-lg",
            "shadow-primary/50",
          );
          b.classList.add("bg-white", "dark:bg-slate-800", "text-slate-600", "dark:text-slate-300");
        }
      });

      portfolioItems.forEach((item) => {
        const category = item.dataset.category;
        const shouldShow = selectedFilter === "all" || category === selectedFilter;
        item.classList.toggle("hidden", !shouldShow);
      });
    });
  });

  // ============================================
  // 6. كاروسيل التوصيات (أزرار يمين/شمال + مؤشرات + سحب باليد والماوس)
  // ============================================
  const carouselTrack = document.getElementById("testimonials-carousel");
  const testimonialCards = document.querySelectorAll("#testimonials-carousel .testimonial-card");
  const prevTestimonialBtn = document.getElementById("prev-testimonial");
  const nextTestimonialBtn = document.getElementById("next-testimonial");
  const indicators = document.querySelectorAll(".carousel-indicator");

  if (carouselTrack && testimonialCards.length > 0) {
    let currentSlideIndex = 0;

    // [تعديل 2]: متغيرات تتبع السحب بالماوس أو التاتش (Drag / Swipe)
    let isDragging = false;
    let dragStartX = 0;
    let dragDeltaX = 0;

    // تحديد عدد الكروت الظاهرة حسب عرض الشاشة
    const getVisibleCardsCount = () => {
      if (window.innerWidth >= 1024) return 3;
      if (window.innerWidth >= 640) return 2;
      return 1;
    };

    // أقصى Index يمكن الوصول إليه بدون فراغ زائد في نهاية الكاروسيل
    const getMaxIndex = () => {
      const visibleCount = getVisibleCardsCount();
      return Math.max(0, testimonialCards.length - visibleCount);
    };

    // تحريك التراك وتحديث النقاط المؤشرة
    const updateCarousel = (extraOffsetPx = 0) => {
      const maxIndex = getMaxIndex();
      if (currentSlideIndex > maxIndex) currentSlideIndex = maxIndex;
      if (currentSlideIndex < 0) currentSlideIndex = 0;

      const cardWidth = testimonialCards[0].getBoundingClientRect().width;
      const baseMoveX = currentSlideIndex * cardWidth;
      carouselTrack.style.transform = `translateX(${baseMoveX + extraOffsetPx}px)`;

      indicators.forEach((dot, idx) => {
        const isSelected = idx === currentSlideIndex;
        dot.setAttribute("aria-selected", String(isSelected));
        dot.classList.toggle("bg-accent", isSelected);
      });
    };

    const goNextSlide = () => {
      const maxIndex = getMaxIndex();
      currentSlideIndex = currentSlideIndex >= maxIndex ? 0 : currentSlideIndex + 1;
      updateCarousel();
    };

    const goPrevSlide = () => {
      const maxIndex = getMaxIndex();
      currentSlideIndex = currentSlideIndex <= 0 ? maxIndex : currentSlideIndex - 1;
      updateCarousel();
    };

    if (nextTestimonialBtn) {
      nextTestimonialBtn.addEventListener("click", goNextSlide);
    }

    if (prevTestimonialBtn) {
      prevTestimonialBtn.addEventListener("click", goPrevSlide);
    }

    indicators.forEach((dot, idx) => {
      dot.addEventListener("click", () => {
        currentSlideIndex = Math.min(idx, getMaxIndex());
        updateCarousel();
      });
    });

    // [تعديل 2]: السحب المباشر بالماوس أو الإصبع على الكروت مع معاينة حية للحركة
    carouselTrack.addEventListener("pointerdown", (e) => {
      isDragging = true;
      dragStartX = e.clientX;
      dragDeltaX = 0;
      carouselTrack.style.transition = "none";
      carouselTrack.setPointerCapture?.(e.pointerId);
    });

    carouselTrack.addEventListener("pointermove", (e) => {
      if (!isDragging) return;
      dragDeltaX = e.clientX - dragStartX;
      updateCarousel(dragDeltaX);
    });

    const finishDrag = () => {
      if (!isDragging) return;
      isDragging = false;
      carouselTrack.style.transition = "";

      const swipeThreshold = 50;
      if (Math.abs(dragDeltaX) > swipeThreshold) {
        if (dragDeltaX > 0) {
          goNextSlide();
        } else {
          goPrevSlide();
        }
      } else {
        updateCarousel(0);
      }
      dragDeltaX = 0;
    };

    carouselTrack.addEventListener("pointerup", finishDrag);
    carouselTrack.addEventListener("pointercancel", finishDrag);

    window.addEventListener("resize", () => updateCarousel(0), { passive: true });
    updateCarousel(0);
  }

  // ============================================
  // 7. القوائم المنسدلة المخصصة (Custom Select) ونموذج التواصل
  // ============================================
  const customSelectWrappers = document.querySelectorAll(".custom-select-wrapper");

  const closeAllCustomSelects = (exceptWrapper = null) => {
    customSelectWrappers.forEach((wrapper) => {
      if (wrapper === exceptWrapper) return;
      const trigger = wrapper.querySelector(".custom-select");
      const optionsBox = wrapper.querySelector(".custom-options");
      const chevron = trigger?.querySelector(".fa-chevron-down");

      optionsBox?.classList.add("hidden");
      trigger?.setAttribute("aria-expanded", "false");
      chevron?.classList.remove("rotate-180");
    });
  };

  customSelectWrappers.forEach((wrapper) => {
    const trigger = wrapper.querySelector(".custom-select");
    const optionsBox = wrapper.querySelector(".custom-options");
    const options = wrapper.querySelectorAll(".custom-option");
    const selectedTextEl = wrapper.querySelector(".selected-text");
    const chevron = trigger?.querySelector(".fa-chevron-down");

    if (!trigger || !optionsBox) return;

    trigger.addEventListener("click", (e) => {
      e.stopPropagation();
      const isHidden = optionsBox.classList.contains("hidden");
      closeAllCustomSelects(wrapper);
      optionsBox.classList.toggle("hidden", !isHidden);
      trigger.setAttribute("aria-expanded", String(isHidden));
      chevron?.classList.toggle("rotate-180", isHidden);
    });

    options.forEach((option) => {
      option.addEventListener("click", (e) => {
        e.stopPropagation();
        const value = option.dataset.value || option.textContent.trim();
        if (selectedTextEl) {
          selectedTextEl.textContent = value;
          selectedTextEl.classList.remove("text-slate-500", "dark:text-slate-400");
          selectedTextEl.classList.add("text-slate-800", "dark:text-white", "font-medium");
        }
        wrapper.dataset.selectedValue = value;
        optionsBox.classList.add("hidden");
        trigger.setAttribute("aria-expanded", "false");
        chevron?.classList.remove("rotate-180");
      });
    });
  });

  document.addEventListener("click", () => closeAllCustomSelects());

  const contactForm = document.querySelector('#contact form[aria-label="نموذج التواصل"]');
  if (contactForm) {
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const formData = new FormData(contactForm);
      const projectType =
        document
          .querySelector('.custom-select-wrapper .custom-select[data-name="project-type"]')
          ?.closest(".custom-select-wrapper")?.dataset.selectedValue || "";
      const budget =
        document
          .querySelector('.custom-select-wrapper .custom-select[data-name="budget"]')
          ?.closest(".custom-select-wrapper")?.dataset.selectedValue || "";

      const payload = {
        fullName: formData.get("full-name"),
        email: formData.get("email"),
        phone: formData.get("phone"),
        projectType,
        budget,
        details: formData.get("project-details"),
      };

      console.log("بيانات الرسالة الجاهزة للإرسال:", payload);
      contactForm.reset();

      document.querySelectorAll(".custom-select-wrapper").forEach((wrapper) => {
        delete wrapper.dataset.selectedValue;
        const selectedTextEl = wrapper.querySelector(".selected-text");
        const isProject = wrapper.querySelector('[data-name="project-type"]');
        if (selectedTextEl) {
          selectedTextEl.textContent = isProject ? "اختر نوع المشروع" : "اختر الميزانية";
          selectedTextEl.classList.add("text-slate-500", "dark:text-slate-400");
          selectedTextEl.classList.remove("text-slate-800", "dark:text-white", "font-medium");
        }
      });
    });
  }
  // ============================================
  // 8. Mobile Menu (القائمة الجانبية)
  // ============================================
  const mobileMenuToggle = document.getElementById("mobile-menu-toggle");

  if (mobileMenuToggle) {
    // إنشاء الـ Overlay
    const overlay = document.createElement("div");
    overlay.id = "mobile-menu-overlay";
    document.body.appendChild(overlay);

    // إنشاء القائمة
    const menu = document.createElement("div");
    menu.id = "mobile-menu";
    menu.innerHTML = `
      <div class="flex items-center justify-between mb-8">
        <span class="text-xl font-bold text-primary">القائمة</span>
        <button id="close-mobile-menu" class="w-10 h-10 rounded-full flex items-center justify-center bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
          <i class="fa-solid fa-xmark text-lg"></i>
        </button>
      </div>
      <div class="mobile-nav-links">
        <a href="#hero-section">الرئيسية</a>
        <a href="#about">عني</a>
        <a href="#portfolio">الأعمال</a>
        <a href="#experience">الخبرة</a>
        <a href="#testimonials">التوصيات</a>
        <a href="#contact">تواصل</a>
      </div>
    `;
    document.body.appendChild(menu);

    const closeBtn = document.getElementById("close-mobile-menu");
    const icon = document.getElementById("mobile-menu-icon");

    const openMenu = () => {
      menu.classList.add("is-open");
      overlay.classList.add("is-open");
      mobileMenuToggle.setAttribute("aria-expanded", "true");
      if (icon) icon.className = "fa-solid fa-xmark text-xl";
      document.body.style.overflow = "hidden";
    };

    const closeMenu = () => {
      menu.classList.remove("is-open");
      overlay.classList.remove("is-open");
      mobileMenuToggle.setAttribute("aria-expanded", "false");
      if (icon) icon.className = "fa-solid fa-bars text-xl";
      document.body.style.overflow = "";
    };

    mobileMenuToggle.addEventListener("click", () => {
      const isOpen = menu.classList.contains("is-open");
      isOpen ? closeMenu() : openMenu();
    });

    closeBtn.addEventListener("click", closeMenu);
    overlay.addEventListener("click", closeMenu);

    // إغلاق القائمة عند الضغط على أي لينك
    menu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMenu);
    });
  }
});
