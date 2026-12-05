import { useEffect, useState } from 'react';

interface InstallEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export function usePwa() {
  const [installEvent, setInstallEvent] = useState<InstallEvent | null>(null);
  const [installed, setInstalled] = useState(() => window.matchMedia('(display-mode: standalone)').matches || ('standalone' in navigator && navigator.standalone === true));
  const [offlineReady, setOfflineReady] = useState(false);
  const [update, setUpdate] = useState<ServiceWorkerRegistration | null>(null);
  const [installMessage, setInstallMessage] = useState('');
  useEffect(() => {
    let active = true;
    const onPrompt = (event: Event) => { event.preventDefault(); if ('prompt' in event && 'userChoice' in event) setInstallEvent(event as InstallEvent); };
    const onInstalled = () => { setInstalled(true); setInstallEvent(null); };
    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('appinstalled', onInstalled);
    let registration: ServiceWorkerRegistration | undefined;
    const onUpdate = () => {
      const worker = registration?.installing;
      if (!worker) return;
      worker.addEventListener('statechange', () => {
        if (active && worker.state === 'installed') {
          if (navigator.serviceWorker.controller) setUpdate(registration ?? null);
          else setOfflineReady(true);
        }
      });
    };
    if (import.meta.env.PROD && 'serviceWorker' in navigator) {
      void navigator.serviceWorker.register('/sw.js', { scope: '/', updateViaCache: 'none' }).then(result => {
        if (!active) return;
        registration = result;
        if (result.active) setOfflineReady(true);
        if (result.waiting) setUpdate(result);
        result.addEventListener('updatefound', onUpdate);
        onUpdate();
      }).catch(() => { if (active) setInstallMessage('Simpanan offline belum siap. Kamu tetap bisa memakai web saat terhubung internet.'); });
    }
    return () => {
      active = false;
      window.removeEventListener('beforeinstallprompt', onPrompt);
      window.removeEventListener('appinstalled', onInstalled);
      registration?.removeEventListener('updatefound', onUpdate);
    };
  }, []);

  async function install() {
    if (!installEvent) return;
    try {
      await installEvent.prompt();
      const result = await installEvent.userChoice;
      setInstallEvent(null);
      setInstallMessage(result.outcome === 'accepted' ? 'Permintaan instalasi diterima browser. Ikuti langkah yang tampil di perangkatmu.' : 'Instalasi dibatalkan. Kamu bisa memasangnya nanti melalui menu browser.');
    } catch { setInstallMessage('Prompt instalasi belum tersedia. Gunakan langkah di bawah lewat menu browser.'); }
  }

  function refreshApp() {
    if (!update?.waiting) return;
    navigator.serviceWorker.addEventListener('controllerchange', () => location.reload(), { once: true });
    update.waiting.postMessage({ type: 'SKIP_WAITING' });
  }
  return { canPrompt: !!installEvent, installed, offlineReady, hasUpdate: !!update?.waiting, install, refreshApp, installMessage };
}
