"use strict";

// Contributions live in the HTML. Reuse their markup so mathematical notation,
// links, and paragraph breaks carry through to the program and abstract page.
const records = document.querySelector("#contributions").content.querySelectorAll("article");
const scheduleRows = document.querySelectorAll("[data-session]");
const abstractList = document.querySelector("#abstract-list");
const abstractGroups = new Map();

function hasContent(element) {
  return Boolean(element && (element.textContent.trim() || element.querySelector("img, math")));
}

function copyContents(source, destination) {
  for (const child of source.childNodes) destination.append(child.cloneNode(true));
}

function showContribution(record) {
  const speaker = record.dataset.speaker.trim();
  const affiliation = record.dataset.affiliation.trim();
  const byline = [speaker, affiliation].filter(Boolean).join(" · ");
  const title = record.querySelector(".title");
  const abstract = record.querySelector(".abstract");
  const course = document.querySelector('[data-course="' + CSS.escape(record.id) + '"]');
  const abstractId = "abstract-" + record.id;

  function displayTitle(container, className) {
    if (!hasContent(title)) return;
    const element = document.createElement(hasContent(abstract) ? "a" : "span");
    element.className = className;
    if (hasContent(abstract)) element.href = "#" + abstractId;
    copyContents(title, element);
    container.append(element);
  }

  if (course) {
    if (speaker) {
      const person = document.createElement("p");
      person.textContent = byline;
      course.append(person);
    }
    displayTitle(course, "course-title");
  } else if (speaker) {
    const li = document.createElement("li");
    li.textContent = byline;
    document.querySelector("#talk-speakers").append(li);
  }

  for (const row of scheduleRows) {
    if (row.dataset.session !== record.id) continue;
    const details = row.querySelector(".details");
    if (speaker) details.append(document.createTextNode(speaker));
    displayTitle(details, "session-title");
  }

  if (!hasContent(abstract)) return;
  const groupName = course ? "Minicourses" : "Research talks";
  let group = abstractGroups.get(groupName);
  if (!group) {
    group = document.createElement("section");
    const heading = document.createElement("h2");
    heading.textContent = groupName;
    group.append(heading);
    abstractList.append(group);
    abstractGroups.set(groupName, group);
  }
  const entry = document.createElement("article");
  entry.id = abstractId;
  entry.tabIndex = -1;
  entry.className = "abstract-entry";
  const heading = document.createElement("h3");
  if (hasContent(title)) copyContents(title, heading);
  else heading.textContent = course ? course.parentElement.querySelector("h4").textContent : "Research talk";
  entry.append(heading);
  if (byline) {
    const person = document.createElement("p");
    person.className = "abstract-byline";
    person.textContent = byline;
    entry.append(person);
  }
  const body = document.createElement("div");
  body.className = "abstract-body";
  copyContents(abstract, body);
  entry.append(body);
  group.append(entry);
}
records.forEach(showContribution);
if (typeof renderMathInElement === "function") {
  renderMathInElement(document.querySelector("main"), {
    delimiters: [
      { left: "$$", right: "$$", display: true },
      { left: "\\[", right: "\\]", display: true },
      { left: "\\(", right: "\\)", display: false },
      { left: "$", right: "$", display: false }
    ],
    throwOnError: false
  });
}
document.querySelector(".skip").addEventListener("click", event => {
  event.preventDefault();
  document.querySelector("main").focus();
  window.scrollTo(0, 0);
});

// Ordinary links and URL fragments support browser history, bookmarks, local
// file previews, and installation under any folder on a static web host.
const defaultTitle = document.title;
const views = document.querySelectorAll("[data-view]");
const days = document.querySelectorAll("[data-day]");
const dayLinks = document.querySelectorAll("[data-day-link]");
const mainLinks = document.querySelectorAll(".main-nav a");

function selectLink(link, selected) {
  if (selected) link.setAttribute("aria-current", "page");
  else link.removeAttribute("aria-current");
}

function navigate(moveFocus) {
  const fragment = location.hash.slice(1);
  const day = Array.from(days).find(section => fragment === "schedule-" + section.dataset.day);
  const abstractEntry = document.getElementById(fragment);
  const isAbstractEntry = abstractEntry && abstractEntry.classList.contains("abstract-entry");
  let page = "overview";
  if (day || fragment === "schedule") page = "schedule";
  if (isAbstractEntry || fragment === "abstracts") page = "abstracts";

  for (const view of views) view.hidden = view.dataset.view !== page;
  for (const section of days) section.hidden = section !== (day || days[0]);
  for (const link of dayLinks) selectLink(link, link.dataset.dayLink === (day || days[0]).dataset.day);
  const navKey = fragment === "speakers" ? "speakers" : page;
  for (const link of mainLinks) selectLink(link, link.hash === "#" + navKey);

  const label = navKey.charAt(0).toUpperCase() + navKey.slice(1);
  document.title = navKey === "overview" ? defaultTitle : label + " | UNF 2027";
  const target = isAbstractEntry ? abstractEntry : document.getElementById(navKey);
  if (fragment === "main-content") return;
  if (moveFocus || fragment) {
    if (moveFocus) {
      (navKey === "overview" ? document.querySelector("main") : target).focus({ preventScroll: true });
    }
    if (isAbstractEntry || navKey === "speakers") target.scrollIntoView();
    else window.scrollTo(0, 0);
  }
}
window.addEventListener("hashchange", () => navigate(true));
navigate(false);
