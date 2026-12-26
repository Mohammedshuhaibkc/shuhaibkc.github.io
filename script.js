(() => {
  "use strict";

  const root = document.documentElement;
  const body = document.body;
  root.classList.add("js-enabled");

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isFinePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  const preloader = document.getElementById("preloader");
  const scrollProgress = document.getElementById("scroll-progress");
  const header = document.getElementById("site-header");
  const nav = document.getElementById("site-nav");
  const navToggle = document.getElementById("nav-toggle");
  const navLinks = Array.from(document.querySelectorAll(".site-nav a"));
  const filterContainer = document.getElementById("work-filter");
  const filterIndicator = document.getElementById("filter-indicator");
  const filterButtons = Array.from(document.querySelectorAll(".filter-btn"));
  const caseCards = Array.from(document.querySelectorAll(".case-spread"));
  const parallaxNums = Array.from(document.querySelectorAll(".parallax-num"));
  const timelineWrap = document.getElementById("timeline-wrap");
  const timelineRailFill = document.getElementById("timeline-rail-fill");
  const timelineItems = Array.from(document.querySelectorAll(".timeline-item"));
  const portraitStage = document.getElementById("portrait-stage");
  const copyEmailBtn = document.getElementById("copy-email-btn");
  const toastEl = document.getElementById("toast");
  const toastText = document.getElementById("toast-text");
  const yearEl = document.getElementById("current-year");

  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // -------------------------------------------------------------------------
  // 1. Opening Split Curtain Preloader -> Hero Choreography
  // -------------------------------------------------------------------------
  const startHero = () => {
    body.classList.add("is-ready");
  };

  if (prefersReducedMotion || !preloader) {
    if (preloader) preloader.classList.add("is-hidden");
    startHero();
  } else {
    let revealed = false;
    const finishPreloader = () => {
      if (revealed) return;
      revealed = true;
      preloader.classList.add("is-done");
      setTimeout(startHero, 180);
      setTimeout(() => preloader.classList.add("is-hidden"), 1050);
    };
    window.addEventListener("load", () => setTimeout(finishPreloader, 720), { once: true });
    // Safety fallback in case external fonts/resources stall
    setTimeout(finishPreloader, 1500);
  }

  // -------------------------------------------------------------------------
  // 2. Scroll Progress, Header State, Timeline Rail & Parallax Numerals
  // -------------------------------------------------------------------------
  let scrollTicking = false;

  const updateScrollEffects = () => {
    const scrollY = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? Math.min(1, Math.max(0, scrollY / docHeight)) : 0;

    if (scrollProgress) {
      scrollProgress.style.transform = `scaleX(${progress.toFixed(4)})`;
    }

    if (header) {
      header.classList.toggle("is-scrolled", scrollY > 40);
    }

    // Self-drawing timeline rail & lighting nodes sequentially
    if (timelineWrap && timelineRailFill) {
      const rect = timelineWrap.getBoundingClientRect();
      const viewportTrigger = window.innerHeight * 0.72;
      const fillRatio = prefersReducedMotion
        ? 1
        : Math.min(1, Math.max(0, (viewportTrigger - rect.top) / Math.max(rect.height, 1)));
      timelineRailFill.style.transform = `scaleY(${fillRatio.toFixed(3)})`;

      timelineItems.forEach((item, idx) => {
        const threshold = (idx + 0.15) / timelineItems.length;
        item.classList.toggle("is-lit", fillRatio >= threshold || prefersReducedMotion);
      });
    }

    // Subtle parallax drift on oversized Selected Work numerals
    if (!prefersReducedMotion && parallaxNums.length > 0) {
      const vh = window.innerHeight;
      parallaxNums.forEach((num) => {
        const card = num.closest(".case-spread");
        if (!card || card.classList.contains("is-hidden")) return;
        const rect = card.getBoundingClientRect();
        if (rect.bottom < 0 || rect.top > vh) return;
        const centerOffset = (rect.top + rect.height / 2 - vh / 2) / vh;
        const shiftY = Math.max(-24, Math.min(24, centerOffset * 38));
        num.style.transform = `translate3d(0, ${shiftY.toFixed(1)}px, 0)`;
      });
    }

    scrollTicking = false;
  };

  const onScroll = () => {
    if (!scrollTicking) {
      scrollTicking = true;
      requestAnimationFrame(updateScrollEffects);
    }
  };

  updateScrollEffects();
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });

  // -------------------------------------------------------------------------
  // 3. Mobile Navigation Toggle
  // -------------------------------------------------------------------------
  if (navToggle && nav) {
    navToggle.addEventListener("click", () => {
      const expanded = navToggle.getAttribute("aria-expanded") === "true";
      navToggle.setAttribute("aria-expanded", String(!expanded));
      nav.classList.toggle("is-open", !expanded);
    });

    navLinks.forEach((link) => {
      link.addEventListener("click", () => {
        navToggle.setAttribute("aria-expanded", "false");
        nav.classList.remove("is-open");
      });
    });

    document.addEventListener("click", (event) => {
      if (
        nav.classList.contains("is-open") &&
        !nav.contains(event.target) &&
        !navToggle.contains(event.target)
      ) {
        navToggle.setAttribute("aria-expanded", "false");
        nav.classList.remove("is-open");
      }
    });
  }

  // -------------------------------------------------------------------------
  // 4. Active Nav Highlight & Reveal-on-Scroll Observer
  // -------------------------------------------------------------------------
  const observedSections = navLinks
    .map((link) => {
      const targetId = link.getAttribute("href");
      return targetId && targetId.startsWith("#") ? document.querySelector(targetId) : null;
    })
    .filter(Boolean);

  if ("IntersectionObserver" in window && observedSections.length > 0) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = `#${entry.target.id}`;
          navLinks.forEach((link) => {
            link.classList.toggle("is-active", link.getAttribute("href") === id);
          });
        });
      },
      { rootMargin: "-35% 0px -55% 0px", threshold: 0 }
    );
    observedSections.forEach((sec) => sectionObserver.observe(sec));
  }

  const revealEls = Array.from(document.querySelectorAll(".reveal"));
  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -50px 0px", threshold: 0.08 }
    );
    revealEls.forEach((el) => revealObserver.observe(el));
  }

  // -------------------------------------------------------------------------
  // 5. Metric Count-Up Animation
  // -------------------------------------------------------------------------
  const metricValues = Array.from(document.querySelectorAll(".metric-value[data-target]"));
  if (!prefersReducedMotion && "IntersectionObserver" in window && metricValues.length > 0) {
    const animateMetric = (el) => {
      const target = Number(el.dataset.target);
      const suffix = el.dataset.suffix || "";
      if (!Number.isFinite(target)) return;
      const duration = 1100;
      const start = performance.now();

      const step = (now) => {
        const progress = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - progress, 4);
        el.textContent = `${Math.round(target * eased)}${suffix}`;
        if (progress < 1) {
          requestAnimationFrame(step);
        }
      };
      requestAnimationFrame(step);
    };

    const metricObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          animateMetric(entry.target);
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.4 }
    );
    metricValues.forEach((el) => metricObserver.observe(el));
  }

  // -------------------------------------------------------------------------
  // 6. Selected Work Sliding Filter Tabs & Card Choreography
  // -------------------------------------------------------------------------
  const positionFilterIndicator = (activeBtn) => {
    if (!filterIndicator || !filterContainer || !activeBtn) return;
    const containerRect = filterContainer.getBoundingClientRect();
    const btnRect = activeBtn.getBoundingClientRect();
    const offsetX = btnRect.left - containerRect.left;
    const offsetY = btnRect.top - containerRect.top;
    filterIndicator.style.width = `${btnRect.width}px`;
    filterIndicator.style.height = `${btnRect.height}px`;
    filterIndicator.style.transform = `translate3d(${offsetX}px, ${offsetY}px, 0)`;
  };

  const initialActive = filterButtons.find((b) => b.classList.contains("is-active")) || filterButtons[0];
  requestAnimationFrame(() => positionFilterIndicator(initialActive));
  window.addEventListener("resize", () => {
    const current = filterButtons.find((b) => b.classList.contains("is-active"));
    positionFilterIndicator(current);
  });

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.dataset.filter || "all";

      filterButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", String(active));
      });
      positionFilterIndicator(btn);

      let enterIndex = 0;
      caseCards.forEach((card) => {
        const show = filter === "all" || card.dataset.category === filter;
        card.classList.remove("is-entering");
        card.classList.toggle("is-hidden", !show);
        if (show) {
          card.classList.add("is-visible");
          // Reflow to replay entrance animation cleanly
          void card.offsetWidth;
          card.style.animationDelay = `${enterIndex * 75}ms`;
          card.classList.add("is-entering");
          enterIndex += 1;
        }
      });

      requestAnimationFrame(updateScrollEffects);
    });
  });

  // -------------------------------------------------------------------------
  // 7. Interactive 3D Tilt + Spotlight + Magnetic Controls (Desktop Pointer)
  // -------------------------------------------------------------------------
  if (isFinePointer && !prefersReducedMotion) {
    // Portrait gentle 3D tilt
    if (portraitStage) {
      const heroRight = portraitStage.closest(".hero-right");
      if (heroRight) {
        heroRight.addEventListener("mousemove", (e) => {
          const rect = heroRight.getBoundingClientRect();
          const rx = ((e.clientY - rect.top) / rect.height - 0.5) * -7;
          const ry = ((e.clientX - rect.left) / rect.width - 0.5) * 9;
          portraitStage.style.transform = `perspective(1000px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
        });
        heroRight.addEventListener("mouseleave", () => {
          portraitStage.style.transform = "perspective(1000px) rotateX(0deg) rotateY(0deg)";
        });
      }
    }

    // Selected Work card subtle tilt + warm gold cursor spotlight
    document.querySelectorAll(".tilt-card").forEach((card) => {
      card.addEventListener("mousemove", (e) => {
        const rect = card.getBoundingClientRect();
        const px = e.clientX - rect.left;
        const py = e.clientY - rect.top;
        card.style.setProperty("--mx", `${px.toFixed(0)}px`);
        card.style.setProperty("--my", `${py.toFixed(0)}px`);

        const rotateY = ((px / rect.width) - 0.5) * 3.2;
        const rotateX = ((py / rect.height) - 0.5) * -2.6;
        card.style.transform = `perspective(1200px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-4px)`;
      });
      card.addEventListener("mouseleave", () => {
        card.style.transform = "";
      });
    });

    // Magnetic hover pull for buttons & key links
    document.querySelectorAll(".magnetic").forEach((el) => {
      el.addEventListener("mousemove", (e) => {
        const rect = el.getBoundingClientRect();
        const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.16;
        const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.22;
        el.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
      });
      el.addEventListener("mouseleave", () => {
        el.style.transform = "";
      });
    });

    // Custom refined cursor ring & dot
    const cursorRing = document.getElementById("cursor-ring");
    const cursorDot = document.getElementById("cursor-dot");

    if (cursorRing && cursorDot) {
      let mx = -100;
      let my = -100;
      let rx = -100;
      let ry = -100;
      let active = false;

      window.addEventListener("mousemove", (e) => {
        mx = e.clientX;
        my = e.clientY;
        if (!active) {
          active = true;
          rx = mx;
          ry = my;
          body.classList.add("has-cursor");
        }
        cursorDot.style.transform = `translate3d(${mx}px, ${my}px, 0)`;
      });

      window.addEventListener("mouseleave", () => {
        active = false;
        body.classList.remove("has-cursor");
      });

      const hoverSelector = "a, button, .pill, .case-spread, .metric-item";
      document.addEventListener("mouseover", (e) => {
        if (e.target.closest(hoverSelector)) {
          body.classList.add("cursor-hover");
        }
      });
      document.addEventListener("mouseout", (e) => {
        if (e.target.closest(hoverSelector)) {
          body.classList.remove("cursor-hover");
        }
      });

      const tickCursor = () => {
        rx += (mx - rx) * 0.15;
        ry += (my - ry) * 0.15;
        cursorRing.style.transform = `translate3d(${rx.toFixed(1)}px, ${ry.toFixed(1)}px, 0)`;
        requestAnimationFrame(tickCursor);
      };
      requestAnimationFrame(tickCursor);
    }
  }

  // -------------------------------------------------------------------------
  // 8. Ambient Golden Dust Particles Canvas (Hero & Footer)
  // -------------------------------------------------------------------------
  const initAmbientCanvas = (canvasId, particleCount) => {
    const canvas = document.getElementById(canvasId);
    if (!canvas || prefersReducedMotion) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let inView = true;
    const mouse = { x: -9999, y: -9999 };
    const particles = [];

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const seed = () => {
      particles.length = 0;
      for (let i = 0; i < particleCount; i++) {
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          r: 0.9 + Math.random() * 1.9,
          vx: (Math.random() - 0.5) * 0.28,
          vy: (Math.random() - 0.5) * 0.24 - 0.08,
          alpha: 0.18 + Math.random() * 0.42,
        });
      }
    };

    resize();
    seed();
    window.addEventListener("resize", () => {
      resize();
      seed();
    });

    const parent = canvas.parentElement;
    if (parent && isFinePointer) {
      parent.addEventListener("mousemove", (e) => {
        const rect = canvas.getBoundingClientRect();
        mouse.x = e.clientX - rect.left;
        mouse.y = e.clientY - rect.top;
      });
      parent.addEventListener("mouseleave", () => {
        mouse.x = -9999;
        mouse.y = -9999;
      });
    }

    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver(
        (entries) => {
          inView = entries[0]?.isIntersecting ?? true;
        },
        { threshold: 0 }
      );
      io.observe(canvas);
    }

    const draw = () => {
      if (inView && !document.hidden) {
        ctx.clearRect(0, 0, width, height);

        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          p.x += p.vx;
          p.y += p.vy;

          // Subtle cursor drift
          const dxm = p.x - mouse.x;
          const dym = p.y - mouse.y;
          const distM = Math.hypot(dxm, dym);
          if (distM < 110 && distM > 0.1) {
            const force = (1 - distM / 110) * 0.6;
            p.x += (dxm / distM) * force;
            p.y += (dym / distM) * force;
          }

          if (p.x < -10) p.x = width + 10;
          if (p.x > width + 10) p.x = -10;
          if (p.y < -10) p.y = height + 10;
          if (p.y > height + 10) p.y = -10;

          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(215, 184, 114, ${p.alpha})`;
          ctx.fill();

          // Delicate constellation hairlines between close motes
          for (let j = i + 1; j < particles.length; j++) {
            const q = particles[j];
            const dist = Math.hypot(p.x - q.x, p.y - q.y);
            if (dist < 105) {
              const lineAlpha = (1 - dist / 105) * 0.12;
              ctx.beginPath();
              ctx.moveTo(p.x, p.y);
              ctx.lineTo(q.x, q.y);
              ctx.strokeStyle = `rgba(215, 184, 114, ${lineAlpha.toFixed(3)})`;
              ctx.lineWidth = 0.7;
              ctx.stroke();
            }
          }
        }
      }
      requestAnimationFrame(draw);
    };

    requestAnimationFrame(draw);
  };

  initAmbientCanvas("hero-canvas", 28);
  initAmbientCanvas("footer-canvas", 20);

  // -------------------------------------------------------------------------
  // 9. Toast Helper & Copy Email Button
  // -------------------------------------------------------------------------
  let toastTimer = null;
  const showToast = (message) => {
    if (!toastEl) return;
    if (toastText) toastText.textContent = message;
    toastEl.classList.add("is-visible");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove("is-visible");
    }, 2600);
  };

  if (copyEmailBtn) {
    copyEmailBtn.addEventListener("click", async () => {
      const email = copyEmailBtn.dataset.email || "";
      if (!email) return;
      try {
        await navigator.clipboard.writeText(email);
        showToast("Email copied to clipboard");
      } catch {
        const temp = document.createElement("textarea");
        temp.value = email;
        temp.setAttribute("readonly", "");
        temp.style.position = "absolute";
        temp.style.left = "-9999px";
        document.body.appendChild(temp);
        temp.select();
        document.execCommand("copy");
        document.body.removeChild(temp);
        showToast("Email copied to clipboard");
      }
    });
  }
})();
