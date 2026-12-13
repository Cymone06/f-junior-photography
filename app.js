/* ============================================================
   F. Junior Photography — interactions & booking flow
   ============================================================ */

(() => {
  "use strict";

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(pointer: fine)").matches;

  /* ── Current year ───────────────────────────────────────── */
  const yearEl = $("#year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ── Nav + scroll progress ──────────────────────────────── */
  const nav = $("#nav");
  const menuBtn = $("#menuBtn");
  const progressBar = $("#scrollProgress");
  let scrollTicking = false;

  const onScroll = () => {
    nav?.classList.toggle("is-scrolled", window.scrollY > 24);
    if (progressBar) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      progressBar.style.transform = `scaleX(${ratio})`;
    }
    scrollTicking = false;
  };

  const requestScroll = () => {
    if (!scrollTicking) {
      scrollTicking = true;
      requestAnimationFrame(onScroll);
    }
  };

  onScroll();
  window.addEventListener("scroll", requestScroll, { passive: true });
  window.addEventListener("resize", requestScroll, { passive: true });

  if (menuBtn) {
    menuBtn.addEventListener("click", () => {
      const open = nav.classList.toggle("is-open");
      menuBtn.setAttribute("aria-expanded", String(open));
    });
  }

  $$("#navLinks a").forEach((link) => {
    link.addEventListener("click", () => {
      nav.classList.remove("is-open");
      menuBtn?.setAttribute("aria-expanded", "false");
    });
  });

  /* ── Reveal on scroll ───────────────────────────────────── */
  const reveals = $$(".reveal");

  if (!reduceMotion) {
    $$(".session-grid, .work-grid, .studio-gallery").forEach((group) => {
      Array.from(group.children).forEach((child, index) => {
        if (child.classList.contains("reveal")) {
          child.style.transitionDelay = `${Math.min(index * 85, 500)}ms`;
        }
      });
    });
  }

  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -6% 0px" }
    );
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("in"));
  }

  /* Fallback reveal in case observers are throttled by the browser. */
  const revealInView = () => {
    const viewport = window.innerHeight;
    reveals.forEach((element) => {
      if (element.classList.contains("in")) return;
      const rect = element.getBoundingClientRect();
      if (rect.top < viewport * 0.94 && rect.bottom > 0) {
        element.classList.add("in");
      }
    });
  };

  window.addEventListener("scroll", revealInView, { passive: true });
  window.addEventListener("resize", revealInView, { passive: true });
  revealInView();

  /* ── Animated stat counters ─────────────────────────────── */
  const counters = $$("[data-count]");

  const counterText = (value, element) => {
    const suffix = element.dataset.suffix || "";
    const number =
      element.dataset.format === "comma" ? value.toLocaleString("en-KE") : String(value);
    return number + suffix;
  };

  const animateCounter = (element) => {
    const target = Number(element.dataset.count);
    if (!Number.isFinite(target)) return;

    if (reduceMotion) {
      element.textContent = counterText(target, element);
      return;
    }

    const duration = 1500;
    const start = performance.now();

    const tick = (now) => {
      const ratio = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - ratio, 3);
      element.textContent = counterText(Math.round(target * eased), element);
      if (ratio < 1) requestAnimationFrame(tick);
    };

    requestAnimationFrame(tick);
  };

  if ("IntersectionObserver" in window && counters.length) {
    const counterObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            counterObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.6 }
    );
    counters.forEach((counter) => counterObserver.observe(counter));
  } else {
    counters.forEach(animateCounter);
  }

  /* ── Pointer parallax on image cards ────────────────────── */
  if (finePointer && !reduceMotion) {
    $$(".work, .studio-photo, .about-photo, .session-card").forEach((card) => {
      card.addEventListener(
        "pointermove",
        (event) => {
          const rect = card.getBoundingClientRect();
          const x = ((event.clientX - rect.left) / rect.width - 0.5) * 14;
          const y = ((event.clientY - rect.top) / rect.height - 0.5) * 14;
          card.style.setProperty("--mx", `${x.toFixed(1)}px`);
          card.style.setProperty("--my", `${y.toFixed(1)}px`);
        },
        { passive: true }
      );

      card.addEventListener("pointerleave", () => {
        card.style.setProperty("--mx", "0px");
        card.style.setProperty("--my", "0px");
      });
    });
  }

  /* ============================================================
     Booking data
     ============================================================ */

  const SESSIONS = {
    photo: {
      name: "Photography",
      label: "Photography session",
      price: 15000,
      hours: 2,
      meta: "2 hours · 25 images",
      desc: "Editorial portraits, brand campaigns & family sessions.",
    },
    video: {
      name: "Videography",
      label: "Videography session",
      price: 30000,
      hours: 3,
      meta: "3 hours · 4K film",
      desc: "Cinematic brand films, product stories & social cuts.",
    },
    studio: {
      name: "Studio hire",
      label: "Studio hire",
      price: 4000,
      hours: 2,
      hourly: true,
      meta: "Per hour · 2 hr minimum",
      desc: "The full space, lighting kit and studio manager.",
    },
  };

  const ADDONS = [
    { id: "makeup", name: "Hair & makeup room", note: "Private room + HMUA station", price: 5000 },
    { id: "extra", name: "Extra hour", note: "Extend any session on the day", price: 4000 },
    { id: "drone", name: "Drone coverage", note: "Licensed pilot · 4K aerials", price: 7500 },
    { id: "edit", name: "Same-day teaser edit", note: "60-second social cut, delivered tonight", price: 6000 },
  ];

  const TIMES = ["09:00", "11:00", "13:00", "15:00", "17:00", "19:00"];

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const state = {
    step: 1,
    session: null,
    month: new Date(today.getFullYear(), today.getMonth(), 1),
    date: null,
    time: null,
    hours: 2,
    addons: new Set(),
    customer: { name: "", email: "", phone: "", notes: "" },
  };

  /* Demo "already booked" dates — always a few days ahead. */
  const closedDates = new Set();
  [6, 11, 12, 18, 23, 29].forEach((offset) => {
    const d = new Date(today);
    d.setDate(d.getDate() + offset);
    if (d.getDay() !== 0) closedDates.add(iso(d));
  });

  /* ============================================================
     Helpers
     ============================================================ */

  function iso(date) {
    return [
      date.getFullYear(),
      String(date.getMonth() + 1).padStart(2, "0"),
      String(date.getDate()).padStart(2, "0"),
    ].join("-");
  }

  function parseKey(key) {
    const [y, m, d] = key.split("-").map(Number);
    return new Date(y, m - 1, d);
  }

  function money(value) {
    return `KSh ${value.toLocaleString("en-KE", { maximumFractionDigits: 0 })}`;
  }

  function timeLabel(time) {
    const [h, m] = time.split(":").map(Number);
    const suffix = h >= 12 ? "PM" : "AM";
    const hour = h % 12 === 0 ? 12 : h % 12;
    return `${hour}:${String(m).padStart(2, "0")} ${suffix}`;
  }

  function dateLabel(key, opts = { weekday: "short", month: "short", day: "numeric" }) {
    return parseKey(key).toLocaleDateString("en-US", opts);
  }

  function hash(str) {
    let h = 0;
    for (let i = 0; i < str.length; i += 1) {
      h = (h * 31 + str.charCodeAt(i)) >>> 0;
    }
    return h;
  }

  function slotOpen(key, time) {
    return hash(`${key}|${time}`) % 6 !== 0;
  }

  function basePrice() {
    if (!state.session) return 0;
    const session = SESSIONS[state.session];
    return session.hourly ? session.price * state.hours : session.price;
  }

  function addonTotal() {
    return ADDONS.reduce((sum, addon) => (state.addons.has(addon.id) ? sum + addon.price : sum), 0);
  }

  function total() {
    return basePrice() + addonTotal();
  }

  function deposit() {
    return Math.round(total() * 0.3);
  }

  function selectedSession() {
    return state.session ? SESSIONS[state.session] : null;
  }

  function sessionHours() {
    const session = selectedSession();
    if (!session) return 0;
    return session.hourly ? state.hours : session.hours;
  }

  /* ============================================================
     Elements
     ============================================================ */

  const el = {
    sessionChoices: $("#sessionChoices"),
    hoursBox: $("#hoursBox"),
    hoursOut: $("#hoursOut"),
    calLabel: $("#calLabel"),
    calDays: $("#calDays"),
    calPrev: $("#calPrev"),
    calNext: $("#calNext"),
    slotsHint: $("#slotsHint"),
    slotGrid: $("#slotGrid"),
    addons: $("#addons"),
    name: $("#name"),
    email: $("#email"),
    phone: $("#phone"),
    notes: $("#notes"),
    review: $("#review"),
    stepper: $("#stepper"),
    backBtn: $("#backBtn"),
    nextBtn: $("#nextBtn"),
    sumTitle: $("#sumTitle"),
    sumLines: $("#sumLines"),
    sumTotal: $("#sumTotal"),
    sumDeposit: $("#sumDeposit"),
    modal: $("#modal"),
    modalCode: $("#modalCode"),
    modalDetails: $("#modalDetails"),
    modalEmail: $("#modalEmail"),
    modalCopy: $("#modalCopy"),
    icsBtn: $("#icsBtn"),
    toast: $("#toast"),
  };

  let toastTimer = null;
  let lastFocused = null;

  function toast(message) {
    if (!el.toast) return;
    el.toast.textContent = message;
    el.toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => el.toast.classList.remove("is-visible"), 3200);
  }

  /* ============================================================
     Step 1 — session choices
     ============================================================ */

  function renderChoices() {
    if (!el.sessionChoices) return;

    el.sessionChoices.innerHTML = Object.entries(SESSIONS)
      .map(([id, session]) => {
        const active = state.session === id;
        const price = session.hourly ? `${money(session.price)}/hr` : money(session.price);
        return `
          <button type="button" class="choice${active ? " is-selected" : ""}" data-session="${id}" aria-pressed="${active}">
            <span class="choice-top">
              <span class="choice-name">${session.name}</span>
              <span class="choice-price">${price}</span>
            </span>
            <span class="choice-desc">${session.desc}</span>
            <span class="choice-meta">${session.meta}</span>
            <span class="choice-check" aria-hidden="true">✓</span>
          </button>`;
      })
      .join("");

    el.hoursBox.hidden = state.session !== "studio";
    el.hoursOut.textContent = String(state.hours);
  }

  function selectSession(id, options = {}) {
    if (!SESSIONS[id]) return;
    state.session = id;

    if (id !== "studio") {
      el.hoursBox.hidden = true;
    }

    renderChoices();
    renderSummary();
    updateNext();
    renderReview();

    if (options.scroll) {
      const target = $("#book");
      target?.scrollIntoView({ behavior: "smooth", block: "start" });
      toast(`${SESSIONS[id].name} selected — pick a date to continue.`);
    }
  }

  el.sessionChoices?.addEventListener("click", (event) => {
    const button = event.target.closest("[data-session]");
    if (button) selectSession(button.dataset.session);
  });

  $$(".choose-session").forEach((button) => {
    button.addEventListener("click", () => {
      selectSession(button.dataset.session, { scroll: true });
      gotoStep(1);
    });
  });

  $$("[data-hours]").forEach((button) => {
    button.addEventListener("click", () => {
      const delta = Number(button.dataset.hours);
      state.hours = Math.min(8, Math.max(2, state.hours + delta));
      el.hoursOut.textContent = String(state.hours);
      renderSummary();
      renderReview();
    });
  });

  /* ============================================================
     Step 2 — calendar & slots
     ============================================================ */

  function renderCalendar() {
    if (!el.calDays) return;

    const y = state.month.getFullYear();
    const m = state.month.getMonth();

    el.calLabel.textContent = state.month.toLocaleDateString("en-US", {
      month: "long",
      year: "numeric",
    });

    el.calPrev.disabled = y === today.getFullYear() && m === today.getMonth();
    el.calNext.disabled = state.month > new Date(today.getFullYear(), today.getMonth() + 10, 1);

    const firstDay = new Date(y, m, 1).getDay();
    const daysInMonth = new Date(y, m + 1, 0).getDate();

    const cells = [];
    for (let i = 0; i < firstDay; i += 1) cells.push(null);
    for (let d = 1; d <= daysInMonth; d += 1) {
      cells.push({ day: d, date: new Date(y, m, d) });
    }

    while (cells.length % 7 !== 0) cells.push(null);

    el.calDays.innerHTML = cells
      .map((cell) => {
        if (!cell) return "<span></span>";

        const key = iso(cell.date);
        const isPast = cell.date < today;
        const isClosed = cell.date.getDay() === 0 || closedDates.has(key);
        const isDisabled = isPast || isClosed;
        const isSelected = key === state.date;
        const isToday = key === iso(today);

        const classes = ["cal-day"];
        if (isDisabled) classes.push("is-booked");
        if (isSelected) classes.push("is-selected");
        if (isToday) classes.push("is-today");

        const label = cell.date.toLocaleDateString("en-US", {
          weekday: "long",
          month: "long",
          day: "numeric",
        });

        return `<button type="button" class="${classes.join(" ")}" data-date="${key}" ${
          isDisabled ? "disabled" : ""
        } aria-label="${label}" aria-pressed="${isSelected}" title="${
          isClosed ? "Studio closed" : isPast ? "Past date" : "Available"
        }">${cell.day}</button>`;
      })
      .join("");
  }

  function renderSlots() {
    if (!el.slotGrid) return;

    if (!state.date) {
      el.slotsHint.textContent = "Select a date first";
      el.slotGrid.innerHTML = '<p class="slot-empty">Choose a date above to see open times.</p>';
      return;
    }

    const open = TIMES.filter((time) => slotOpen(state.date, time));
    el.slotsHint.textContent = `${open.length} of ${TIMES.length} times open · ${dateLabel(state.date)}`;

    el.slotGrid.innerHTML = TIMES.map((time) => {
      const available = slotOpen(state.date, time);
      const selected = state.time === time;
      return `<button type="button" class="slot${selected ? " is-selected" : ""}" data-time="${time}" ${
        available ? "" : "disabled"
      } aria-pressed="${selected}">${timeLabel(time)}</button>`;
    }).join("");
  }

  el.calDays?.addEventListener("click", (event) => {
    const button = event.target.closest("[data-date]");
    if (!button || button.disabled) return;

    state.date = button.dataset.date;
    state.time = null;

    renderCalendar();
    renderSlots();
    renderSummary();
    updateNext();
    renderReview();
  });

  el.slotGrid?.addEventListener("click", (event) => {
    const button = event.target.closest("[data-time]");
    if (!button || button.disabled) return;

    state.time = button.dataset.time;
    renderSlots();
    renderSummary();
    updateNext();
    renderReview();
  });

  el.calPrev?.addEventListener("click", () => {
    state.month = new Date(state.month.getFullYear(), state.month.getMonth() - 1, 1);
    renderCalendar();
  });

  el.calNext?.addEventListener("click", () => {
    state.month = new Date(state.month.getFullYear(), state.month.getMonth() + 1, 1);
    renderCalendar();
  });

  /* ============================================================
     Step 3 — add-ons
     ============================================================ */

  function renderAddons() {
    if (!el.addons) return;

    el.addons.innerHTML = ADDONS.map((addon) => {
      const checked = state.addons.has(addon.id);
      return `
        <label class="addon${checked ? " is-checked" : ""}">
          <input type="checkbox" value="${addon.id}" ${checked ? "checked" : ""}>
          <span class="addon-box" aria-hidden="true"></span>
          <span class="addon-text">
            <b>${addon.name}</b>
            <small>${addon.note}</small>
          </span>
          <span class="addon-price">+${money(addon.price)}</span>
        </label>`;
    }).join("");

    $$("input", el.addons).forEach((input) => {
      input.addEventListener("change", () => {
        if (input.checked) state.addons.add(input.value);
        else state.addons.delete(input.value);

        input.closest(".addon")?.classList.toggle("is-checked", input.checked);
        renderSummary();
        renderReview();
      });
    });
  }

  /* ============================================================
     Summary & review
     ============================================================ */

  function renderSummary() {
    if (!el.sumLines) return;

    const session = selectedSession();
    const lines = [];

    if (session) {
      const quantity = session.hourly ? `${state.hours} hr${state.hours > 1 ? "s" : ""}` : session.meta;
      lines.push(
        `<div class="sum-line"><span>${session.label} · ${quantity}</span><span>${money(
          basePrice()
        )}</span></div>`
      );
    }

    if (state.date) {
      lines.push(
        `<div class="sum-line is-muted"><span>${dateLabel(state.date, {
          weekday: "short",
          month: "short",
          day: "numeric",
        })}${state.time ? ` · ${timeLabel(state.time)}` : ""}</span><span></span></div>`
      );
    }

    ADDONS.forEach((addon) => {
      if (state.addons.has(addon.id)) {
        lines.push(
          `<div class="sum-line is-muted"><span>${addon.name}</span><span>${money(
            addon.price
          )}</span></div>`
        );
      }
    });

    el.sumLines.innerHTML = session
      ? lines.join("")
      : `<p class="sum-empty">Choose a session to start building your booking.</p>`;

    el.sumTitle.textContent = session
      ? session.hourly
        ? `Studio hire · ${state.hours} hours`
        : session.label
      : "Nothing selected yet";
    el.sumTotal.textContent = money(total());
    el.sumDeposit.textContent = money(deposit());
  }

  function renderReview() {
    if (!el.review) return;

    const session = selectedSession();
    if (!session) {
      el.review.innerHTML =
        '<div class="review-group"><p class="review-empty">Nothing to review yet. Go back and choose a session.</p></div>';
      return;
    }

    const name = el.name.value.trim();
    const email = el.email.value.trim();
    const phone = el.phone.value.trim();
    const notes = el.notes.value.trim();

    const addonRows = ADDONS.filter((addon) => state.addons.has(addon.id));

    const when = state.date
      ? `${dateLabel(state.date, {
          weekday: "long",
          month: "long",
          day: "numeric",
        })}${state.time ? ` at ${timeLabel(state.time)}` : ""}`
      : "Not selected";

    const detailBits = [name || "Name not added", email || "Email not added", phone]
      .filter(Boolean)
      .join(" · ");

    el.review.innerHTML = `
      <div class="review-group">
        <h4>Session</h4>
        <div class="review-row"><span>${session.label}</span><span>${money(basePrice())}</span></div>
        <div class="review-row"><span>Duration</span><span>${
          session.hourly ? `${state.hours} hours` : `${session.hours} hours`
        }</span></div>
      </div>
      <div class="review-group">
        <h4>When</h4>
        <div class="review-row"><span>${when}</span><span>${state.time ? "Held for you" : ""}</span></div>
      </div>
      <div class="review-group">
        <h4>Extras</h4>
        ${
          addonRows.length
            ? addonRows
                .map(
                  (addon) =>
                    `<div class="review-row"><span>${addon.name}</span><span>${money(
                      addon.price
                    )}</span></div>`
                )
                .join("")
            : '<p class="review-empty">No extras — a clean, simple shoot.</p>'
        }
      </div>
      <div class="review-group">
        <h4>Your details</h4>
        <div class="review-row"><span>Contact</span><span>${detailBits || "Not added"}</span></div>
        ${notes ? `<div class="review-row"><span>Notes</span><span>${escapeHtml(notes)}</span></div>` : ""}
      </div>
      <div class="review-group">
        <h4>Payment</h4>
        <div class="review-row"><span>Total</span><span>${money(total())}</span></div>
        <div class="review-row"><span>Deposit (30%)</span><span>${money(deposit())}</span></div>
      </div>`;
  }

  function escapeHtml(str) {
    return str.replace(/[&<>"']/g, (char) => {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char];
    });
  }

  /* ============================================================
     Step navigation
     ============================================================ */

  function updateNext() {
    if (!el.nextBtn) return;

    let enabled = true;
    let label = "Continue";

    if (state.step === 1) {
      enabled = Boolean(state.session);
      label = state.session ? "Choose date & time" : "Choose a session";
    } else if (state.step === 2) {
      enabled = Boolean(state.date && state.time);
      label = "Add extras";
    } else if (state.step === 3) {
      label = "Review booking";
    } else if (state.step === 4) {
      enabled = Boolean(state.date && state.time);
      label = "Confirm booking";
    }

    el.nextBtn.disabled = !enabled;
    el.nextBtn.textContent = label;
    el.backBtn.disabled = state.step === 1;
  }

  function updateStepper() {
    $$("li", el.stepper).forEach((item) => {
      const step = Number(item.dataset.step);
      item.classList.toggle("is-active", step === state.step);
      item.classList.toggle("is-done", step < state.step);
      item.setAttribute("aria-current", step === state.step ? "step" : "false");
    });
  }

  function gotoStep(step) {
    const next = Math.min(4, Math.max(1, step));
    state.step = next;

    $$(".step-pane").forEach((pane) => {
      pane.classList.toggle("is-active", Number(pane.dataset.pane) === next);
    });

    updateStepper();
    updateNext();

    if (next === 4) renderReview();

    if (window.innerWidth < 900) {
      el.stepper?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  $$("li", el.stepper).forEach((item) => {
    item.addEventListener("click", () => {
      const step = Number(item.dataset.step);
      if (step < state.step) gotoStep(step);
    });
  });

  el.backBtn?.addEventListener("click", () => gotoStep(state.step - 1));

  el.nextBtn?.addEventListener("click", () => {
    if (state.step === 1) {
      if (!state.session) return;
      gotoStep(2);
      return;
    }

    if (state.step === 2) {
      if (!(state.date && state.time)) {
        toast("Pick a date and a time to continue.");
        return;
      }
      gotoStep(3);
      return;
    }

    if (state.step === 3) {
      if (!validateDetails()) return;
      gotoStep(4);
      return;
    }

    if (state.step === 4) {
      if (!validateDetails()) {
        gotoStep(3);
        return;
      }
      openModal();
    }
  });

  function validateDetails() {
    const name = el.name.value.trim();
    const email = el.email.value.trim();
    const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    setFieldError(el.name, !name);
    setFieldError(el.email, !validEmail);

    if (!name || !validEmail) {
      toast("Please add your name and a valid email address.");
      el.name.focus();
      return false;
    }

    state.customer = {
      name,
      email,
      phone: el.phone.value.trim(),
      notes: el.notes.value.trim(),
    };

    return true;
  }

  function setFieldError(input, hasError) {
    input.closest("label")?.classList.toggle("has-error", hasError);
  }

  [el.name, el.email].forEach((input) => {
    input?.addEventListener("input", () => {
      if (input.value.trim()) setFieldError(input, false);
    });
  });

  /* ============================================================
     Confirmation modal
     ============================================================ */

  function openModal() {
    if (!el.modal) return;
    if (!(state.date && state.time && state.session)) return;

    const code = `FJ-${new Date().getFullYear()}-${Math.random()
      .toString(36)
      .slice(2, 6)
      .toUpperCase()}`;

    el.modalCode.textContent = code;
    el.modalEmail.textContent = state.customer.email;
    el.modalCopy.textContent = `${SESSIONS[state.session].label} on ${dateLabel(state.date, {
      weekday: "long",
      month: "long",
      day: "numeric",
    })} at ${timeLabel(state.time)}. We've held the slot for 24 hours.`;
    el.modalDetails.innerHTML = `
      <div><dt>Session</dt><dd>${SESSIONS[state.session].label}</dd></div>
      <div><dt>Date</dt><dd>${dateLabel(state.date, {
        weekday: "long",
        month: "long",
        day: "numeric",
      })}</dd></div>
      <div><dt>Time</dt><dd>${timeLabel(state.time)}</dd></div>
      <div><dt>Total</dt><dd>${money(total())}</dd></div>
      <div><dt>Deposit due</dt><dd>${money(deposit())}</dd></div>`;

    lastFocused = document.activeElement;
    el.modal.hidden = false;
    document.body.style.overflow = "hidden";

    const closeButton = el.modal.querySelector("[data-close].btn") || el.modal.querySelector("[data-close]");
    closeButton?.focus({ preventScroll: true });
  }

  function closeModal() {
    if (!el.modal || el.modal.hidden) return;
    el.modal.hidden = true;
    document.body.style.overflow = "";
    lastFocused?.focus?.({ preventScroll: true });
    toast("Demo booking confirmed. Nothing was charged.");
  }

  el.modal?.addEventListener("click", (event) => {
    if (event.target.closest("[data-close]")) closeModal();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeModal();
  });

  /* Add to calendar (.ics) */
  el.icsBtn?.addEventListener("click", () => {
    if (!(state.date && state.time && state.session)) return;

    const session = SESSIONS[state.session];
    const [y, m, d] = state.date.split("-").map(Number);
    const [hh, mm] = state.time.split(":").map(Number);
    const start = new Date(y, m - 1, d, hh, mm, 0);
    const end = new Date(start.getTime() + sessionHours() * 60 * 60 * 1000);

    const stamp = (date) =>
      `${date.toISOString().replace(/[-:]/g, "").split(".")[0]}Z`;

    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//F. Junior Photography//Booking//EN",
      "CALSCALE:GREGORIAN",
      "BEGIN:VEVENT",
      `UID:${Date.now()}@fjuniorphotography.co.ke`,
      `DTSTAMP:${stamp(new Date())}`,
      `DTSTART:${stamp(start)}`,
      `DTEND:${stamp(end)}`,
      `SUMMARY:${session.label} — F. Junior Photography`,
      "LOCATION:Studio 4\\, 14 Ring Road\\, Kilimani\\, Nairobi",
      `DESCRIPTION:Booking with ${state.customer.name || "you"}. Total ${money(
        total()
      )}, 30% deposit due. Demo booking.`,
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");

    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "f-junior-photography-booking.ics";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);

    toast("Calendar file downloaded.");
  });

  /* ============================================================
     Init
     ============================================================ */

  renderChoices();
  renderAddons();
  renderCalendar();
  renderSlots();
  renderSummary();
  renderReview();
  updateStepper();
  updateNext();
})();
