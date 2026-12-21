document.addEventListener("DOMContentLoaded", () => {
    initNavigation();
    initHeaderScrollHide();
    initGallerySwitcher();
    initContactForm();
    initCopyrightYear();
});

function initNavigation() {
    const header = document.querySelector("header");
    const toggle = document.querySelector(".nav-toggle");
    const nav = document.getElementById("main-nav");

    if (!header || !toggle || !nav) return;

    let savedScrollY = 0;

    const setMenuState = (open) => {
        const isCurrentlyOpen = nav.classList.contains("is-open");
        if (open === isCurrentlyOpen) return;

        toggle.classList.toggle("is-active", open);
        nav.classList.toggle("is-open", open);
        header.classList.toggle("menu-open", open);
        toggle.setAttribute("aria-expanded", String(open));
        toggle.setAttribute("aria-pressed", String(open));
        toggle.setAttribute("aria-label", open ? "Menü schließen" : "Menü öffnen");

        if (open) {
            savedScrollY = window.scrollY;
            document.documentElement.classList.add("menu-locked");
            document.body.classList.add("menu-locked");
            document.body.style.position = "fixed";
            document.body.style.top = `-${savedScrollY}px`;
            document.body.style.left = "0";
            document.body.style.right = "0";
            document.body.style.width = "100%";
            nav.scrollTop = 0;
        } else {
            document.documentElement.classList.remove("menu-locked");
            document.body.classList.remove("menu-locked");
            document.body.style.position = "";
            document.body.style.top = "";
            document.body.style.left = "";
            document.body.style.right = "";
            document.body.style.width = "";
            const htmlEl = document.documentElement;
            const prevBehavior = htmlEl.style.scrollBehavior;
            htmlEl.style.scrollBehavior = "auto";
            window.scrollTo(0, savedScrollY);
            htmlEl.style.scrollBehavior = prevBehavior;
        }
    };

    toggle.addEventListener("click", () => {
        const isOpen = nav.classList.contains("is-open");
        setMenuState(!isOpen);
    });

    nav.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => {
            if (nav.classList.contains("is-open")) {
                setMenuState(false);
            }
        });
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && nav.classList.contains("is-open")) {
            setMenuState(false);
            toggle.focus();
        }
    });

    window.addEventListener("resize", () => {
        if (window.innerWidth > 900 && nav.classList.contains("is-open")) {
            setMenuState(false);
        }
    });
}

function initHeaderScrollHide() {
    const header = document.querySelector("header");
    const nav = document.getElementById("main-nav");
    if (!header) return;

    let lastY = window.scrollY;
    let ticking = false;

    const update = () => {
        const currentY = window.scrollY;
        const menuOpen = nav && nav.classList.contains("is-open");

        if (menuOpen || currentY <= 90) {
            header.classList.remove("is-hidden");
        } else if (currentY > lastY + 8) {
            header.classList.add("is-hidden");
        } else if (currentY < lastY - 8) {
            header.classList.remove("is-hidden");
        }

        lastY = currentY;
        ticking = false;
    };

    window.addEventListener(
        "scroll",
        () => {
            if (!ticking) {
                window.requestAnimationFrame(update);
                ticking = true;
            }
        },
        { passive: true }
    );
}

function initGallerySwitcher() {
    const mainImg = document.getElementById("gallery-main-img");
    const caption = document.getElementById("gallery-caption");
    const thumbs = Array.from(document.querySelectorAll(".gallery-thumb"));

    if (!mainImg || thumbs.length === 0) return;

    thumbs.forEach((thumb) => {
        thumb.addEventListener("click", () => {
            const src = thumb.dataset.src;
            const alt = thumb.dataset.alt || "";
            const text = thumb.dataset.caption || alt;

            if (src) {
                mainImg.src = src;
                mainImg.alt = alt;
            }

            if (caption) {
                caption.textContent = text;
            }

            thumbs.forEach((btn) => {
                const active = btn === thumb;
                btn.classList.toggle("is-active", active);
                btn.setAttribute("aria-pressed", String(active));
            });
        });
    });
}

function initContactForm() {
    const form = document.querySelector(".contact-form");
    if (!form) return;

    const statusEl = form.querySelector(".form-status");
    const submitBtn = form.querySelector('button[type="submit"]');
    const honey = form.querySelector(".hp-field input");

    const getFieldError = (field) => {
        const value = (field.value || "").trim();
        const name = field.name || field.id;

        if (field.type === "checkbox") {
            return field.checked ? "" : "Bitte bestätigen Sie die Datenschutzhinweise.";
        }
        if (field.required && !value) {
            return "Dieses Feld ist erforderlich.";
        }
        if (field.type === "email" && value) {
            const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
            if (!emailOk) return "Bitte geben Sie eine gültige E-Mail-Adresse ein.";
        }
        if (name === "message" && value && value.length < 10) {
            return "Bitte schreiben Sie mindestens 10 Zeichen.";
        }
        return "";
    };

    const setFieldState = (field, errorMsg) => {
        const row = field.closest(".form-row") || field.closest(".form-check");
        const existingError = row ? row.querySelector(".field-error") : null;

        if (errorMsg) {
            field.classList.remove("is-valid");
            field.classList.add("is-invalid");
            field.setAttribute("aria-invalid", "true");

            if (row) {
                const errorNode = existingError || document.createElement("p");
                errorNode.className = "field-error";
                errorNode.textContent = errorMsg;
                if (!existingError) row.appendChild(errorNode);
            }
        } else {
            field.classList.remove("is-invalid");
            field.removeAttribute("aria-invalid");
            if (field.type !== "checkbox" && (field.value || "").trim()) {
                field.classList.add("is-valid");
            } else {
                field.classList.remove("is-valid");
            }
            if (existingError) existingError.remove();
        }
    };

    const fields = Array.from(form.querySelectorAll("input, select, textarea")).filter(
        (el) => !el.closest(".hp-field") && el.type !== "submit"
    );

    const syncSubmitState = () => {
        if (!submitBtn) return;
        const allValid = fields.every((field) => getFieldError(field) === "");
        submitBtn.disabled = !allValid;
        submitBtn.setAttribute("aria-disabled", String(!allValid));
    };

    syncSubmitState();

    fields.forEach((field) => {
        const eventName = field.type === "checkbox" || field.tagName === "SELECT" ? "change" : "input";

        field.addEventListener("blur", () => {
            setFieldState(field, getFieldError(field));
            syncSubmitState();
        });

        field.addEventListener(eventName, () => {
            if (field.classList.contains("is-invalid")) {
                setFieldState(field, getFieldError(field));
            } else if (
                field.type !== "checkbox" &&
                (field.value || "").trim() &&
                getFieldError(field) === ""
            ) {
                field.classList.add("is-valid");
            }
            syncSubmitState();
        });
    });

    form.addEventListener("submit", (event) => {
        event.preventDefault();
        if (honey && honey.value.trim() !== "") return;

        let firstInvalid = null;
        fields.forEach((field) => {
            const err = getFieldError(field);
            setFieldState(field, err);
            if (err && !firstInvalid) firstInvalid = field;
        });

        syncSubmitState();

        if (firstInvalid) {
            firstInvalid.focus();
            if (statusEl) {
                statusEl.className = "form-status is-error";
                statusEl.textContent = "Bitte prüfen Sie die markierten Felder.";
            }
            return;
        }

        if (submitBtn) submitBtn.disabled = true;
        if (statusEl) {
            statusEl.className = "form-status is-success";
            statusEl.textContent =
                "Vielen Dank für Ihre Anfrage. Das Formular ist lokal geprüft – für den Echtbetrieb bitte noch einen Versand-Endpunkt hinterlegen.";
        }
        form.reset();
        fields.forEach((field) => field.classList.remove("is-valid", "is-invalid"));
        syncSubmitState();
    });
}

function initCopyrightYear() {
    const yearEl = document.getElementById("copyright-year");
    if (!yearEl) return;
    const currentYear = new Date().getFullYear();
    yearEl.textContent = String(Math.max(2027, currentYear));
}