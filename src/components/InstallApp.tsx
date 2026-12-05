import { useState } from 'react';
import { DeviceMobileIcon, DownloadSimpleIcon } from '@phosphor-icons/react';
import Modal from './Modal';
import { usePwa } from '../pwa/usePwa';

const GUIDES = {
  android: { label: 'Android', steps: ['Buka vfmaudio.rezaprama.com di Chrome.', 'Buka menu tiga titik, lalu pilih Instal aplikasi atau Tambahkan ke layar utama.', 'Konfirmasi nama vfmaudio dan ikuti prompt dari browser.'] },
  apple: { label: 'iPhone / iPad', steps: ['Buka vfmaudio.rezaprama.com di Safari.', 'Buka menu Bagikan (Share), lalu pilih Tambahkan ke Layar Utama (Add to Home Screen).', 'Jika tersedia, aktifkan Buka sebagai App (Open as Web App), lalu pilih Tambah (Add).'] },
  desktop: { label: 'Laptop / desktop', steps: ['Buka vfmaudio.rezaprama.com di Chrome atau Edge.', 'Pilih ikon instalasi di kolom alamat, atau buka menu browser dan cari Instal vfmaudio.', 'Pada Safari di Mac yang mendukung, pilih File, lalu Add to Dock.'] },
};

export default function InstallApp() {
  const pwa = usePwa();
  const [open, setOpen] = useState(false);
  const [platform, setPlatform] = useState<keyof typeof GUIDES>(() => /iPhone|iPad|iPod/.test(navigator.userAgent) ? 'apple' : /Android/.test(navigator.userAgent) ? 'android' : 'desktop');
  return <section className="install-section" id="pasang" aria-labelledby="install-heading">
    <div><p className="section-index">Bawa ke mana saja</p><h2 id="install-heading">Kitab di saku.</h2><p>Buka vfmaudio dari layar utama hp atau laptop. Pilihan dan data mengikuti web yang sama.</p></div>
    <div className="install-actions"><button className="secondary-button" onClick={() => setOpen(true)}><DeviceMobileIcon size={19} aria-hidden="true" />{pwa.installed ? 'Aplikasi terpasang' : 'Pasang vfmaudio'}</button><span className="field-hint">Android, iPhone, iPad, dan browser desktop yang mendukung.</span>{pwa.hasUpdate && <button className="text-button" onClick={pwa.refreshApp}>Versi baru tersedia. Perbarui aplikasi</button>}</div>
    {open && <Modal title="Pasang vfmaudio" close={() => setOpen(false)}>
      <p className="install-intro">Tambahkan vfmaudio ke layar utama, lalu buka seperti aplikasi biasa. Data tetap berasal dari Kitab Audio yang sama.</p>
      {pwa.installed ? <p className="install-status" role="status">vfmaudio sedang dibuka dalam mode aplikasi.</p> : pwa.canPrompt && <button className="primary-button install-now" onClick={() => { void pwa.install(); }}><DownloadSimpleIcon size={18} aria-hidden="true" />Pasang sekarang</button>}
      <div className="platform-options" role="group" aria-label="Pilih perangkat">{Object.entries(GUIDES).map(([key, guide]) => <button key={key} className={platform === key ? 'selected' : ''} aria-pressed={platform === key} onClick={() => setPlatform(key as keyof typeof GUIDES)}>{guide.label}</button>)}</div>
      <ol className="install-steps">{GUIDES[platform].steps.map(step => <li key={step}>{step}</li>)}</ol>
      <p className="install-note">Nama menu bisa berbeda mengikuti bahasa dan versi browser. Jika opsi instalasi belum muncul, buka alamat ini langsung di browser, bukan di dalam aplikasi media sosial.</p>
      <div className="install-offline"><h3>Saat koneksi putus</h3><p>Setelah halaman dan katalog selesai tersimpan, kamu bisa membaca salinannya saat offline. Tanggal pemeriksaan tetap terlihat. Sambungkan lagi ke internet untuk mendapat data baru.</p><p className="field-hint" role="status">{pwa.offlineReady ? 'Halaman aplikasi sudah tersimpan di perangkat ini.' : 'Buka sekali saat terhubung internet agar browser bisa menyimpan halaman.'}</p></div>
      {pwa.installMessage && <p role="status" className="install-status">{pwa.installMessage}</p>}
      <p className="field-hint">Instalasi melalui browser. Perangkat dan browser menentukan dukungannya.</p>
    </Modal>}
  </section>;
}
