import { route } from "preact-router";

export const replaceFilter = (
  name: "classFilter" | "testFilter",
  values: readonly (string | number)[],
) => {
  const url = new URL(window.location.href);
  if (values.length === 0) {
    url.searchParams.delete(name);
  } else {
    url.searchParams.set(name, values.join(","));
  }

  // preact-router decodes query values with decodeURIComponent, which leaves + intact.
  const search = url.search.replaceAll("+", "%20");
  route({ url: `${url.pathname}${search}${url.hash}`, replace: true });
};
