import { useLocation } from 'react-router-dom';
import { useDemoLogin } from './useDemoLogin';

export default function DemoLoginPage() {
  const location = useLocation();
  const loginAs = useDemoLogin();

  return (
    <main className="auth-page">
      <section className="auth-panel">
        <span className="auth-brand">N11Lite</span>
        <p className="eyebrow">Demo</p>
        <h1>Nasıl denemek istersin?</h1>
        {location.state?.message && (
          <div className="alert alert--info">{location.state.message}</div>
        )}
        <p className="demo-note">
          Kayıt ve şifre gerekmez. Gerçek uygulamada giriş, e-postayla gelen tek kullanımlık kodla
          tamamlanır.
        </p>
        <div className="demo-choices">
          <button type="button" className="primary-button" onClick={() => loginAs('customer')}>
            Müşteri olarak dene
          </button>
          <button type="button" className="secondary-button" onClick={() => loginAs('admin')}>
            Yönetici olarak dene
          </button>
        </div>
      </section>
    </main>
  );
}
