import { combinedFetch } from "./fetch-shims";

const totallyNotTheSecretKey =
  "$2b$10$gO3IIWBE2B/zkFpJdyJsB.UkfGGs.Art1m88OPpHKanVSyQjnZJDC";
const binId = "679c946bad19ca34f8f76658";

let previousLink;
let nextLink;

const allowedNodeTypes = [
  "p",
  "div",
  "a",
  "img",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "strong",
  "b",
  "em",
  "pre",
  "blockquote",
  "table",
  "tr",
  "td",
  "thead",
  "th",
  "tbody",
  "u",
  "br",
  "i",
  "ul",
  "ol",
  "li",
  "figure",
  "code",
  "hr",
  "italic",
  "font",
  "sup",
  "sub",
];

const ignoredNodeTypes = ["span"];

const allowedAttributeTypes = ["href", "src", "alt", "title"];

const urlTransformAttributeTypes = ["src", "href"];

function go(link) {
  let href = link.href;
  let part = href.split("/");
  let importantPart = part[part.length - 1];
  window.location.search = "page=" + encodeURIComponent(importantPart);
}

function goLeft() {
  go(previousLink);
}

function goRight() {
  go(nextLink);
}

async function setPages(pages) {
  await Promise.resolve(); //Makes sure other code executes first
  let pagesContainer = document.getElementsByClassName("pages")[0];
  while (pagesContainer.firstChild) {
    pagesContainer.removeChild(pagesContainer.firstChild);
  }
  const loc = new URL(window.location);
  for (const page of pages) {
    const link = document.createElement("a");
    loc.search = "page=" + encodeURIComponent(page);
    link.href = loc.href;
    link.textContent = page;
    pagesContainer.appendChild(link);
  }
}

async function loadOrSavePage(page) {
  if (page) {
    fetch("https://api.jsonbin.io/v3/b/" + binId + "/latest", {
      mode: "cors",
      headers: {
        "secret-key": totallyNotTheSecretKey,
      },
    })
      .then((res) => {
        if (res.ok) {
          return res.json();
        } else {
          throw new Error(res.statusText);
        }
      })
      .then(({ record }) => {
        let pages;
        if (!record.pages) {
          pages = [page];
        } else if (record.pages.length < 10) {
          pages = [...record.pages, page];
        } else {
          pages = [...record.pages.slice(1, record.pages.length), page];
        }
        pages = pages.filter((c, index) => pages.indexOf(c) === index);
        setPages(pages);
        return fetch("https://api.jsonbin.io/v3/b/" + binId, {
          method: "PUT",
          mode: "cors",
          body: JSON.stringify({
            pages: pages,
          }),
          headers: {
            "content-type": "application/json",
            "secret-key": totallyNotTheSecretKey,
            versioning: false,
          },
        });
      })
      .catch((error) => console.error(error));
    return page;
  } else {
    response = await fetch("https://api.jsonbin.io/b/" + binId + "/latest", {
      mode: "cors",
      headers: {
        "secret-key": totallyNotTheSecretKey,
      },
    });
    data = (await response.json()).pages;
    setPages(data);
    return data[data.length - 1];
  }
}

function recursivelyCopyContent(
  elem1,
  elem2,
  keep_tags,
  keep_existing_elements,
) {
  while (elem2.firstChild && !keep_existing_elements) {
    elem2.removeChild(elem2.firstChild);
  }

  if (keep_tags === undefined) {
    keep_tags = true;
  }

  elem1.childNodes.forEach((child) => {
    //console.log(child);
    if (child.nodeType === Node.TEXT_NODE) {
      elem2.appendChild(document.createTextNode(child.data));
    } else if (child.nodeType === Node.ELEMENT_NODE) {
      let tag = child.tagName.toLowerCase();
      if (!keep_tags || ignoredNodeTypes.indexOf(tag) >= 0) {
        recursivelyCopyContent(child, elem2, true, true);
      } else if (allowedNodeTypes.indexOf(tag) >= 0) {
        let element = document.createElement(keep_tags ? tag : "span");

        if (keep_tags) {
          for (var name of child.attributes) {
            if (urlTransformAttributeTypes.indexOf(name.nodeName) >= 0) {
              element.setAttribute(
                name.nodeName,
                new URL(name.value, "https://thedailywtf.com/articles/"),
              );
            } else if (allowedAttributeTypes.indexOf(name.nodeName) >= 0) {
              element.setAttribute(name.nodeName, name.value);
            } else {
              console.log("not allowed attribute", name.nodeName);
            }
          }
        }

        recursivelyCopyContent(child, element, keep_tags && tag != "code");
        elem2.appendChild(element);
      } else {
        console.log("Not allowed", tag);
      }
    }
  });
}

export async function onLoad() {
  console.log("load");
  let page = new URLSearchParams(window.location.search).get("page");
  console.log(page);

  page = await loadOrSavePage(page);

  document.getElementById("page-button").href =
    "https://thedailywtf.com/articles/" + page;

  page = await combinedFetch("https://thedailywtf.com/articles/" + page);

  if (!page.ok) {
    console.log(page);
    throw Error(await page.status);
  }

  let parser = new DOMParser();
  let htmlDoc = parser.parseFromString(await page.text(), "text/html");

  nextLink = htmlDoc.getElementsByClassName("next-link")[0];
  previousLink = htmlDoc.getElementsByClassName("prev-link")[0];
  window.htmlDoc = htmlDoc;

  recursivelyCopyContent(
    htmlDoc.getElementsByClassName("article-body")[0],
    document.getElementById("content"),
  );

  let title = htmlDoc.getElementsByClassName("title")[0].firstChild.data;
  console.log("title: ", title);
  document.title = title + " - TDWTF";

  let subtitle = document.createElement("div");
  subtitle.className = "subtitle";
  recursivelyCopyContent(
    htmlDoc.getElementsByClassName("details")[0],
    subtitle,
    false,
  );
  document.getElementById("content").prepend(subtitle);

  let titleElement = document.createElement("h1");
  titleElement.append(title);
  document.getElementById("content").prepend(titleElement);

  document.getElementById("back-button-1").addEventListener("click", (ev) => {
    ev.preventDefault();
    goLeft();
  });
  document
    .getElementById("forward-button-2")
    .addEventListener("click", (ev) => {
      ev.preventDefault();
      goRight();
    });

  hljs.highlightAll();
}

export function onKeyDown() {
  if (event.key === "ArrowLeft") {
    goLeft();
  } else if (event.key === "ArrowRight") {
    goRight();
  }
}

window.addEventListener("load", onLoad);

window.addEventListener("keydown", onKeyDown);
