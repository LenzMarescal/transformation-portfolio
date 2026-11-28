(() => {
  const grid = document.querySelector("#project-grid");
  const dialog = document.querySelector("#project-dialog");
  const dialogContent = document.querySelector("#dialog-content");
  const closeDialogButton = document.querySelector(".dialog-close");
  const projects = window.projectCatalog;

  function openProjectDialog(project) {
    dialogContent.replaceChildren();

    const intro = document.createElement("section");
    intro.className = "dialog-intro";
    const title = document.createElement("h2");
    title.id = "dialog-title";
    title.textContent = project.title;
    intro.append(title);

    if (project.description) {
      const description = document.createElement("p");
      description.textContent = project.description;
      intro.append(description);
    }

    const metadata = [
      ["Catégorie", project.category],
      [project.date ? "Date" : "Année", project.date || project.year],
    ].filter(([, value]) => value);

    if (metadata.length) {
      const meta = document.createElement("div");
      meta.className = "dialog-meta";
      metadata.forEach(([label, value]) => {
        const item = document.createElement("div");
        const itemLabel = document.createElement("span");
        itemLabel.textContent = label;
        const itemValue = document.createElement("strong");
        itemValue.textContent = value;
        item.append(itemLabel, itemValue);
        meta.append(item);
      });
      intro.append(meta);
    }
    dialogContent.append(intro);

    if (project.image) {
      const gallery = document.createElement("div");
      gallery.className = "dialog-gallery";
      const image = document.createElement("img");
      image.src = project.image;
      image.alt = project.title;
      gallery.append(image);
      dialogContent.append(gallery);
    }

    dialog.showModal();
  }

  window.openProjectDialog = openProjectDialog;

  if (!Array.isArray(projects)) {
    console.error("Le catalogue projects-data.js est absent ou invalide.");
    grid.replaceChildren();
    const message = document.createElement("p");
    message.className = "project-grid-message";
    message.setAttribute("role", "alert");
    message.textContent = "Le catalogue des projets est absent ou invalide.";
    grid.append(message);
    return;
  }

  grid.replaceChildren();
  if (projects.length === 0) {
    const message = document.createElement("p");
    message.className = "project-grid-message";
    message.textContent = "Aucun projet n’est encore répertorié.";
    grid.append(message);
    return;
  }

  const sortedProjects = [...projects].sort((first, second) => {
    const firstDate = projectSortDate(first);
    const secondDate = projectSortDate(second);
    return secondDate - firstDate || first.title.localeCompare(second.title, "fr");
  });

  sortedProjects.forEach((project) => {
    const article = document.createElement("article");
    article.className = "project-card";

    const button = document.createElement("button");
    button.className = "project-card-link";
    button.type = "button";
    button.setAttribute("aria-label", `Afficher le projet ${project.title}`);
    button.addEventListener("click", () => openProjectDialog(project));

    if (project.image) {
      const image = document.createElement("img");
      image.className = "project-card-image";
      image.src = project.image;
      image.alt = project.title;
      image.loading = "lazy";
      button.append(image);
    }

    const copy = document.createElement("div");
    copy.className = "project-card-copy";
    const title = document.createElement("h2");
    title.textContent = project.title;
    copy.append(title);

    const details = [project.category, project.date || project.year].filter(Boolean).join(" · ");
    if (details) {
      const meta = document.createElement("p");
      meta.textContent = details;
      copy.append(meta);
    }

    button.append(copy);
    article.append(button);
    grid.append(article);
  });

  function projectSortDate(project) {
    const value = String(project.date || project.year || "");
    const dateString = /^\d{4}$/.test(value) ? `${value}-01-01` : value;
    const timestamp = Date.parse(dateString);
    return Number.isNaN(timestamp) ? 0 : timestamp;
  }

  closeDialogButton.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
})();
