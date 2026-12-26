import { useState } from 'react';
import { Link } from 'react-router-dom';

function formatPrice(price) {
  return new Intl.NumberFormat('tr-TR', {
    style: 'currency',
    currency: 'TRY',
  }).format(price);
}

const BADGE_LABELS = {
  NEW: 'Yeni',
  BESTSELLER: 'Çok Satan',
  FEATURED: 'Öne Çıkan',
  DISCOUNTED: 'İndirimli',
  FREE_SHIPPING: 'Ücretsiz Kargo',
};

function formatBadge(badge) {
  return BADGE_LABELS[badge] || badge;
}

export default function ProductCard({ product }) {
  const [imageError, setImageError] = useState(false);
  const imageUrl = !imageError && product.mainImageUrl
    ? product.mainImageUrl
    : 'https://placehold.co/800x800?text=Gorsel+Hazirlaniyor';
  const showLowStockWarning = Number(product.stock) > 0 && Number(product.stock) <= 3;

  return (
    <article className="product-card">
      <Link className="product-card-link" to={`/products/${product.slug}`}>
        <div className="product-image-wrap">
          <div className="product-card-badges">
            {product.badge && (
              <span className={`product-badge product-badge--${product.badge.toLowerCase()}`}>
                {formatBadge(product.badge)}
              </span>
            )}
            {product.store?.official && product.badge !== 'FREE_SHIPPING' && (
              <span className="shipping-badge">Ücretsiz Kargo</span>
            )}
          </div>
          <img
            src={imageUrl}
            alt={product.name}
            className="product-image"
            loading="lazy"
            onError={() => setImageError(true)}
          />
        </div>
      </Link>

      <div className="product-card-body">
        <p className="product-category">{product.category?.name}</p>
        <h2>
          <Link to={`/products/${product.slug}`}>{product.name}</Link>
        </h2>
        <div className="product-price-box">
          <p className="product-price">{formatPrice(product.price)}</p>
        </div>
        {showLowStockWarning && <p className="low-stock-hint">Son {product.stock} ürün</p>}
        <p className="product-store">
          {product.store?.name}
          {product.store?.official && <span className="verified-store">●</span>}
        </p>
        <div className="product-card-meta">
          <span>Stok: {product.stock}</span>
        </div>
        <Link className="add-card-link" to={`/products/${product.slug}`}>
          Sepete Ekle
        </Link>
      </div>
    </article>
  );
}
