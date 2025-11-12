// N24 Service Worker - PWA Offline Support
const CACHE_NAME = 'n24-v1.0.1';
const STATIC_CACHE = 'n24-static-v1.0.1';
const DYNAMIC_CACHE = 'n24-dynamic-v1.0.1';

// Recursos essenciais para cache
const STATIC_ASSETS = [
  '/',
  '/storefront',
  '/cart',
  '/checkout',
  '/manifest.json',
  '/icon-placeholder.svg'
];

// URLs da API para cache dinâmico
const API_URLS = [
  '/api/products',
  '/api/categories'
];

// Instalar Service Worker
self.addEventListener('install', (event) => {
  // Service Worker sendo instalado
  
  event.waitUntil(
    caches.open(STATIC_CACHE)
      .then((cache) => {
        // Cache estático criado
        return cache.addAll(STATIC_ASSETS);
      })
      .then(() => {
        // Recursos estáticos em cache
        return self.skipWaiting();
      })
  );
});

// Ativar Service Worker
self.addEventListener('activate', (event) => {
  // Service Worker sendo ativado
  
  event.waitUntil(
    caches.keys()
      .then((cacheNames) => {
        return Promise.all(
          cacheNames.map((cacheName) => {
            if (cacheName !== STATIC_CACHE && cacheName !== DYNAMIC_CACHE) {
              // Removendo cache antigo
              return caches.delete(cacheName);
            }
          })
        );
      })
      .then(() => {
        // Service Worker ativado
        return self.clients.claim();
      })
  );
});

// Interceptar requisições
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Estratégia Cache First para recursos estáticos
  if (STATIC_ASSETS.some(asset => url.pathname === asset)) {
    event.respondWith(
      caches.match(request)
        .then((response) => {
          return response || fetch(request);
        })
    );
    return;
  }

  // Estratégia Network First para API
  if (url.pathname.startsWith('/api/')) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          // Clonar resposta para cache
          const responseClone = response.clone();
          
          caches.open(DYNAMIC_CACHE)
            .then((cache) => {
              cache.put(request, responseClone);
            });
          
          return response;
        })
        .catch(() => {
          // Fallback para cache se offline
          return caches.match(request);
        })
    );
    return;
  }

  // Estratégia Stale While Revalidate para imagens
  if (request.destination === 'image') {
    event.respondWith(
      caches.open(DYNAMIC_CACHE)
        .then((cache) => {
          return cache.match(request)
            .then((response) => {
              const fetchPromise = fetch(request)
                .then((networkResponse) => {
                  cache.put(request, networkResponse.clone());
                  return networkResponse;
                });
              
              return response || fetchPromise;
            });
        })
    );
    return;
  }

  // Estratégia padrão para outras requisições
  event.respondWith(
    caches.match(request)
      .then((response) => {
        return response || fetch(request)
          .then((fetchResponse) => {
            return caches.open(DYNAMIC_CACHE)
              .then((cache) => {
                cache.put(request, fetchResponse.clone());
                return fetchResponse;
              });
          });
      })
      .catch(() => {
        // Página offline personalizada
        if (request.mode === 'navigate') {
          return caches.match('/');
        }
      })
  );
});

// Notificações Push
self.addEventListener('push', (event) => {
  // Push recebido
  
  let data = {};
  let title = 'N24 Admin';
  let body = 'Nova notificação';
  
  if (event.data) {
    try {
      data = event.data.json();
      title = data.title || title;
      body = data.body || body;
    } catch (e) {
      body = event.data.text();
    }
  }

  const options = {
    body: body,
    icon: '/icon-placeholder.svg',
    badge: '/icon-placeholder.svg',
    vibrate: [200, 100, 200, 100, 200],
    tag: data.tag || 'notification',
    requireInteraction: data.requireInteraction || false,
    data: {
      ...data,
      dateOfArrival: Date.now()
    },
    actions: []
  };

  // Adicionar ações específicas baseado no tipo
  if (data.type === 'new_order') {
    options.actions = [
      {
        action: 'view_order',
        title: 'Ver Pedido'
      },
      {
        action: 'close',
        title: 'Fechar'
      }
    ];
    options.requireInteraction = true; // Manter notificação até interação
  } else if (data.type === 'low_stock') {
    options.actions = [
      {
        action: 'view_stock',
        title: 'Ver Estoque'
      },
      {
        action: 'close',
        title: 'Fechar'
      }
    ];
  }

  event.waitUntil(
    self.registration.showNotification(title, options)
  );
});

// Clique em notificação
self.addEventListener('notificationclick', (event) => {
  // Notificação clicada
  
  event.notification.close();

  const data = event.notification.data || {};
  let url = '/admin';

  // Determinar URL baseado na ação e tipo
  if (event.action === 'view_order') {
    url = data.orderId ? `/admin/orders` : '/admin/orders';
  } else if (event.action === 'view_stock') {
    url = '/admin/stock';
  } else if (event.action === 'close') {
    // Apenas fechar
    return;
  } else {
    // Clique na notificação principal
    if (data.type === 'new_order') {
      url = '/admin/orders';
    } else if (data.type === 'low_stock') {
      url = '/admin/stock';
    }
  }

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true })
      .then((clientList) => {
        // Verificar se já existe uma janela aberta
        for (const client of clientList) {
          if (client.url.includes('/admin') && 'focus' in client) {
            client.focus();
            client.postMessage({
              type: 'NAVIGATE',
              url: url
            });
            return;
          }
        }
        // Se não houver janela aberta, abrir nova
        if (clients.openWindow) {
          return clients.openWindow(url);
        }
      })
  );
});

// Sincronização em background
self.addEventListener('sync', (event) => {
  // Background sync executando
  
  if (event.tag === 'background-sync') {
    event.waitUntil(
      // Sincronizar dados quando voltar online
      syncData()
    );
  }
});

// Função para sincronizar dados
async function syncData() {
  try {
    // Sincronizar carrinho, favoritos, etc.
    // Sincronizando dados
    
    // Aqui você pode implementar lógica para:
    // - Enviar pedidos pendentes
    // - Atualizar cache de produtos
    // - Sincronizar preferências do usuário
    
  } catch (error) {
    // Erro na sincronização
  }
}