// ZANGBETO, le site : les anciennes adresses mènent à la même page de zangbeto.pages.dev.
"use strict";

if (/\.(github\.io|workers\.dev)$/.test(window.location.hostname)) {
  const { pathname, search, hash } = window.location;
  const page = pathname.split("/").pop();
  window.location.replace(`https://zangbeto.pages.dev/${page}${search}${hash}`);
}
