import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import apiClient from '../api/apiClient';
import { getPaymentStatus } from '../api/paymentApi';
import { apiErrorMessage } from '../utils/errorMessage';

function formatPrice(price) {
  return new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' }).format(price || 0);
}

/** Stands in for the iyzico checkout page. It never asks for card details. */
export default function DemoPaymentPage() {
  const { orderId } = useParams();
  const [payment, setPayment] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    window.scrollTo(0, 0);
    setPayment(null);
    setError('');
    getPaymentStatus(orderId)
      .then((response) => setPayment(response.data))
      .catch(() => setError('Bu sipariş için başlatılmış bir ödeme bulunamadı.'));
  }, [orderId]);

  async function complete(approved) {
    setBusy(true);
    setError('');
    try {
      const response = await apiClient.post(`/api/demo/payments/${orderId}/complete`, { approved });
      setPayment((current) => ({ ...current, status: response.data.paymentStatus }));
    } catch (err) {
      setError(apiErrorMessage(err, 'Ödeme tamamlanamadı.'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-panel">
        <span className="auth-brand">N11Lite</span>
        <p className="eyebrow">Simülasyon</p>
        <h1>Ödeme</h1>
        {error && <div className="alert alert--error">{error}</div>}

        {payment && (
          <>
            <p className="demo-note">Sipariş #{payment.orderId}</p>
            <p className="demo-payment-total">{formatPrice(payment.price)}</p>
          </>
        )}

        {payment?.status === 'PENDING' && (
          <>
            <p className="demo-note">
              Gerçek uygulamada burada iyzico’nun ödeme sayfası açılır. Demoda kart bilgisi istenmez
              ve para çekilmez; sonucu sen seçersin.
            </p>
            <div className="demo-choices">
              <button type="button" className="primary-button" disabled={busy} onClick={() => complete(true)}>
                Ödemeyi onayla
              </button>
              <button type="button" className="secondary-button" disabled={busy} onClick={() => complete(false)}>
                Ödeme reddedilsin
              </button>
            </div>
          </>
        )}

        {payment?.status === 'SUCCESS' && (
          <div className="alert alert--success">Ödeme başarılı (simülasyon). Siparişin hazırlanıyor.</div>
        )}
        {payment?.status === 'FAILED' && (
          <div className="alert alert--error">Ödeme reddedildi (simülasyon). Ürünler sepetinde duruyor.</div>
        )}

        {payment?.status !== 'PENDING' && (
          <p className="auth-switch">
            <Link to="/account/orders">Siparişlerime git</Link>
            {' · '}
            {payment?.status === 'FAILED'
              ? <Link to="/cart">Sepete dön</Link>
              : <Link to="/products">Alışverişe devam et</Link>}
          </p>
        )}
      </section>
    </main>
  );
}
