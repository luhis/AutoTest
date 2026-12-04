const CACHE_NAME = "autotest-v1";
const ASSETS_TO_CACHE = ["/", "/index.html"];

interface ExtendableWorkerEvent extends Event {
  waitUntil(promise: Promise<unknown>): void;
}

interface FetchWorkerEvent extends Event {
  request: Request;
  respondWith(response: Promise<Response>): void;
}

self.addEventListener("install", (event: Event) => {
  (event as ExtendableWorkerEvent).waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS_TO_CACHE)),
  );
});

self.addEventListener("fetch", (event: Event) => {
  const fetchEvent = event as FetchWorkerEvent;
  fetchEvent.respondWith(
    caches
      .match(fetchEvent.request)
      .then((response) => response || fetch(fetchEvent.request)),
  );
});
