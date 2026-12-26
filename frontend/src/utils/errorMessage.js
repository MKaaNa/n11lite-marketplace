/** Turkish texts for the business errors the API returns in English. */
const MESSAGES = {
  'Address not found': 'Adres bulunamadı.',
  'Saved address not found': 'Kayıtlı adres bulunamadı.',
  'Cart is empty': 'Sepetin boş.',
  'Cart item not found': 'Ürün sepette bulunamadı.',
  'Cart total is below coupon minimum amount': 'Sepet tutarı bu kuponun alt sınırına ulaşmıyor.',
  'Coupon discount value is invalid': 'Kupon geçersiz.',
  'Coupon is expired': 'Kuponun süresi dolmuş.',
  'Coupon is not active': 'Kupon aktif değil.',
  'Coupon is not started yet': 'Kupon henüz başlamadı.',
  'Coupon is valid only for a specific product in cart': 'Bu kupon yalnızca belirli bir ürün için geçerli.',
  'Coupon not found': 'Böyle bir kupon bulunamadı.',
  'Coupon usage limit reached': 'Kuponun kullanım sınırı dolmuş.',
  'Email already exists': 'Bu e-posta adresi zaten kayıtlı.',
  'Invalid email or password': 'E-posta veya şifre hatalı.',
  'Invalid verification': 'Doğrulama geçersiz.',
  'Invalid verification code': 'Doğrulama kodu hatalı.',
  'Verification code already used': 'Doğrulama kodu daha önce kullanılmış.',
  'Verification code expired': 'Doğrulama kodunun süresi dolmuş.',
  'Order is not waiting for payment': 'Bu sipariş ödeme beklemiyor.',
  'Order not found': 'Sipariş bulunamadı.',
  'Payment not found': 'Ödeme kaydı bulunamadı.',
  'Product not found': 'Ürün bulunamadı.',
  'Product variant not found': 'Seçilen beden/numara bulunamadı.',
  'Variant does not belong to product': 'Seçilen beden/numara bu ürüne ait değil.',
  'Variant selection is required for fashion products': 'Beden/numara seçmelisin.',
  'Quantity exceeds stock': 'İstenen adet stokta yok.',
  'You have already reviewed this product': 'Bu ürüne daha önce yorum yaptın.',
};

export function apiErrorMessage(error, fallback) {
  const message = error?.response?.data?.message;
  return MESSAGES[message] || message || fallback;
}
