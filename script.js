/**
 * Personal AI Digital Twin Portfolio - Main JavaScript
 * Handles:
 *  1. Dynamic loading & rendering of personal data from data/profile.json
 *  2. Dark / Light theme toggle (persisted in localStorage)
 *  3. Mobile navigation menu toggle
 *  4. Smooth scrolling & active section highlighting
 *  5. Scroll reveal & skill bar animations
 *  6. Contact form client-side validation
 *  7. AI Chatbot placeholder UI toggle (no backend yet)
 */

"use strict";

/* ==========================================================================
   1. DOM ELEMENT REFERENCES
   ========================================================================== */
const elements = {
  html: document.documentElement,
  navBrand: document.getElementById("nav-brand"),
  menuToggle: document.getElementById("menu-toggle"),
  navMenu: document.getElementById("nav-menu"),
  navLinks: document.querySelectorAll(".nav-link"),
  themeToggle: document.getElementById("theme-toggle"),

  // Hero section
  heroHeadline: document.getElementById("hero-headline"),
  heroName: document.getElementById("hero-name"),
  heroSummary: document.getElementById("hero-summary"),
  heroSocials: document.getElementById("hero-socials"),
  heroChatTrigger: document.getElementById("hero-chat-trigger"),

  // About section
  aboutBio: document.getElementById("about-bio"),
  aboutDetails: document.getElementById("about-details"),
  languagesList: document.getElementById("languages-list"),
  interestsList: document.getElementById("interests-list"),

  // Skills, Projects, Experience, Services
  skillsList: document.getElementById("skills-list"),
  projectsList: document.getElementById("projects-list"),
  experienceList: document.getElementById("experience-list"),
  educationList: document.getElementById("education-list"),
  certificatesList: document.getElementById("certificates-list"),
  servicesList: document.getElementById("services-list"),

  // Contact section & form
  contactInfoList: document.getElementById("contact-info-list"),
  contactForm: document.getElementById("contact-form"),
  contactName: document.getElementById("contact-name"),
  contactEmail: document.getElementById("contact-email"),
  contactSubject: document.getElementById("contact-subject"),
  contactMessage: document.getElementById("contact-message"),
  nameError: document.getElementById("name-error"),
  emailError: document.getElementById("email-error"),
  subjectError: document.getElementById("subject-error"),
  messageError: document.getElementById("message-error"),
  formStatus: document.getElementById("form-status"),

  // Footer
  footerText: document.getElementById("footer-text"),
  footerSocials: document.getElementById("footer-socials"),

  // AI Chatbot placeholder widget
  chatToggleBtn: document.getElementById("chat-toggle-btn"),
  chatWindow: document.getElementById("chat-window"),
  chatCloseBtn: document.getElementById("chat-close-btn"),
  chatForm: document.getElementById("chat-form")
};

/* ==========================================================================
   2. HELPER UTILITIES
   ========================================================================== */

/**
 * Safely creates a DOM element with optional class name and text content.
 * Using textContent prevents HTML injection when rendering JSON data.
 */
function createElement(tag, className = "", text = "") {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined && text !== null && text !== "") {
    el.textContent = String(text);
  }
  return el;
}

/**
 * Creates a reusable empty-state message box when a section has no JSON items.
 */
function createEmptyState(message) {
  return createElement("p", "empty-state", message);
}

/**
 * Formats social platform labels nicely (e.g., "linkedin" -> "LinkedIn").
 */
function formatSocialLabel(key) {
  const labels = {
    linkedin: "LinkedIn",
    github: "GitHub",
    twitter: "Twitter",
    website: "Website"
  };
  return labels[key.toLowerCase()] || key;
}

/**
 * Renders social links into a target <ul> container.
 */
function renderSocialLinks(container, socialLinks) {
  if (!container || !socialLinks || typeof socialLinks !== "object") return;
  container.innerHTML = "";

  Object.entries(socialLinks).forEach(([platform, url]) => {
    if (!url) return;
    const li = createElement("li");
    const link = createElement("a", "social-link", formatSocialLabel(platform));
    link.href = url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    li.appendChild(link);
    container.appendChild(li);
  });
}

/* ==========================================================================
   3. DATA LOADING & DYNAMIC RENDERING FROM profile.json
   ========================================================================== */

/**
 * Fetches profile.json and populates every section on the page.
 */
async function loadProfileData() {
  try {
    const response = await fetch("./data/profile.json");
    if (!response.ok) {
      throw new Error(`HTTP error ${response.status}`);
    }

    const data = await response.json();
    renderPortfolio(data);
    initScrollAnimations();
  } catch (error) {
    console.error("Failed to load data/profile.json:", error);
    if (elements.heroName) {
      elements.heroName.textContent = "Unable to load profile data";
    }
    if (elements.heroSummary) {
      elements.heroSummary.textContent =
        "Please serve this site through a local web server (for example: Live Server or python -m http.server) so data/profile.json can be loaded.";
    }
  }
}

/**
 * Coordinates rendering across all portfolio sections using loaded JSON data.
 */
function renderPortfolio(data) {
  const info = data.personal_info || {};

  // Document title, navbar brand & footer
  if (info.name) {
    document.title = `${info.name} | Personal AI Digital Twin`;
    if (elements.navBrand) elements.navBrand.textContent = info.name;
    if (elements.footerText) {
      const currentYear = new Date().getFullYear();
      elements.footerText.textContent = `© ${currentYear} ${info.name}. Built from profile.json.`;
    }
  }

  renderHero(info, data.profile, data.social_links);
  renderAbout(info, data.profile, data.languages, data.interests);
  renderSkills(data.skills);
  renderProjects(data.projects);
  renderExperience(data.experience);
  renderEducation(data.education);
  renderCertificates(data.certificates);
  renderServices(data.services);
  renderContactInfo(info, data.social_links);
  renderSocialLinks(elements.footerSocials, data.social_links);
}

function renderHero(info, profileSummary, socialLinks) {
  if (elements.heroHeadline) {
    elements.heroHeadline.textContent = info.headline || "";
  }
  if (elements.heroName) {
    elements.heroName.textContent = info.name || "";
  }
  if (elements.heroSummary) {
    elements.heroSummary.textContent = profileSummary || "";
  }
  renderSocialLinks(elements.heroSocials, socialLinks);
}

function renderAbout(info, profileSummary, languages, interests) {
  if (elements.aboutBio) {
    elements.aboutBio.textContent = profileSummary || "";
  }

  // Personal details list (only displays fields present in profile.json)
  if (elements.aboutDetails) {
    elements.aboutDetails.innerHTML = "";
    const detailEntries = [
      { label: "Location", value: info.location },
      { label: "Nationality", value: info.nationality },
      { label: "Date of Birth", value: info.date_of_birth }
    ];

    detailEntries.forEach(({ label, value }) => {
      if (!value) return;
      const wrapper = createElement("div", "detail-item");
      wrapper.appendChild(createElement("dt", "detail-term", label));
      wrapper.appendChild(createElement("dd", "detail-value", value));
      elements.aboutDetails.appendChild(wrapper);
    });
  }

  // Languages with proficiency bars
  if (elements.languagesList) {
    elements.languagesList.innerHTML = "";
    if (Array.isArray(languages) && languages.length > 0) {
      languages.forEach((lang) => {
        const percent = Number(lang.proficiency_percent) || 0;
        const li = createElement("li", "language-item");

        const header = createElement("div", "language-header");
        header.appendChild(createElement("span", "", lang.name));
        header.appendChild(createElement("span", "language-percent", `${percent}%`));

        const bar = createElement("div", "language-bar");
        const fill = createElement("div", "language-bar-fill");
        fill.style.width = `${percent}%`;
        bar.appendChild(fill);

        li.appendChild(header);
        li.appendChild(bar);
        elements.languagesList.appendChild(li);
      });
    } else {
      elements.languagesList.appendChild(createEmptyState("No languages listed."));
    }
  }

  // Interests tags
  if (elements.interestsList) {
    elements.interestsList.innerHTML = "";
    if (Array.isArray(interests) && interests.length > 0) {
      interests.forEach((interest) => {
        elements.interestsList.appendChild(createElement("li", "interest-tag", interest));
      });
    } else {
      elements.interestsList.appendChild(createEmptyState("No interests listed."));
    }
  }
}

function renderSkills(skills) {
  if (!elements.skillsList) return;
  elements.skillsList.innerHTML = "";

  if (!Array.isArray(skills) || skills.length === 0) {
    elements.skillsList.appendChild(createEmptyState("No skills listed in profile.json."));
    return;
  }

  skills.forEach((skill) => {
    const percent = Number(skill.proficiency_percent) || 0;
    const card = createElement("article", "skill-card reveal");

    const header = createElement("div", "skill-header");
    header.appendChild(createElement("h3", "skill-name", skill.name));
    header.appendChild(createElement("span", "skill-percent", `${percent}%`));

    const bar = createElement("div", "skill-bar");
    bar.setAttribute("role", "progressbar");
    bar.setAttribute("aria-label", `${skill.name} proficiency`);
    bar.setAttribute("aria-valuenow", String(percent));
    bar.setAttribute("aria-valuemin", "0");
    bar.setAttribute("aria-valuemax", "100");

    const fill = createElement("div", "skill-bar-fill");
    fill.dataset.percent = String(percent);
    bar.appendChild(fill);

    card.appendChild(header);
    card.appendChild(bar);
    elements.skillsList.appendChild(card);
  });
}

function renderProjects(projects) {
  if (!elements.projectsList) return;
  elements.projectsList.innerHTML = "";

  if (!Array.isArray(projects) || projects.length === 0) {
    elements.projectsList.appendChild(createEmptyState("No projects listed in profile.json."));
    return;
  }

  projects.forEach((project, index) => {
    // Supports either plain string titles (current profile.json) or future project objects
    const isString = typeof project === "string";
    const title = isString ? project : project.title || project.name || "Untitled Project";
    const description = !isString && project.description ? project.description : "";
    const url = !isString && project.url ? project.url : "";

    const card = createElement("article", "project-card reveal");
    const numberLabel = String(index + 1).padStart(2, "0");

    card.appendChild(createElement("span", "project-index", `Project ${numberLabel}`));
    card.appendChild(createElement("h3", "project-title", title));

    if (description) {
      card.appendChild(createElement("p", "project-description", description));
    }

    const actions = createElement("div", "project-actions");
    if (url) {
      const viewLink = createElement("a", "btn btn-secondary", "View Project");
      viewLink.href = url;
      viewLink.target = "_blank";
      viewLink.rel = "noopener noreferrer";
      actions.appendChild(viewLink);
    }

    const askBtn = createElement("button", "btn btn-outline", "Ask AI Twin");
    askBtn.type = "button";
    askBtn.addEventListener("click", () => openChatWindow());
    actions.appendChild(askBtn);

    card.appendChild(actions);
    elements.projectsList.appendChild(card);
  });
}

function renderExperience(experience) {
  if (!elements.experienceList) return;
  elements.experienceList.innerHTML = "";

  if (!Array.isArray(experience) || experience.length === 0) {
    elements.experienceList.appendChild(
      createEmptyState("No professional experience entries listed in profile.json yet.")
    );
    return;
  }

  experience.forEach((item) => {
    const entry = createElement("article", "timeline-item reveal");
    const dateRange = [item.start_date || item.start_year, item.end_date || item.end_year || "Present"]
      .filter(Boolean)
      .join(" - ");

    if (dateRange) entry.appendChild(createElement("span", "timeline-date", dateRange));
    if (item.role || item.title) entry.appendChild(createElement("h4", "timeline-title", item.role || item.title));
    if (item.company || item.organization) {
      entry.appendChild(createElement("p", "timeline-subtitle", item.company || item.organization));
    }
    if (Array.isArray(item.description) && item.description.length > 0) {
      const list = createElement("ul", "timeline-list");
      item.description.forEach((line) => list.appendChild(createElement("li", "", line)));
      entry.appendChild(list);
    }
    elements.experienceList.appendChild(entry);
  });
}

function renderEducation(education) {
  if (!elements.educationList) return;
  elements.educationList.innerHTML = "";

  if (!Array.isArray(education) || education.length === 0) {
    elements.educationList.appendChild(createEmptyState("No education entries listed."));
    return;
  }

  education.forEach((edu) => {
    const entry = createElement("article", "timeline-item reveal");
    const dateSpan = createElement(
      "span",
      "timeline-date",
      `${edu.start_year || ""} - ${edu.end_year || ""}`.trim()
    );
    entry.appendChild(dateSpan);

    if (edu.status) {
      entry.appendChild(createElement("span", "timeline-status", edu.status));
    }

    entry.appendChild(createElement("h4", "timeline-title", edu.degree));
    entry.appendChild(createElement("p", "timeline-subtitle", edu.institution));

    if (Array.isArray(edu.description) && edu.description.length > 0) {
      const descList = createElement("ul", "timeline-list");
      edu.description.forEach((point) => {
        descList.appendChild(createElement("li", "", point));
      });
      entry.appendChild(descList);
    }

    elements.educationList.appendChild(entry);
  });
}

function renderCertificates(certificates) {
  if (!elements.certificatesList) return;
  elements.certificatesList.innerHTML = "";

  if (!Array.isArray(certificates) || certificates.length === 0) {
    elements.certificatesList.appendChild(createEmptyState("No certificates listed."));
    return;
  }

  certificates.forEach((cert) => {
    const card = createElement("article", "certificate-card reveal");
    if (cert.date) {
      card.appendChild(createElement("span", "certificate-date", cert.date));
    }
    card.appendChild(createElement("h4", "certificate-title", cert.name));

    if (Array.isArray(cert.topics) && cert.topics.length > 0) {
      const topicsList = createElement("ul", "certificate-topics");
      cert.topics.forEach((topic) => {
        topicsList.appendChild(createElement("li", "", topic));
      });
      card.appendChild(topicsList);
    }

    elements.certificatesList.appendChild(card);
  });
}

function renderServices(services) {
  if (!elements.servicesList) return;
  elements.servicesList.innerHTML = "";

  if (!Array.isArray(services) || services.length === 0) {
    elements.servicesList.appendChild(
      createEmptyState("No services listed in profile.json yet.")
    );
    return;
  }

  services.forEach((service) => {
    const card = createElement("article", "service-card reveal");
    card.appendChild(createElement("h3", "service-title", service.title || service.name || ""));
    if (service.description) {
      card.appendChild(createElement("p", "service-description", service.description));
    }
    elements.servicesList.appendChild(card);
  });
}

function renderContactInfo(info, socialLinks) {
  if (!elements.contactInfoList) return;
  elements.contactInfoList.innerHTML = "";

  if (info.email) {
    const item = createElement("li", "contact-info-item");
    item.appendChild(createElement("span", "contact-label", "Email"));
    const valueWrap = createElement("div", "contact-value");
    const mailLink = createElement("a", "", info.email);
    mailLink.href = `mailto:${info.email}`;
    valueWrap.appendChild(mailLink);
    item.appendChild(valueWrap);
    elements.contactInfoList.appendChild(item);
  }

  if (info.phone) {
    const item = createElement("li", "contact-info-item");
    item.appendChild(createElement("span", "contact-label", "Phone"));
    const valueWrap = createElement("div", "contact-value");
    const phoneLink = createElement("a", "", String(info.phone));
    phoneLink.href = `tel:${info.phone}`;
    valueWrap.appendChild(phoneLink);
    item.appendChild(valueWrap);
    elements.contactInfoList.appendChild(item);
  }

  if (info.location) {
    const item = createElement("li", "contact-info-item");
    item.appendChild(createElement("span", "contact-label", "Location"));
    item.appendChild(createElement("span", "contact-value", info.location));
    elements.contactInfoList.appendChild(item);
  }

  if (socialLinks && typeof socialLinks === "object") {
    Object.entries(socialLinks).forEach(([platform, url]) => {
      if (!url) return;
      const item = createElement("li", "contact-info-item");
      item.appendChild(createElement("span", "contact-label", formatSocialLabel(platform)));
      const valueWrap = createElement("div", "contact-value");
      const link = createElement("a", "", url);
      link.href = url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      valueWrap.appendChild(link);
      item.appendChild(valueWrap);
      elements.contactInfoList.appendChild(item);
    });
  }
}

/* ==========================================================================
   4. DARK / LIGHT THEME TOGGLE
   ========================================================================== */

function getSavedTheme() {
  try {
    return localStorage.getItem("portfolio-theme");
  } catch {
    return null;
  }
}

function saveTheme(theme) {
  try {
    localStorage.setItem("portfolio-theme", theme);
  } catch {
    // Ignore storage errors in restricted browsing contexts
  }
}

function applyTheme(theme) {
  const activeTheme = theme === "light" ? "light" : "dark";
  elements.html.setAttribute("data-theme", activeTheme);

  if (elements.themeToggle) {
    const isDark = activeTheme === "dark";
    elements.themeToggle.textContent = isDark ? "Light Mode" : "Dark Mode";
    elements.themeToggle.setAttribute("aria-pressed", String(isDark));
  }
}

function initThemeToggle() {
  const savedTheme = getSavedTheme() || "dark";
  applyTheme(savedTheme);

  if (!elements.themeToggle) return;
  elements.themeToggle.addEventListener("click", () => {
    const currentTheme = elements.html.getAttribute("data-theme");
    const nextTheme = currentTheme === "dark" ? "light" : "dark";
    applyTheme(nextTheme);
    saveTheme(nextTheme);
  });
}

/* ==========================================================================
   5. MOBILE MENU TOGGLE & SMOOTH SCROLL
   ========================================================================== */

function closeMobileMenu() {
  if (!elements.navMenu || !elements.menuToggle) return;
  elements.navMenu.classList.remove("is-open");
  elements.menuToggle.setAttribute("aria-expanded", "false");
}

function initNavigation() {
  if (elements.menuToggle && elements.navMenu) {
    elements.menuToggle.addEventListener("click", () => {
      const isOpen = elements.navMenu.classList.toggle("is-open");
      elements.menuToggle.setAttribute("aria-expanded", String(isOpen));
    });
  }

  // Smooth scroll for all in-page anchor links
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", (event) => {
      const targetId = anchor.getAttribute("href");
      if (!targetId || targetId === "#") return;

      const targetSection = document.querySelector(targetId);
      if (!targetSection) return;

      event.preventDefault();
      targetSection.scrollIntoView({ behavior: "smooth", block: "start" });
      closeMobileMenu();
    });
  });

  // Close mobile menu when resizing to desktop width
  window.addEventListener("resize", () => {
    if (window.innerWidth >= 1024) {
      closeMobileMenu();
    }
  });

  // Highlight active navigation link based on scroll position
  const sections = document.querySelectorAll("main section[id]");
  if ("IntersectionObserver" in window && sections.length > 0) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.getAttribute("id");
          elements.navLinks.forEach((link) => {
            const isMatch = link.getAttribute("href") === `#${id}`;
            link.classList.toggle("active", isMatch);
          });
        });
      },
      { rootMargin: "-40% 0px -55% 0px" }
    );

    sections.forEach((section) => navObserver.observe(section));
  }
}

/* ==========================================================================
   6. SCROLL REVEAL & SKILL BAR ANIMATIONS
   ========================================================================== */

function initScrollAnimations() {
  const revealItems = document.querySelectorAll(".reveal");
  const skillBars = document.querySelectorAll(".skill-bar-fill");

  if (!("IntersectionObserver" in window)) {
    revealItems.forEach((el) => el.classList.add("is-visible"));
    skillBars.forEach((bar) => {
      bar.style.width = `${bar.dataset.percent || 0}%`;
    });
    return;
  }

  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");

        // Animate any skill progress bar inside the revealed card
        const fill = entry.target.querySelector(".skill-bar-fill");
        if (fill) {
          fill.style.width = `${fill.dataset.percent || 0}%`;
        }

        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.15 }
  );

  revealItems.forEach((item) => revealObserver.observe(item));
}

/* ==========================================================================
   7. CONTACT FORM VALIDATION
   ========================================================================== */

function setFieldError(inputEl, errorEl, message) {
  if (!inputEl || !errorEl) return;
  errorEl.textContent = message;
  if (message) {
    inputEl.classList.add("is-invalid");
    inputEl.setAttribute("aria-invalid", "true");
  } else {
    inputEl.classList.remove("is-invalid");
    inputEl.removeAttribute("aria-invalid");
  }
}

function validateContactForm() {
  let isValid = true;
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const nameValue = elements.contactName.value.trim();
  const emailValue = elements.contactEmail.value.trim();
  const subjectValue = elements.contactSubject.value.trim();
  const messageValue = elements.contactMessage.value.trim();

  if (nameValue.length < 2) {
    setFieldError(elements.contactName, elements.nameError, "Please enter at least 2 characters for your name.");
    isValid = false;
  } else {
    setFieldError(elements.contactName, elements.nameError, "");
  }

  if (!emailPattern.test(emailValue)) {
    setFieldError(elements.contactEmail, elements.emailError, "Please enter a valid email address.");
    isValid = false;
  } else {
    setFieldError(elements.contactEmail, elements.emailError, "");
  }

  if (subjectValue.length < 3) {
    setFieldError(elements.contactSubject, elements.subjectError, "Please enter a subject (at least 3 characters).");
    isValid = false;
  } else {
    setFieldError(elements.contactSubject, elements.subjectError, "");
  }

  if (messageValue.length < 10) {
    setFieldError(elements.contactMessage, elements.messageError, "Please write a message of at least 10 characters.");
    isValid = false;
  } else {
    setFieldError(elements.contactMessage, elements.messageError, "");
  }

  return isValid;
}

function initContactForm() {
  if (!elements.contactForm) return;

  // Clear individual field error as the user edits
  const fieldPairs = [
    [elements.contactName, elements.nameError],
    [elements.contactEmail, elements.emailError],
    [elements.contactSubject, elements.subjectError],
    [elements.contactMessage, elements.messageError]
  ];

  fieldPairs.forEach(([inputEl, errorEl]) => {
    if (!inputEl) return;
    inputEl.addEventListener("input", () => {
      if (inputEl.classList.contains("is-invalid")) {
        setFieldError(inputEl, errorEl, "");
      }
    });
  });

  elements.contactForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!elements.formStatus) return;

    elements.formStatus.className = "form-status";
    elements.formStatus.textContent = "";

    if (!validateContactForm()) {
      elements.formStatus.classList.add("form-status--error");
      elements.formStatus.textContent = "Please fix the highlighted fields above.";
      return;
    }

    const senderName = elements.contactName.value.trim();
    elements.formStatus.classList.add("form-status--success");
    elements.formStatus.textContent = `Thank you, ${senderName}! Your message passed validation (no backend server connected yet).`;
    elements.contactForm.reset();
  });
}

/* ==========================================================================
   8. AI CHATBOT PLACEHOLDER UI CONTROLLER (NO BACKEND YET)
   ========================================================================== */

function openChatWindow() {
  if (!elements.chatWindow || !elements.chatToggleBtn) return;
  elements.chatWindow.hidden = false;
  elements.chatToggleBtn.setAttribute("aria-expanded", "true");
}

function closeChatWindow() {
  if (!elements.chatWindow || !elements.chatToggleBtn) return;
  elements.chatWindow.hidden = true;
  elements.chatToggleBtn.setAttribute("aria-expanded", "false");
}

function initChatPlaceholder() {
  if (elements.chatToggleBtn && elements.chatWindow) {
    elements.chatToggleBtn.addEventListener("click", () => {
      if (elements.chatWindow.hidden) {
        openChatWindow();
      } else {
        closeChatWindow();
      }
    });
  }

  if (elements.heroChatTrigger) {
    elements.heroChatTrigger.addEventListener("click", openChatWindow);
  }

  if (elements.chatCloseBtn) {
    elements.chatCloseBtn.addEventListener("click", closeChatWindow);
  }

  if (elements.chatForm) {
    elements.chatForm.addEventListener("submit", (event) => {
      event.preventDefault();
    });
  }

  // Close mobile menu or chat window when pressing Escape
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    closeMobileMenu();
    closeChatWindow();
  });
}

/* ==========================================================================
   9. APPLICATION INITIALIZATION
   ========================================================================== */
document.addEventListener("DOMContentLoaded", () => {
  initThemeToggle();
  initNavigation();
  initContactForm();
  initChatPlaceholder();
  loadProfileData();
});
