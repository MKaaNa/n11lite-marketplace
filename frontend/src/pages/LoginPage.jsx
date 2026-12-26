import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { asset } from '../utils/asset';

export default function LoginPage() {
  const { startLogin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  function handleChange(event) {
    setForm({
      ...form,
      [event.target.name]: event.target.value,
    });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    if (!form.email || !form.password) {
      setError('Email ve şifre zorunludur.');
      return;
    }

    try {
      setLoading(true);
      const response = await startLogin(form);
      navigate('/verify-login', {
        state: {
          verificationId: response.verificationId,
          email: form.email,
        },
      });
    } catch {
      setError('Giriş başarısız. Bilgilerinizi kontrol edin.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-panel">
        <span className="auth-brand">N11Lite</span>
        <p className="eyebrow">Tekrar hoş geldiniz</p>
        <h1>Giriş Yap</h1>
        <img
          className="auth-illustration"
          src={asset('/assets/brand/illus-auth.png')}
          alt=""
          decoding="async"
        />

        {error && <div className="alert alert--error">{error}</div>}
        {location.state?.message && (
          <div className="alert alert--info">{location.state.message}</div>
        )}

        <form className="auth-form" onSubmit={handleSubmit}>
          <label>
            E-posta
            <input name="email" type="email" value={form.email} onChange={handleChange} />
          </label>
          <label>
            Şifre
            <input name="password" type="password" value={form.password} onChange={handleChange} />
          </label>

          <button type="submit" disabled={loading}>
            {loading ? 'Kod gönderiliyor...' : 'Giriş Yap'}
          </button>
        </form>

        <p className="auth-hint">Doğrulama kodu email adresinize gönderilecek.</p>
        <p className="auth-switch">
          Hesabınız yok mu? <Link to="/register">Kayıt Ol</Link>
        </p>
      </section>
    </main>
  );
}
