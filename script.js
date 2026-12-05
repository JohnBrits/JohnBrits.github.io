(() => {
  const username = "JohnBrits";
  const grid = document.getElementById("project-grid");
  const count = document.getElementById("repo-count");
  const search = document.getElementById("project-search");
  const note = document.getElementById("github-note");
  let repositories = [];

  const escapeHTML = (value = "") => String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);

  function renderProjects(items) {
    if (!items.length) {
      grid.innerHTML = '<div class="empty-state">No repositories match your search. Try another keyword.</div>';
      return;
    }
    grid.innerHTML = items.map((repo, index) => {
      const language = repo.language ? `<span>${escapeHTML(repo.language)}</span>` : "";
      const topics = (repo.topics || []).slice(0, 2).map(topic => `<span>${escapeHTML(topic)}</span>`).join("");
      const description = repo.description || "No description has been added to this repository yet.";
      const type = repo.fork ? "FORKED REPOSITORY" : (repo.language || "GITHUB PROJECT").toUpperCase();
      return `
        <article class="project-card" style="animation-delay:${Math.min(index * 55, 440)}ms">
          <div class="project-top">
            <span class="project-type">${escapeHTML(type)}</span>
            <span class="project-number">↗ ${Number(repo.stargazers_count) || 0} stars</span>
          </div>
          <h3>${escapeHTML(repo.name)}</h3>
          <p>${escapeHTML(description)}</p>
          <div class="tags">${language}${topics}</div>
          <a href="${escapeHTML(repo.html_url)}" target="_blank" rel="noopener noreferrer">View repository <b>↗</b></a>
        </article>`;
    }).join("");
  }

  function filterProjects() {
    const term = search.value.trim().toLowerCase();
    const filtered = repositories.filter(repo =>
      [repo.name, repo.description, repo.language, ...(repo.topics || [])]
        .filter(Boolean).join(" ").toLowerCase().includes(term)
    );
    count.textContent = `${filtered.length} of ${repositories.length} repositories`;
    renderProjects(filtered);
  }

  async function loadRepositories() {
    try {
      const response = await fetch(`https://api.github.com/users/${username}/repos?per_page=100&sort=updated&type=owner`, {
        headers: { Accept: "application/vnd.github+json" }
      });
      if (!response.ok) throw new Error(`GitHub returned ${response.status}`);
      const data = await response.json();
      repositories = data
        .filter(repo => !repo.archived)
        .sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at));
      count.textContent = `${repositories.length} public repositories`;
      note.textContent = "Projects update automatically from the public GitHub profile.";
      filterProjects();
    } catch (error) {
      console.error("Could not load GitHub repositories:", error);
      count.textContent = "Repositories unavailable";
      note.textContent = "GitHub could not be reached right now. You can still browse all projects on GitHub.";
      grid.innerHTML = `<div class="empty-state">Couldn't load repositories just now. <a class="text-link" href="https://github.com/${username}?tab=repositories" target="_blank" rel="noopener noreferrer">Open GitHub instead ↗</a></div>`;
    }
  }

  search.addEventListener("input", filterProjects);
  loadRepositories();

  const menuButton = document.querySelector(".menu-toggle");
  const nav = document.getElementById("primary-nav");
  menuButton.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("open");
    menuButton.setAttribute("aria-expanded", String(isOpen));
    menuButton.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
  });
  nav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
    nav.classList.remove("open");
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.setAttribute("aria-label", "Open navigation");
  }));

  const revealItems = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealItems.forEach(item => observer.observe(item));
  } else {
    revealItems.forEach(item => item.classList.add("is-visible"));
  }
})();
