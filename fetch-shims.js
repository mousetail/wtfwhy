async function fetch1(url) {
  return await fetch("https://crossorigin.me/" + url, {
    mode: "cors",
    cache: Math.random() < 0.5 ? "force-cache" : "reload",
  });
}

async function fetch2(url) {
  return await fetch(
    "https://bypasscors.herokuapp.com/api/?url=" + encodeURIComponent(url),
    {
      mode: "cors",
      cache: Math.random() < 0.5 ? "force-cache" : "reload",
    },
  );
}

async function fetch3(url) {
  return await fetch("https://jsonp.afeld.me/?url=" + encodeURIComponent(url), {
    mode: "cors",
    cache: Math.random() < 0.5 ? "force-cache" : "reload",
  });
}

async function fetch4(url) {
  return await fetch("https://corsproxy.io/?url=" + encodeURIComponent(url), {
    mode: "cors",
    cache: Math.random() < 0.5 ? "force-cache" : "reload",
  });
}

async function fetch5(url) {
  return await fetch(url, {
    mode: "no-cors",
    cache: Math.random() < 0.5 ? "force-cache" : "reload",
  });
}

async function fetch6(url) {
  return await fetch("https://cors.bridged.cc/" + url, {
    mode: "cors",
    cache: Math.random() < 0.5 ? "force-cache" : "reload",
  });
}

async function fetch7(url) {
  return await fetch("https://api.cors.lol/?url=" + encodeURIComponent(url), {
    mode: "cors",
  });
}

async function fetch8(url) {
  return await fetch("https://corsproxy.io/?url=" + encodeURIComponent(url), {
    mode: "cors",
  });
}

async function assert_ok(req) {
  if (!req.ok) {
    throw new Error(req.statusText);
  }
  return req;
}

export async function combinedFetch(url) {
  return await fetch8(url)
    .then(assert_ok)
    .catch(() => fetch7(url))
    .then(assert_ok)
    .catch(() => fetch5(url))
    .then(assert_ok)
    .catch(() => fetch4(url))
    .then(assert_ok)
    .catch(() => fetch1(url))
    .then(assert_ok)
    .catch(() => fetch3(url))
    .then(assert_ok)
    .catch(() => fetch5(url));
}
