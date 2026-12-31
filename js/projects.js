var BLOCKED_REPO = "voice-of-a-mengele-twin";

function isListedRepo(repo) {
  var name = String((repo && repo.name) || "").toLowerCase();
  var url = String((repo && repo.html_url) || "").toLowerCase();
  var description = String((repo && repo.description) || "").toLowerCase();
  if (!name) return false;
  if (name === BLOCKED_REPO) return false;
  if (url.indexOf("/" + BLOCKED_REPO) !== -1) return false;
  if (description.indexOf(BLOCKED_REPO) !== -1) return false;
  return true;
}

function escapeHtml(value) {
  return String(value == null ? "" : value).replace(/[&<>"']/g, function (ch) {
    return {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    }[ch];
  });
}

var allRepos = [];
var languageColors = {
  JavaScript: "#f1e05a",
  HTML: "#e34c26",
  CSS: "#563d7c",
  Python: "#3572A5",
  Java: "#b07219",
  TypeScript: "#2b7489",
  "C++": "#f34b7d",
  C: "#555555",
  Shell: "#89e051",
  Ruby: "#701516"
};

function displayRepos(repos) {
  var grid = document.getElementById("projectsGrid");
  var count = document.getElementById("repoCount");
  if (!grid) return;

  if (count) {
    var lang = window.DevForgeI18n ? window.DevForgeI18n.lang() : "en";
    if (repos.length === 1) {
      count.textContent = window.DevForgeI18n ? window.DevForgeI18n.t("Showing 1 public repository") : "Showing 1 public repository";
    } else if (lang === "es") {
      count.textContent = "Mostrando " + repos.length + " repositorios públicos";
    } else if (lang === "ht") {
      count.textContent = "N ap montre " + repos.length + " depo piblik";
    } else if (lang === "pt") {
      count.textContent = "Mostrando " + repos.length + " repositórios públicos";
    } else {
      count.textContent = "Showing " + repos.length + " public repositories";
    }
  }

  if (!repos.length) {
    grid.innerHTML = '<p class="loading">No public repositories to show right now.</p>';
    return;
  }

  grid.innerHTML = repos.map(function (repo) {
    var description = escapeHtml(repo.description || "No description available");
    var language = escapeHtml(repo.language || "Unknown");
    var languageColor = languageColors[repo.language] || "#cccccc";
    var stars = repo.stargazers_count || 0;
    var forks = repo.forks_count || 0;
    var safeUrl = /^https:\/\/github\.com\//.test(repo.html_url || "") ? repo.html_url : "https://github.com/equicktruth-ctrl";
    var topics = Array.isArray(repo.topics) ? repo.topics.slice(0, 3) : [];
    var topicTags = topics.map(function (topic) {
      return '<span class="tag">' + escapeHtml(topic) + "</span>";
    }).join("");

    return (
      '<article class="project-card">' +
        '<h3 class="project-name"><a href="' + escapeHtml(safeUrl) + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(repo.name) + "</a></h3>" +
        '<p class="project-description">' + description + "</p>" +
        (topicTags ? '<div class="project-tags">' + topicTags + "</div>" : "") +
        '<div class="project-meta">' +
          '<span><span class="language-dot" style="background:' + languageColor + ';"></span>' + language + "</span>" +
          "<span>★ " + stars + "</span>" +
          "<span>⑂ " + forks + "</span>" +
        "</div>" +
        '<a class="github-btn" href="' + escapeHtml(safeUrl) + '" target="_blank" rel="noopener noreferrer">View on GitHub</a>' +
      "</article>"
    );
  }).join("");
}

function sortProjects() {
  var dropdown = document.getElementById("sortDropdown");
  var value = dropdown ? dropdown.value : "updated";
  var sorted = allRepos.slice();

  if (value === "stars") {
    sorted.sort(function (a, b) { return (b.stargazers_count || 0) - (a.stargazers_count || 0); });
  } else if (value === "name") {
    sorted.sort(function (a, b) { return String(a.name).localeCompare(String(b.name)); });
  } else {
    sorted.sort(function (a, b) { return new Date(b.updated_at) - new Date(a.updated_at); });
  }

  displayRepos(sorted);
  if (window.DevForgeI18n) window.DevForgeI18n.apply(document.getElementById("github-repos"));
}

function fetchGitHubRepos() {
  var grid = document.getElementById("projectsGrid");
  fetch("https://api.github.com/users/equicktruth-ctrl/repos?sort=updated&per_page=100")
    .then(function (response) {
      if (!response.ok) throw new Error("Failed to fetch repositories");
      return response.json();
    })
    .then(function (repos) {
      allRepos = (Array.isArray(repos) ? repos : []).filter(isListedRepo);
      sortProjects();
      if (window.DevForgeI18n) window.DevForgeI18n.apply(document.getElementById("github-repos"));
    })
    .catch(function () {
      if (!grid) return;
      var count = document.getElementById("repoCount");
      if (count) count.textContent = "Repositories could not be loaded.";
      grid.innerHTML =
        '<div class="error">' +
          "<p>The public repository list could not be loaded. You can still open the profiles below.</p>" +
        "</div>";
    });
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { isListedRepo: isListedRepo };
} else {
  var sortDropdown = document.getElementById("sortDropdown");
  if (sortDropdown) sortDropdown.addEventListener("change", sortProjects);
  document.addEventListener("devforge:langchange", function () {
    if (allRepos.length) sortProjects();
  });
  fetchGitHubRepos();
}
