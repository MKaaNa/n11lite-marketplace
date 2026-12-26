const ORDER_STATUS_LABELS = {
  PAYMENT_PENDING: 'Ödeme Bekliyor',
  PAID: 'Ödendi',
  SHIPPED: 'Kargoda',
  DELIVERED: 'Teslim Edildi',
  FAILED: 'Başarısız',
  CANCELLED: 'İptal Edildi',
};

const PAYMENT_STATUS_LABELS = {
  PENDING: 'Bekliyor',
  SUCCESS: 'Başarılı',
  FAILED: 'Başarısız',
};

export const orderStatusLabel = (status) => ORDER_STATUS_LABELS[status] || status || '-';
export const paymentStatusLabel = (status) => PAYMENT_STATUS_LABELS[status] || status || '-';
