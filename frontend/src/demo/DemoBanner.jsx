import { useAuth } from '../context/AuthContext';
import css from './demo.css?inline';
import { resetDemoState } from './demoServer';
import { useDemoLogin } from './useDemoLogin';

const REPO_URL = 'https://github.com/MKaaNa/n11lite-marketplace';

export default function DemoBanner() {
  const { user } = useAuth();
  const loginAs = useDemoLogin();

  function handleReset() {
    if (window.confirm('Demo verileri (sepet, siparişler, adresler) sıfırlansın mı?')) {
      resetDemoState();
      window.location.reload();
    }
  }

  return (
    <>
      <style>{css}</style>
      <aside className="demo-banner" aria-label="Demo bilgisi">
        <p>
          <strong>Demo:</strong> API tarayıcıda taklit ediliyor, girdiklerin bu cihazda kalır.
          {' '}
          <a href={REPO_URL} target="_blank" rel="noreferrer">Spring Boot kodu GitHub’da</a>
        </p>
        <div className="demo-banner-actions">
          <button type="button" aria-pressed={user?.role === 'USER'} onClick={() => loginAs('customer')}>
            Müşteri olarak dene
          </button>
          <button type="button" aria-pressed={user?.role === 'ADMIN'} onClick={() => loginAs('admin')}>
            Yönetici olarak dene
          </button>
          <button type="button" onClick={handleReset}>Sıfırla</button>
        </div>
      </aside>
    </>
  );
}
