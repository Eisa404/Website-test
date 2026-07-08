/* 
  Easy edit area:
  Use /index.html?admin=1 or /index.html#admin to reveal the admin login.
  Change adminPassword before sharing a public test.
*/
const adminPassword = "zizo5555";

const siteLinks = {
    instagram: "https://www.instagram.com/location_marina_golf",
    facebook: "https://www.facebook.com/asilahmarinagolf",
    whatsapp: "https://wa.me/212770819005",
    googleMaps: "https://maps.app.goo.gl/dLWz7EgMj5Yqdyrr8"
};

const googleReviewsConfig = {
    reviewsLink: siteLinks.googleMaps,
    apiKey: "ADD_YOUR_GOOGLE_API_KEY_HERE",
    placeId: "ADD_YOUR_GOOGLE_PLACE_ID_HERE"
};

const storageKey = "asilahApartments";
const header = document.querySelector(".site-header");
const menuToggle = document.querySelector(".menu-toggle");
const siteMenu = document.querySelector(".site-menu");
const apartmentGrid = document.querySelector("#apartment-list");

function setExternalLink(selector, url) {
    const link = document.querySelector(selector);

    if (!link) {
        return;
    }

    link.href = url;
    link.target = "_blank";
    link.rel = "noopener";
}

setExternalLink("[aria-label='Instagram']", siteLinks.instagram);
setExternalLink("[aria-label='Facebook']", siteLinks.facebook);
setExternalLink("[aria-label='WhatsApp']", siteLinks.whatsapp);
setExternalLink("#location .button", siteLinks.googleMaps);
setExternalLink("#google-reviews-link", googleReviewsConfig.reviewsLink);

if (menuToggle && siteMenu) {
    menuToggle.addEventListener("click", () => {
        const isOpen = siteMenu.classList.toggle("open");
        menuToggle.setAttribute("aria-expanded", String(isOpen));
    });

    siteMenu.addEventListener("click", (event) => {
        if (event.target.tagName === "A") {
            siteMenu.classList.remove("open");
            menuToggle.setAttribute("aria-expanded", "false");
        }
    });
}

/* Correct anchor scrolling with the fixed glass menu */
document.querySelectorAll("a[href^='#']").forEach((link) => {
    link.addEventListener("click", (event) => {
        const targetId = link.getAttribute("href");

        if (targetId === "#") {
            return;
        }

        const target = document.querySelector(targetId);

        if (!target) {
            return;
        }

        event.preventDefault();

        const headerOffset = header ? header.offsetHeight + 28 : 0;
        const targetTop = target.getBoundingClientRect().top + window.scrollY - headerOffset;

        window.scrollTo({
            top: Math.max(targetTop, 0),
            behavior: "smooth"
        });
    });
});

/* Hide header while scrolling down, show it while scrolling up */
let lastScrollY = window.scrollY;
let ticking = false;
let scrollStopTimer;

function handleHeaderVisibility() {
    if (!header) {
        return;
    }

    const currentScrollY = window.scrollY;
    const isScrollingDown = currentScrollY > lastScrollY;

    if (currentScrollY > 120 && isScrollingDown) {
        header.classList.add("header-hidden");
        siteMenu?.classList.remove("open");
        menuToggle?.setAttribute("aria-expanded", "false");
    } else {
        header.classList.remove("header-hidden");
    }

    document.body.classList.add("scrolling-fast");
    clearTimeout(scrollStopTimer);
    scrollStopTimer = setTimeout(() => {
        document.body.classList.remove("scrolling-fast");
    }, 140);

    lastScrollY = currentScrollY;
    ticking = false;
}

window.addEventListener("scroll", () => {
    if (!ticking) {
        window.requestAnimationFrame(handleHeaderVisibility);
        ticking = true;
    }
}, { passive: true });

function createTextSlides(title) {
    return [`${title} picture 1`, `${title} picture 2`, `${title} picture 3`];
}

function getDefaultApartments() {
    if (!apartmentGrid) {
        return [];
    }

    return Array.from(apartmentGrid.querySelectorAll(".apartment-card")).map((card, index) => {
        const title = card.querySelector("h3").textContent.trim();
        const description = card.querySelector(".card-top + p").textContent.trim();
        const price = card.querySelector(".price-tag").textContent.trim();
        const available = card.dataset.available || "yes";

        return {
            id: card.dataset.apartmentId || `apt-${index + 1}`,
            title,
            description,
            price,
            available,
            slides: createTextSlides(title)
        };
    });
}

function loadApartments() {
    const savedApartments = localStorage.getItem(storageKey);

    if (savedApartments) {
        try {
            return JSON.parse(savedApartments);
        } catch (error) {
            localStorage.removeItem(storageKey);
        }
    }

    return getDefaultApartments();
}

function saveApartments(apartments) {
    localStorage.setItem(storageKey, JSON.stringify(apartments));
}

let apartments = loadApartments();

function createApartmentCard(apartment) {
    const card = document.createElement("article");
    card.className = "apartment-card";
    card.dataset.apartmentId = apartment.id;
    card.dataset.available = apartment.available;

    const cardTop = document.createElement("div");
    cardTop.className = "card-top";

    const title = document.createElement("h3");
    title.textContent = apartment.title;

    const status = document.createElement("span");
    status.className = apartment.available === "yes" ? "status available" : "status unavailable";
    status.textContent = apartment.available === "yes" ? "Available" : "Unavailable";

    cardTop.append(title, status);

    const description = document.createElement("p");
    description.textContent = apartment.description;

    const price = document.createElement("p");
    price.className = "price-tag";
    price.textContent = apartment.price;

    const slider = document.createElement("div");
    slider.className = "slider small-slider";
    slider.dataset.slider = "";

    const previousButton = document.createElement("button");
    previousButton.className = "slider-button previous";
    previousButton.type = "button";
    previousButton.dataset.previous = "";
    previousButton.setAttribute("aria-label", "Previous picture");
    previousButton.textContent = "‹";

    const sliderTrack = document.createElement("div");
    sliderTrack.className = "slider-track";

    apartment.slides.forEach((slideValue) => {
        const slide = document.createElement("div");
        slide.className = "slide";

        if (typeof slideValue === "string" && slideValue.startsWith("data:image/")) {
            const image = document.createElement("img");
            image.src = slideValue;
            image.alt = apartment.title;
            slide.appendChild(image);
        } else {
            slide.textContent = slideValue;
        }

        sliderTrack.appendChild(slide);
    });

    const nextButton = document.createElement("button");
    nextButton.className = "slider-button next";
    nextButton.type = "button";
    nextButton.dataset.next = "";
    nextButton.setAttribute("aria-label", "Next picture");
    nextButton.textContent = "›";

    slider.append(previousButton, sliderTrack, nextButton);
    card.append(cardTop, description, price, slider);

    return card;
}

function renderApartments() {
    if (!apartmentGrid) {
        return;
    }

    cleanupSliders(apartmentGrid);
    apartmentGrid.replaceChildren();
    apartments.forEach((apartment) => {
        apartmentGrid.appendChild(createApartmentCard(apartment));
    });
    initSliders(apartmentGrid);
    renderAdminList();
}

const adminToggle = document.querySelector(".admin-toggle");
const adminPanel = document.querySelector(".admin-panel");
const adminClose = document.querySelector(".admin-close");
const adminForm = document.querySelector(".admin-form");
const adminList = document.querySelector("#admin-list");
const adminId = document.querySelector("#admin-id");
const adminTitle = document.querySelector("#admin-title");
const adminDescription = document.querySelector("#admin-description");
const adminPrice = document.querySelector("#admin-price");
const adminStatus = document.querySelector("#admin-status");
const adminImages = document.querySelector("#admin-images");
const adminNew = document.querySelector("#admin-new");
const adminLogin = document.querySelector("#admin-login");
const adminPasswordInput = document.querySelector("#admin-password");
const adminLoginButton = document.querySelector("#admin-login-button");
const adminLoginClose = document.querySelector("#admin-login-close");
const loginError = document.querySelector("#login-error");

let selectedImages = [];

function revealAdminLoginIfRequested() {
    const params = new URLSearchParams(window.location.search);
    const wantsAdmin = params.get("admin") === "1" || window.location.hash === "#admin";

    if (wantsAdmin && adminLogin) {
        adminLogin.showModal();
    }
}

function unlockAdmin() {
    adminToggle.hidden = false;
    adminPanel.classList.add("open");
    adminToggle.setAttribute("aria-expanded", "true");
    adminLogin?.close();
}

function clearAdminForm() {
    adminId.value = "";
    adminForm.reset();
    adminStatus.value = "yes";
    selectedImages = [];
    renderImagePreview();
}

function fillAdminForm(apartment) {
    adminId.value = apartment.id;
    adminTitle.value = apartment.title;
    adminDescription.value = apartment.description;
    adminPrice.value = apartment.price;
    adminStatus.value = apartment.available;
    selectedImages = apartment.slides.filter((slide) => typeof slide === "string" && slide.startsWith("data:image/"));
    renderImagePreview();
}

function renderImagePreview() {
    let preview = document.querySelector(".image-preview-list");

    if (!preview && adminImages) {
        preview = document.createElement("div");
        preview.className = "image-preview-list";
        adminImages.insertAdjacentElement("afterend", preview);
    }

    if (!preview) {
        return;
    }

    preview.replaceChildren();
    selectedImages.forEach((src) => {
        const image = document.createElement("img");
        image.src = src;
        image.alt = "Selected apartment";
        preview.appendChild(image);
    });
}

function renderAdminList() {
    if (!adminList) {
        return;
    }

    adminList.replaceChildren();

    apartments.forEach((apartment) => {
        const item = document.createElement("div");
        item.className = "admin-item";

        const title = document.createElement("strong");
        title.textContent = apartment.title;

        const status = document.createElement("span");
        status.textContent = apartment.available === "yes" ? "Available" : "Unavailable";

        const actions = document.createElement("div");
        actions.className = "admin-item-actions";

        const editButton = document.createElement("button");
        editButton.type = "button";
        editButton.textContent = "Edit";
        editButton.addEventListener("click", () => fillAdminForm(apartment));

        const statusButton = document.createElement("button");
        statusButton.type = "button";
        statusButton.textContent = "Toggle Status";
        statusButton.addEventListener("click", () => {
            apartment.available = apartment.available === "yes" ? "no" : "yes";
            saveApartments(apartments);
            renderApartments();
        });

        const removeButton = document.createElement("button");
        removeButton.type = "button";
        removeButton.textContent = "Remove";
        removeButton.addEventListener("click", () => {
            apartments = apartments.filter((currentApartment) => currentApartment.id !== apartment.id);
            saveApartments(apartments);
            clearAdminForm();
            renderApartments();
        });

        actions.append(editButton, statusButton, removeButton);
        item.append(title, status, actions);
        adminList.appendChild(item);
    });
}

adminLoginButton?.addEventListener("click", () => {
    if (adminPasswordInput.value === adminPassword) {
        loginError.textContent = "";
        unlockAdmin();
        return;
    }

    loginError.textContent = "Wrong password.";
});

adminLoginClose?.addEventListener("click", () => {
    adminLogin?.close();
});

adminToggle?.addEventListener("click", () => {
    const isOpen = adminPanel.classList.toggle("open");
    adminToggle.setAttribute("aria-expanded", String(isOpen));
});

adminClose?.addEventListener("click", () => {
    adminPanel.classList.remove("open");
    adminToggle.setAttribute("aria-expanded", "false");
});

adminNew?.addEventListener("click", clearAdminForm);

adminImages?.addEventListener("change", () => {
    const files = Array.from(adminImages.files);
    selectedImages = [];

    files.forEach((file) => {
        const reader = new FileReader();
        reader.addEventListener("load", () => {
            selectedImages.push(reader.result);
            renderImagePreview();
        });
        reader.readAsDataURL(file);
    });
});

adminForm?.addEventListener("submit", (event) => {
    event.preventDefault();

    const existingId = adminId.value;
    const title = adminTitle.value.trim();
    const existingApartment = apartments.find((apartment) => apartment.id === existingId);
    const slides = selectedImages.length
        ? selectedImages
        : existingApartment?.slides || createTextSlides(title);

    const apartmentData = {
        id: existingId || `apt-${Date.now()}`,
        title,
        description: adminDescription.value.trim() || "Add apartment description here.",
        price: adminPrice.value.trim() || "Add price here.",
        available: adminStatus.value,
        slides
    };

    if (existingId) {
        apartments = apartments.map((apartment) => apartment.id === existingId ? apartmentData : apartment);
    } else {
        apartments.push(apartmentData);
    }

    saveApartments(apartments);
    clearAdminForm();
    renderApartments();
});

/* Infinite sliders */
function cleanupSliders(scope = document) {
    scope.querySelectorAll("[data-slider]").forEach((slider) => {
        if (slider.dataset.sliderTimer) {
            clearInterval(Number(slider.dataset.sliderTimer));
        }
    });
}

function initSliders(scope = document) {
    scope.querySelectorAll("[data-slider]").forEach((slider) => {
        if (slider.dataset.sliderReady === "yes") {
            return;
        }

        const track = slider.querySelector(".slider-track");
        const slides = Array.from(track.children);
        const previousButton = slider.querySelector("[data-previous]");
        const nextButton = slider.querySelector("[data-next]");
        let currentIndex = 0;

        function showSlide(index) {
            currentIndex = (index + slides.length) % slides.length;
            track.style.transform = `translate3d(-${currentIndex * 100}%, 0, 0)`;
        }

        previousButton.addEventListener("click", () => showSlide(currentIndex - 1));
        nextButton.addEventListener("click", () => showSlide(currentIndex + 1));

        const sliderTimer = setInterval(() => showSlide(currentIndex + 1), 5000);
        slider.dataset.sliderTimer = String(sliderTimer);
        slider.dataset.sliderReady = "yes";
    });
}

initSliders();
renderApartments();
revealAdminLoginIfRequested();

/* Smooth reveal */
const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
        if (entry.isIntersecting) {
            entry.target.classList.add("visible");
        }
    });
}, {
    threshold: 0.12,
    rootMargin: "0px 0px -40px 0px"
});

document.querySelectorAll(".reveal").forEach((element) => {
    revealObserver.observe(element);
});
