document.documentElement.classList.add("js");
setTimeout(() => {
  document.querySelectorAll(".reveal").forEach((el) => el.classList.add("visible"));
}, 2000);

function init(name, fn) {
  try {
    fn();
  } catch (e) {
    console.error("Помилка в блоці «" + name + "»:", e);
  }
}

init("рік", () => {
  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();
});

init("меню", () => {
  const burger = document.getElementById("burger");
  const nav = document.getElementById("nav");
  if (!burger || !nav) return;

  burger.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("open");
    burger.classList.toggle("open", isOpen);
    burger.setAttribute("aria-expanded", isOpen);
  });

  nav.querySelectorAll("a").forEach((link) =>
    link.addEventListener("click", () => {
      nav.classList.remove("open");
      burger.classList.remove("open");
      burger.setAttribute("aria-expanded", false);
    })
  );
});

init("поява блоків", () => {
  const items = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) {
    items.forEach((el) => el.classList.add("visible"));
    return;
  }
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );
  items.forEach((el) => observer.observe(el));
});

init("чекліст", () => {
  const checks = document.querySelectorAll(".check");
  if (!checks.length) return;

  const progressFill = document.getElementById("progressFill");
  const progressText = document.getElementById("progressText");
  const STORAGE_KEY = "globalstudy-checklist";

  function updateProgress() {
    const done = document.querySelectorAll(".check.done").length;
    if (progressFill) progressFill.style.width = (done / checks.length) * 100 + "%";
    if (progressText) {
      progressText.textContent =
        done === checks.length
          ? "Чудово! Усі кроки виконано 🎉"
          : `Виконано ${done} з ${checks.length}`;
    }
  }

  function saveChecks() {
    try {
      const state = [...checks].map((c) => c.classList.contains("done"));
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {}
  }

  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    checks.forEach((c, i) => {
      if (saved[i]) {
        c.classList.add("done");
        c.setAttribute("aria-pressed", "true");
      }
    });
  } catch (e) {}

  checks.forEach((check) =>
    check.addEventListener("click", () => {
      const isDone = check.classList.toggle("done");
      check.setAttribute("aria-pressed", isDone);
      updateProgress();
      saveChecks();
    })
  );
  updateProgress();
});

init("країни", () => {
  const tabs = document.querySelectorAll(".tab");
  const panels = document.querySelectorAll(".tab-panel");
  if (!tabs.length || !panels.length) return;

  tabs.forEach((tab) =>
    tab.addEventListener("click", () => {
      tabs.forEach((t) => t.classList.toggle("active", t === tab));
      panels.forEach((panel) =>
        panel.classList.toggle("active", panel.dataset.panel === tab.dataset.country)
      );
    })
  );
});

init("вікно запису", () => {
  const modal = document.getElementById("modal");
  const form = document.getElementById("form");
  const success = document.getElementById("success");
  if (!modal || !form) {
    console.warn("У index.html немає вікна запису (#modal / #form). Замініть index.html на актуальну версію.");
    return;
  }

  const nameInput = form.querySelector('[name="name"]');
  const phoneInput = form.querySelector('[name="phone"]');
  let lastFocused = null;

  function openModal() {
    lastFocused = document.activeElement;
    if (success) success.hidden = true;
    modal.hidden = false;
    document.body.classList.add("modal-open");
    setTimeout(() => nameInput && nameInput.focus(), 50);
  }

  function closeModal() {
    modal.hidden = true;
    document.body.classList.remove("modal-open");
    if (lastFocused && lastFocused.focus) lastFocused.focus();
  }

  document.querySelectorAll("[data-open-modal]").forEach((btn) =>
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      openModal();
    })
  );
  document.querySelectorAll("[data-close-modal]").forEach((el) =>
    el.addEventListener("click", closeModal)
  );
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !modal.hidden) closeModal();
  });

  function setError(input, message) {
    if (!input) return;
    input.classList.toggle("invalid", Boolean(message));
    const err = input.parentElement.querySelector(".error");
    if (err) err.textContent = message;
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    let valid = true;

    if (!nameInput || nameInput.value.trim().length < 2) {
      setError(nameInput, "Введіть своє ім'я");
      valid = false;
    } else {
      setError(nameInput, "");
    }

    const digits = phoneInput ? phoneInput.value.replace(/\D/g, "") : "";
    if (digits.length < 10 || digits.length > 13) {
      setError(phoneInput, "Введіть коректний номер телефону");
      valid = false;
    } else {
      setError(phoneInput, "");
    }

    if (!valid) return;

    if (success) success.hidden = false;
    form.reset();
    setTimeout(() => {
      if (!modal.hidden) closeModal();
    }, 2500);
  });
});