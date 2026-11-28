(() => {
  const carousel = document.querySelector(".carousel");
  let slides = Array.from(carousel.querySelectorAll(".slide"));
  const currentSlide = document.querySelector("#current-slide");
  const slideTotal = document.querySelector("#slide-total");
  const previousButton = document.querySelector(".previous");
  const nextButton = document.querySelector(".next");
  const dotsContainer = document.querySelector(".dots");
  const dialog = document.querySelector("#project-dialog");
  const projectList = document.querySelector("#project-list");
  const allProjectsLink = document.querySelector(".all-projects-link");
  const scrollProjectsButton = document.querySelector("#scroll-projects-button");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let activeIndex = 0;
  let timer;

  function updateScrollProjectsButton() {
    const showUpArrow = projectList.getBoundingClientRect().top <= window.innerHeight * 0.5;
    scrollProjectsButton.href = showUpArrow ? "#page-top" : "#project-list";
    scrollProjectsButton.classList.toggle("is-up", showUpArrow);
    allProjectsLink.classList.toggle("is-up", showUpArrow);
    scrollProjectsButton.setAttribute(
      "aria-label",
      showUpArrow ? "Remonter en haut de la page" : "Défiler vers la liste des projets",
    );
    scrollProjectsButton.querySelector("span").textContent = showUpArrow ? "↑" : "↓";
  }

  function openProject() {
    const slide = slides[activeIndex];
    const href = slide.dataset.href?.replace(/^\/+/, "");
    const project = Array.isArray(window.projectCatalog)
      ? window.projectCatalog.find((item) => item.href.replace(/^\/+/, "") === href)
      : null;

    if (project) {
      window.openProjectDialog(project);
      return;
    }

    const image = slide.querySelector(".img-entiere");
    const caption = slide.querySelector(".slide-caption");
    const descriptionPanel = slide.querySelector(".description-panel");
    window.openProjectDialog({
      title: caption?.querySelector("h2")?.textContent.trim() || "Projet",
      image: image?.getAttribute("src") || "",
      category: descriptionPanel?.querySelector(".project-type")?.textContent.trim() || "",
      description: descriptionPanel?.querySelector(".description")?.textContent.trim() || "",
      year: descriptionPanel?.querySelector(".year")?.textContent.trim() || "",
    });
  }

  function showSlide(index) {
    slides = Array.from(carousel.querySelectorAll(".slide"));
    const dots = Array.from(dotsContainer.querySelectorAll(".dot-button"));
    activeIndex = (index + slides.length) % slides.length;
    slides.forEach((slide, slideIndex) => {
      const isActive = slideIndex === activeIndex;
      slide.classList.toggle("is-active", isActive);
      slide.setAttribute("aria-hidden", String(!isActive));
      slide.setAttribute("aria-label", `${slideIndex + 1} sur ${slides.length}`);
      dots[slideIndex].setAttribute("aria-current", String(isActive));
    });
    currentSlide.textContent = String(activeIndex + 1).padStart(2, "0");
    slideTotal.textContent = String(slides.length).padStart(2, "0");
  }

  function startTimer() {
    window.clearInterval(timer);
    if (!reducedMotion.matches) {
      timer = window.setInterval(() => showSlide(activeIndex + 1), 5000);
    }
  }

  function appendFeaturedProject(project) {
    const slide = document.createElement("article");
    slide.className = "slide";
    slide.dataset.href = project.href;
    slide.setAttribute("aria-roledescription", "diapositive");

    const background = document.createElement("img");
    background.className = "bg-flou";
    background.src = project.image;
    background.alt = "";
    const image = document.createElement("img");
    image.className = "img-entiere";
    image.src = project.image;
    image.alt = project.title;
    slide.append(background, image);

    const caption = document.createElement("div");
    caption.className = "slide-caption";
    const category = document.createElement("p");
    category.textContent = project.category || "Projet";
    const title = document.createElement("h2");
    title.className = "titre-projets";
    title.textContent = project.title;
    const titleContainer = document.createElement("div");
    titleContainer.className = "titre-projets-container";
    titleContainer.append(title);
    caption.append(category);
    caption.append(titleContainer);
    slide.append(caption);

    const panel = document.createElement("div");
    panel.className = "description-panel";
    const projectType = document.createElement("p");
    projectType.className = "project-type";
    projectType.textContent = project.category || "Projet";
    const panelTitle = document.createElement("h3");
    panelTitle.textContent = project.title;
    const description = document.createElement("p");
    description.className = "description";
    description.textContent = project.description || "";
    panel.append(projectType, panelTitle, description);
    if (project.year) {
      const year = document.createElement("p");
      year.className = "year";
      year.textContent = project.year;
      panel.append(year);
    }
    slide.append(panel);
    carousel.insertBefore(slide, carousel.querySelector(".carousel-hint"));

    const item = document.createElement("li");
    const dot = document.createElement("button");
    dot.className = "dot-button";
    dot.type = "button";
    dot.setAttribute("aria-label", `Afficher le projet ${carousel.querySelectorAll(".slide").length}`);
    dot.setAttribute("aria-current", "false");
    item.append(dot);
    dotsContainer.append(item);
  }

  function loadFeaturedProjects() {
    const projects = window.projectCatalog;
    if (!Array.isArray(projects)) {
      console.error("Le catalogue projects-data.js est absent ou invalide.");
      return;
    }

    const alreadyInCarousel = (project) => {
      const projectPath = project.href.replace(/^\/+/, "");
      return slides.some((slide) => slide.dataset.href.replace(/^\/+/, "") === projectPath);
    };
    projects
      .filter((project) => project.carousel && project.image && !alreadyInCarousel(project))
      .forEach(appendFeaturedProject);
    showSlide(activeIndex);
    startTimer();
  }

  nextButton.addEventListener("click", () => {
    showSlide(activeIndex + 1);
    startTimer();
  });

  previousButton.addEventListener("click", () => {
    showSlide(activeIndex - 1);
    startTimer();
  });

  dotsContainer.addEventListener("click", (event) => {
    if (!(event.target instanceof Element)) return;
    const dot = event.target.closest(".dot-button");
    if (!dot) return;
    const index = Array.from(dotsContainer.querySelectorAll(".dot-button")).indexOf(dot);
    if (index >= 0) {
      showSlide(index);
      startTimer();
    }
  });

  carousel.addEventListener("click", openProject);
  carousel.addEventListener("keydown", (event) => {
    if (event.target === carousel && (event.key === "Enter" || event.key === " ")) {
      event.preventDefault();
      openProject();
    }
  });
  dialog.addEventListener("close", startTimer);

  carousel.addEventListener("pointermove", (event) => {
    const bounds = carousel.getBoundingClientRect();
    carousel.classList.toggle("show-description", event.clientX >= bounds.left + bounds.width * 0.68);
  });
  carousel.addEventListener("pointerleave", () => carousel.classList.remove("show-description"));

  document.addEventListener("keydown", (event) => {
    if (event.key === "ArrowRight") {
      showSlide(activeIndex + 1);
      startTimer();
    } else if (event.key === "ArrowLeft") {
      showSlide(activeIndex - 1);
      startTimer();
    }
  });

  reducedMotion.addEventListener?.("change", startTimer);
  window.addEventListener("scroll", updateScrollProjectsButton, { passive: true });
  window.addEventListener("resize", updateScrollProjectsButton);
  updateScrollProjectsButton();
  showSlide(0);
  startTimer();
  loadFeaturedProjects();
})();
