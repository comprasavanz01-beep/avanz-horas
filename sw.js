// Service worker de Avanz Horas: guarda la "cáscara" de la app y recibe las notificaciones.
importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js');

firebase.initializeApp({
  apiKey: "AIzaSyCbI-mUpaOHq4T5OmdGvoZp6t9NBtz9Ga0",
  authDomain: "avanz-horas-7ac8d.firebaseapp.com",
  projectId: "avanz-horas-7ac8d",
  storageBucket: "avanz-horas-7ac8d.firebasestorage.app",
  messagingSenderId: "347067849588",
  appId: "1:347067849588:web:a8067875bba32a91d7ea21"
});
const messaging = firebase.messaging();

// Notificación con la app cerrada o en segundo plano
messaging.onBackgroundMessage(p => {
  const d = p.data || {};
  return self.registration.showNotification(d.titulo || 'Avanz Horas', {
    body: d.cuerpo || '',
    icon: 'icon-192.png',
    badge: 'icon-192.png',
    tag: d.tag || undefined
  });
});

// Al tocar la notificación, abrir (o traer al frente) la app
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then(lista => {
      for (const c of lista) if ('focus' in c) return c.focus();
      return clients.openWindow('./');
    })
  );
});

/* ---------- Caché de la app ---------- */
const CACHE = 'avanz-horas-v2';
const ARCHIVOS = ['./', './index.html', './manifest.json', './logo-blanco.png', './icon-192.png', './icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Primero la red (siempre la última versión); si no hay conexión, lo guardado.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    fetch(e.request)
      .then(r => { const copia = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copia)); return r; })
      .catch(() => caches.match(e.request))
  );
});
