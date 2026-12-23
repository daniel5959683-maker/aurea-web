/* ==========================================================================
   AUREA — Red de Salud Estética
   Interacciones: navegación, filtros, modal, slider, formulario y animaciones
   ========================================================================== */

(function () {
  "use strict";

  var reduceMotion = window.matchMedia
    ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
    : false;

  /* ---------- Cabecera: sombra al hacer scroll ---------- */
  var header = document.querySelector(".site-header");

  function onScroll() {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 8);
  }

  if (header) {
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ---------- Menú móvil ---------- */
  var navToggle = document.getElementById("navToggle");

  function closeNav() {
    if (!header || !navToggle) return;
    header.classList.remove("nav-open");
    navToggle.setAttribute("aria-expanded", "false");
    navToggle.setAttribute("aria-label", "Abrir menú");
    document.body.classList.remove("no-scroll");
  }

  if (header && navToggle) {
    navToggle.addEventListener("click", function () {
      var open = header.classList.toggle("nav-open");
      navToggle.setAttribute("aria-expanded", String(open));
      navToggle.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
      document.body.classList.toggle("no-scroll", open);
    });

    header.querySelectorAll(".nav a").forEach(function (link) {
      link.addEventListener("click", closeNav);
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeNav();
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 940) closeNav();
    });
  }

  /* ---------- Animaciones de aparición ---------- */
  var revealItems = document.querySelectorAll(".reveal");

  if (!reduceMotion && "IntersectionObserver" in window) {
    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    revealItems.forEach(function (item) {
      revealObserver.observe(item);
    });
  } else {
    revealItems.forEach(function (item) {
      item.classList.add("is-visible");
    });
  }

  /* ---------- Filtros de tratamientos ---------- */
  var filterButtons = Array.prototype.slice.call(
    document.querySelectorAll(".filter-btn")
  );
  var treatmentCards = Array.prototype.slice.call(
    document.querySelectorAll(".treatment-card[data-category]")
  );

  if (filterButtons.length && treatmentCards.length) {
    var counter = document.getElementById("treatmentCount");

    var setFilter = function (category, updateUrl) {
      filterButtons.forEach(function (button) {
        var active = button.dataset.filter === category;
        button.classList.toggle("is-active", active);
        button.setAttribute("aria-pressed", String(active));
      });

      var visible = 0;

      treatmentCards.forEach(function (card) {
        var show = category === "todos" || card.dataset.category === category;
        card.classList.toggle("is-hidden", !show);
        if (show) visible += 1;
      });

      if (counter) {
        counter.textContent =
          visible + (visible === 1 ? " tratamiento" : " tratamientos");
      }

      if (updateUrl) {
        var url = new URL(window.location.href);
        if (category === "todos") {
          url.searchParams.delete("filtro");
        } else {
          url.searchParams.set("filtro", category);
        }
        window.history.replaceState({}, "", url);
      }
    };

    filterButtons.forEach(function (button) {
      button.addEventListener("click", function () {
        setFilter(button.dataset.filter, true);
      });
    });

    var requested = new URLSearchParams(window.location.search).get("filtro");
    var validFilter =
      requested &&
      filterButtons.some(function (button) {
        return button.dataset.filter === requested;
      });

    setFilter(validFilter ? requested : "todos", false);
  }

  /* ---------- Modal de detalle del tratamiento ---------- */
  var modal = document.getElementById("treatmentModal");

  if (modal) {
    var modalDialog = modal.querySelector(".modal-dialog");
    var modalClose = modal.querySelector(".modal-close");
    var modalCat = document.getElementById("modalCat");
    var modalTitle = document.getElementById("modalTitle");
    var modalMeta = document.getElementById("modalMeta");
    var modalDesc = document.getElementById("modalDesc");
    var modalBenefits = document.getElementById("modalBenefits");
    var modalRecovery = document.getElementById("modalRecovery");
    var modalRecoveryBox = document.getElementById("modalRecoveryBox");
    var modalCta = document.getElementById("modalCta");
    var lastFocused = null;

    var openModal = function (card) {
      lastFocused = document.activeElement;

      modalCat.textContent = card.dataset.catLabel || "";
      modalTitle.textContent = card.dataset.name || "";
      modalMeta.textContent =
        (card.dataset.catLabel || "") +
        (card.dataset.duration ? " · " + card.dataset.duration : "");
      modalDesc.textContent = card.dataset.desc || "";

      modalBenefits.innerHTML = "";
      (card.dataset.benefits || "")
        .split("|")
        .filter(Boolean)
        .forEach(function (benefit) {
          var item = document.createElement("li");
          item.textContent = benefit;
          modalBenefits.appendChild(item);
        });

      if (card.dataset.recovery) {
        modalRecovery.textContent = card.dataset.recovery;
        modalRecoveryBox.hidden = false;
      } else {
        modalRecoveryBox.hidden = true;
      }

      /* El botón de la ficha lleva el área y el tratamiento al formulario de contacto */
      if (modalCta) {
        modalCta.href =
          "contacto.html?interes=" +
          encodeURIComponent(card.dataset.category || "") +
          (card.dataset.name
            ? "&tratamiento=" + encodeURIComponent(card.dataset.name)
            : "") +
          "#reservar";
      }

      modal.classList.add("is-open");
      modal.setAttribute("aria-hidden", "false");
      document.body.classList.add("no-scroll");
      modalClose.focus();
    };

    var closeModal = function () {
      modal.classList.remove("is-open");
      modal.setAttribute("aria-hidden", "true");
      document.body.classList.remove("no-scroll");

      if (lastFocused && typeof lastFocused.focus === "function") {
        lastFocused.focus();
      }
    };

    document
      .querySelectorAll(".treatment-card [data-open]")
      .forEach(function (button) {
        button.addEventListener("click", function () {
          var card = button.closest(".treatment-card");
          if (card) openModal(card);
        });
      });

    modalClose.addEventListener("click", closeModal);

    modal.querySelector(".modal-overlay").addEventListener("click", closeModal);

    document.addEventListener("keydown", function (event) {
      if (!modal.classList.contains("is-open")) return;

      if (event.key === "Escape") {
        closeModal();
        return;
      }

      if (event.key === "Tab") {
        var focusable = modalDialog.querySelectorAll(
          'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])'
        );

        if (!focusable.length) return;

        var first = focusable[0];
        var last = focusable[focusable.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    });
  }

  /* ---------- Slider de testimonios ---------- */
  var track = document.querySelector(".slider-track");

  if (track) {
    var slides = Array.prototype.slice.call(track.children);
    var dotsWrap = document.querySelector(".slider-dots");
    var prevButton = document.querySelector(".slider-prev");
    var nextButton = document.querySelector(".slider-next");
    var current = 0;
    var timer = null;

    var goTo = function (index) {
      current = (index + slides.length) % slides.length;
      track.style.transform = "translateX(-" + current * 100 + "%)";

      if (dotsWrap) {
        Array.prototype.forEach.call(dotsWrap.children, function (dot, i) {
          var active = i === current;
          dot.classList.toggle("is-active", active);
          dot.setAttribute("aria-current", active ? "true" : "false");
        });
      }
    };

    if (dotsWrap) {
      slides.forEach(function (_, i) {
        var dot = document.createElement("button");
        dot.type = "button";
        dot.className = "slider-dot";
        dot.setAttribute("aria-label", "Ir al testimonio " + (i + 1));
        dot.addEventListener("click", function () {
          goTo(i);
          restart();
        });
        dotsWrap.appendChild(dot);
      });
    }

    if (prevButton) {
      prevButton.addEventListener("click", function () {
        goTo(current - 1);
        restart();
      });
    }

    if (nextButton) {
      nextButton.addEventListener("click", function () {
        goTo(current + 1);
        restart();
      });
    }

    var stop = function () {
      if (timer) {
        window.clearInterval(timer);
        timer = null;
      }
    };

    var start = function () {
      if (reduceMotion || slides.length < 2) return;
      stop();
      timer = window.setInterval(function () {
        goTo(current + 1);
      }, 7000);
    };

    var restart = function () {
      stop();
      start();
    };

    var slider = document.querySelector(".slider");

    if (slider) {
      slider.addEventListener("mouseenter", stop);
      slider.addEventListener("mouseleave", start);
      slider.addEventListener("focusin", stop);
      slider.addEventListener("focusout", start);
    }

    goTo(0);
    start();
  }

  /* ---------- Formulario de contacto ---------- */
  var form = document.getElementById("contactForm");

  if (form) {
    var successBox = document.getElementById("formSuccess");
    var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    var setError = function (field, hasError) {
      var wrapper = field.closest(".field");
      if (wrapper) wrapper.classList.toggle("has-error", hasError);
    };

    var validateField = function (field) {
      var value = (field.value || "").trim();
      var valid = true;

      if (field.id === "nombre") {
        valid = value.length >= 2;
      } else if (field.id === "email") {
        valid = emailPattern.test(value);
      } else if (field.id === "telefono") {
        valid = value === "" || /^[+\d][\d\s().-]{6,}$/.test(value);
      } else if (field.id === "mensaje") {
        valid = value.length >= 10;
      } else if (field.id === "ubicacion") {
        valid = value.length >= 2;
      } else if (field.id === "interes") {
        valid = value !== "";
      } else if (field.id === "privacidad") {
        valid = field.checked;
      }

      setError(field, !valid);
      return valid;
    };

    var fields = Array.prototype.slice.call(
      form.querySelectorAll("input, select, textarea")
    );

    /* Precarga desde las fichas de tratamiento:
       contacto.html?interes=<categoria>&tratamiento=<nombre>#reservar */
    var urlParams = new URLSearchParams(window.location.search);
    var interesParam = urlParams.get("interes");
    var tratamientoParam = (urlParams.get("tratamiento") || "").trim();
    var interesField = document.getElementById("interes");
    var mensajeField = document.getElementById("mensaje");

    if (interesField && interesParam) {
      var interesValido = Array.prototype.some.call(
        interesField.options,
        function (option) {
          return option.value === interesParam;
        }
      );
      if (interesValido) interesField.value = interesParam;
    }

    if (mensajeField && tratamientoParam && !mensajeField.value.trim()) {
      mensajeField.value =
        "Me interesa el tratamiento «" +
        tratamientoParam.slice(0, 120) +
        "». Me gustaría que la central me oriente y me asigne un profesional.";
    }

    fields.forEach(function (field) {
      var eventName =
        field.type === "checkbox" || field.tagName === "SELECT"
          ? "change"
          : "input";

      field.addEventListener(eventName, function () {
        validateField(field);
        if (successBox) successBox.classList.remove("is-visible");
      });
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();

      var allValid = true;
      var firstInvalid = null;

      fields.forEach(function (field) {
        var valid = validateField(field);
        if (!valid) {
          allValid = false;
          if (!firstInvalid) firstInvalid = field;
        }
      });

      if (!allValid) {
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      /* Demo sin servidor: aquí se conectaría Formspree, Netlify Forms o una API
         para hacer llegar la solicitud (incluida la ubicación) a la central. */
      form.reset();
      fields.forEach(function (field) {
        setError(field, false);
      });

      if (successBox) {
        successBox.classList.add("is-visible");
        successBox.setAttribute("tabindex", "-1");
        successBox.focus();
      }
    });
  }

  /* ---------- Año dinámico del footer ---------- */
  document.querySelectorAll("[data-year]").forEach(function (element) {
    element.textContent = String(new Date().getFullYear());
  });
})();
