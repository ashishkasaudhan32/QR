'use strict';
const VERSION = 'outlet-qr-pwa-v3';
const BASE = new URL('/QR/', self.location.origin).pathname;
const SHELL = [
  BASE,
  BASE + 'index.html',
  BASE + 'styles.css',
  BASE + 'app.js',
  BASE + 'manifest.webmanifest',
  BASE + 'data/outlets.json',
  BASE + 'icons/icon-192.png',
  BASE + 'icons/icon-512.png'
];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(VERSION);
    // Cache the app shell as a group: missing core files should fail visibly,
    // rather than silently leaving an incomplete installation.
    await cache.addAll(SHELL);
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k.startsWith('outlet-qr-pwa-') && k !== VERSION)
      .map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin || !url.pathname.startsWith(BASE)) return;

  event.respondWith((async () => {
    const cache = await caches.open(VERSION);
    // For page navigations, use the latest network copy but fall back to the
    // cached app shell when offline.
    if (req.mode === 'navigate') {
      try {
        const fresh = await fetch(req);
        if (fresh.ok) cache.put(BASE + 'index.html', fresh.clone());
        return fresh;
      } catch (_) {
        return (await cache.match(req)) || (await cache.match(BASE + 'index.html')) || Response.error();
      }
    }
    try {
      const fresh = await fetch(req);
      if (fresh.ok) cache.put(req, fresh.clone());
      return fresh;
    } catch (_) {
      return (await cache.match(req)) || Response.error();
    }
  })());
});
