import { Link } from 'react-router-dom';

export default function DemoCardsPage() {
  return (
    <main className="catalog-page account-page">
      <section className="account-header">
        <div>
          <p className="eyebrow">Hesabım</p>
          <h1>Kartlarım</h1>
        </div>
      </section>

      <div className="account-tabs">
        <Link to="/account/orders">Siparişlerim</Link>
        <Link to="/account/addresses">Adreslerim</Link>
        <Link to="/account/cards" className="active">Kartlarım</Link>
      </div>

      <div className="alert alert--info">
        Kart kaydetme demoda kapalı; bu demo hiçbir adımda kart bilgisi istemez. Gerçek uygulamada
        kartlar iyzico üzerinden saklanır.
      </div>
    </main>
  );
}
