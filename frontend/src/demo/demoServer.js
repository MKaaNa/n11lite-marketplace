/**
 * In-browser stand-in for the Spring Boot API, used only by the demo build.
 *
 * It follows the rules of the backend services (CartService, CouponService, OrderService,
 * PaymentService, AdminOrderService, ...) and keeps its state in localStorage.
 * The catalog in seed.json is exported from the Flyway migrations.
 */
import seed from './seed.json';
import { asset } from '../utils/asset';

const STATE_KEY = 'n11lite_demo_state';
const STATE_VERSION = 1;
const SAMPLE_ADDRESS = 'Örnek Mah. Demo Sok. No: 1, Kadıköy / İstanbul';

export const DEMO_USERS = {
  customer: { id: 9001, email: 'musteri@demo.local', fullName: 'Demo Müşteri', role: 'USER' },
  admin: { id: 9002, email: 'yonetici@demo.local', fullName: 'Demo Yönetici', role: 'ADMIN' },
};

const productsById = new Map(seed.products.map((product) => [product.id, product]));
const productsBySlug = new Map(seed.products.map((product) => [product.slug, product]));
const categoriesById = new Map(seed.categories.map((category) => [category.id, category]));
const storesById = new Map(seed.stores.map((store) => [store.id, store]));

export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

const money = (cents) => cents / 100;
const hoursAgo = (hours) => new Date(Date.now() - hours * 3600 * 1000).toISOString();

/* ---------- state ---------- */

function sampleOrder(id, userEmail, status, ageHours, lines) {
  const items = lines.map(([productId, quantity], index) => (
    toOrderItem(id * 10 + index, productsById.get(productId), quantity)
  ));
  return {
    id,
    userEmail,
    status,
    paymentStatus: status === 'PAYMENT_PENDING' ? 'PENDING' : 'SUCCESS',
    shippingAddress: SAMPLE_ADDRESS,
    totalCents: items.reduce((sum, item) => sum + item.lineCents, 0),
    discountCents: 0,
    couponCode: null,
    createdAt: hoursAgo(ageHours),
    items,
  };
}

function createInitialState() {
  return {
    version: STATE_VERSION,
    nextId: 1100,
    carts: {},
    soldStock: {},
    extraViews: {},
    recentViews: [],
    reviews: [],
    payments: {},
    addresses: [
      {
        id: 1,
        userEmail: DEMO_USERS.customer.email,
        label: 'Örnek adres',
        fullAddress: SAMPLE_ADDRESS,
        defaultAddress: true,
      },
    ],
    orders: [
      sampleOrder(1005, 'zeynep.demo@n11lite.local', 'PAID', 3, [[1, 1], [3, 2]]),
      sampleOrder(1004, 'mehmet.demo@n11lite.local', 'PAYMENT_PENDING', 9, [[21, 1]]),
      sampleOrder(1003, 'ayse.demo@n11lite.local', 'SHIPPED', 30, [[27, 1], [26, 1]]),
      sampleOrder(1002, DEMO_USERS.customer.email, 'DELIVERED', 120, [[2, 1]]),
      sampleOrder(1001, 'burak.demo@n11lite.local', 'DELIVERED', 190, [[22, 1]]),
    ],
  };
}

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STATE_KEY));
    if (saved?.version === STATE_VERSION) {
      return saved;
    }
  } catch {
    // Unreadable state: start over.
  }
  return createInitialState();
}

function saveState(state) {
  localStorage.setItem(STATE_KEY, JSON.stringify(state));
}

export function resetDemoState() {
  localStorage.removeItem(STATE_KEY);
}

function takeId(state) {
  state.nextId += 1;
  return state.nextId;
}

/* ---------- catalog ---------- */

const stockOf = (state, product) => product.stock - (state.soldStock[product.id] || 0);
const viewsOf = (state, product) => product.viewCount + (state.extraViews[product.id] || 0);
const imageUrl = (url) => (url.startsWith('/') ? asset(url) : url);
const mainImage = (product) => (product.images[0] ? imageUrl(product.images[0].imageUrl) : null);
const isFashion = (product) => categoriesById.get(product.categoryId)?.slug === 'fashion';

function normalize(text) {
  return text.toLocaleLowerCase('tr').replaceAll('ı', 'i');
}

function requireProduct(product) {
  if (!product) {
    throw new ApiError(404, 'Product not found');
  }
  return product;
}

function toSummary(state, product) {
  return {
    id: product.id,
    name: product.name,
    slug: product.slug,
    price: money(product.priceCents),
    stock: stockOf(state, product),
    badge: product.badge,
    mainImageUrl: mainImage(product),
    category: categoriesById.get(product.categoryId),
    store: storesById.get(product.storeId),
  };
}

const SORTS = {
  price_asc: (a, b) => a.priceCents - b.priceCents,
  price_desc: (a, b) => b.priceCents - a.priceCents,
  newest: (a, b) => b.createdRank - a.createdRank,
  best_selling: (a, b) => b.soldCount - a.soldCount,
};

function listProducts({ state, params }) {
  const page = Number(params.page) || 0;
  const size = Number(params.size) || 12;
  const term = normalize((params.search || '').trim());
  const matches = seed.products
    .filter((p) => !params.category || categoriesById.get(p.categoryId)?.slug === params.category)
    .filter((p) => !term || normalize(p.name).includes(term))
    .sort((a, b) => SORTS[params.sort]?.(a, b) || a.id - b.id);
  const totalPages = Math.ceil(matches.length / size);

  return {
    content: matches.slice(page * size, (page + 1) * size).map((p) => toSummary(state, p)),
    pageNumber: page,
    pageSize: size,
    totalElements: matches.length,
    totalPages,
    last: page >= totalPages - 1,
  };
}

function getProduct({ state, args: [slug] }) {
  const product = requireProduct(productsBySlug.get(slug));
  const coupon = seed.coupons.find((c) => c.productId === product.id);
  return {
    ...toSummary(state, product),
    description: product.description,
    soldCount: product.soldCount,
    viewCount: viewsOf(state, product),
    images: product.images.map((image) => ({ ...image, imageUrl: imageUrl(image.imageUrl) })),
    variants: isFashion(product) ? product.variants : [],
    productCouponCode: coupon?.code ?? null,
    productCouponLabel: coupon ? 'Bu kupon sadece bu üründe geçerlidir.' : null,
  };
}

/* ---------- reviews ---------- */

function reviewsFor(state, matches) {
  const seeded = seed.reviews
    .filter((review) => matches(review.productId))
    .map((review) => ({ ...review, createdAt: hoursAgo(review.ageHours) }));
  return [...state.reviews.filter((review) => matches(review.productId)), ...seeded];
}

function toReview(review) {
  return {
    id: review.id,
    userFullName: review.author,
    rating: review.rating,
    comment: review.comment,
    createdAt: review.createdAt,
  };
}

function summarize(reviews) {
  const total = reviews.reduce((sum, review) => sum + review.rating, 0);
  return {
    averageRating: reviews.length ? Math.round((total / reviews.length) * 10) / 10 : 0,
    reviewCount: reviews.length,
  };
}

function getProductReviews({ state, args: [slug] }) {
  const product = productsBySlug.get(slug);
  const reviews = reviewsFor(state, (id) => id === product?.id);
  return { ...summarize(reviews), reviews: reviews.map(toReview) };
}

function getStoreReviews({ state, args: [storeId] }) {
  const store = storesById.get(Number(storeId));
  if (!store) {
    throw new ApiError(404, 'Store not found');
  }
  const reviews = reviewsFor(state, (id) => productsById.get(id)?.storeId === store.id);
  return {
    storeId: store.id,
    storeName: store.name,
    ...summarize(reviews),
    reviews: reviews.map((review) => {
      const product = productsById.get(review.productId);
      return { ...toReview(review), productName: product.name, productSlug: product.slug };
    }),
  };
}

function createReview({ state, user, args: [slug], body }) {
  const product = requireProduct(productsBySlug.get(slug));
  if (state.reviews.some((r) => r.userEmail === user.email && r.productId === product.id)) {
    throw new ApiError(400, 'You have already reviewed this product');
  }
  const review = {
    id: takeId(state),
    productId: product.id,
    userEmail: user.email,
    author: user.fullName,
    rating: body.rating,
    comment: body.comment,
    createdAt: new Date().toISOString(),
  };
  state.reviews.unshift(review);
  return toReview(review);
}

/* ---------- recommendations ---------- */

function trackView({ state, args: [slug] }) {
  const product = requireProduct(productsBySlug.get(slug));
  state.extraViews[product.id] = (state.extraViews[product.id] || 0) + 1;
  state.recentViews = [product.id, ...state.recentViews].slice(0, 20);
  return null;
}

function recommend({ state, params }) {
  const limit = Number(params.limit) || 4;
  const current = productsBySlug.get(params.currentSlug);
  const popular = [...seed.products].sort((a, b) => viewsOf(state, b) - viewsOf(state, a));
  const viewed = new Set(state.recentViews);
  const viewedCategories = new Set(state.recentViews.map((id) => productsById.get(id)?.categoryId));

  // Same order as RecommendationService: same category, then recently viewed categories, then popular.
  const picked = new Set([
    ...popular.filter((p) => current && p.categoryId === current.categoryId),
    ...popular.filter((p) => viewedCategories.has(p.categoryId) && !viewed.has(p.id)),
    ...popular,
  ]);
  picked.delete(current);

  return [...picked].slice(0, limit).map((product) => ({
    id: product.id,
    name: product.name,
    slug: product.slug,
    price: money(product.priceCents),
    imageUrl: mainImage(product),
    categoryName: categoriesById.get(product.categoryId)?.name,
    storeName: storesById.get(product.storeId)?.name,
  }));
}

/* ---------- cart and coupons ---------- */

const cartOf = (state, user) => {
  state.carts[user.email] ??= [];
  return state.carts[user.email];
};

const cartTotalCents = (lines) => lines.reduce(
  (sum, line) => sum + productsById.get(line.productId).priceCents * line.quantity,
  0,
);

function toCart(state, user) {
  const lines = cartOf(state, user);
  return {
    id: user.id,
    items: lines.map((line) => {
      const product = productsById.get(line.productId);
      const variant = product.variants.find((v) => v.id === line.productVariantId);
      return {
        id: line.id,
        productId: product.id,
        productName: product.name,
        productSlug: product.slug,
        imageUrl: mainImage(product),
        productVariantId: variant?.id ?? null,
        variantType: variant?.variantType ?? null,
        variantValue: variant?.variantValue ?? null,
        unitPrice: money(product.priceCents),
        quantity: line.quantity,
        lineTotal: money(product.priceCents * line.quantity),
      };
    }),
    totalAmount: money(cartTotalCents(lines)),
  };
}

function checkCartStock(state, line, quantity) {
  const product = productsById.get(line.productId);
  const variant = product.variants.find((v) => v.id === line.productVariantId);
  if (quantity > (variant ? variant.stock : stockOf(state, product))) {
    throw new ApiError(400, 'Quantity exceeds stock');
  }
}

function addCartItem({ state, user, body }) {
  const product = requireProduct(productsById.get(body.productId));
  let variantId = null;
  if (isFashion(product)) {
    if (body.productVariantId == null) {
      throw new ApiError(400, 'Variant selection is required for fashion products');
    }
    if (!product.variants.some((v) => v.id === body.productVariantId)) {
      throw new ApiError(400, 'Product variant not found');
    }
    variantId = body.productVariantId;
  }

  const lines = cartOf(state, user);
  const existing = lines.find(
    (line) => line.productId === product.id && line.productVariantId === variantId,
  );
  const line = existing
    || { id: takeId(state), productId: product.id, productVariantId: variantId, quantity: 0 };
  checkCartStock(state, line, line.quantity + body.quantity);
  line.quantity += body.quantity;
  if (!existing) {
    lines.push(line);
  }
  return toCart(state, user);
}

function findCartLine(state, user, itemId) {
  const line = cartOf(state, user).find((candidate) => candidate.id === Number(itemId));
  if (!line) {
    throw new ApiError(404, 'Cart item not found');
  }
  return line;
}

function updateCartItem({ state, user, args: [itemId], body }) {
  const line = findCartLine(state, user, itemId);
  checkCartStock(state, line, body.quantity);
  line.quantity = body.quantity;
  return toCart(state, user);
}

function removeCartItem({ state, user, args: [itemId] }) {
  const line = findCartLine(state, user, itemId);
  state.carts[user.email] = cartOf(state, user).filter((candidate) => candidate !== line);
  return toCart(state, user);
}

function clearCart({ state, user }) {
  state.carts[user.email] = [];
  return toCart(state, user);
}

/** Returns the coupon and its discount for the given lines ({ productId, quantity }). */
function applyCoupon(code, totalCents, lines) {
  const coupon = seed.coupons.find((c) => c.code === code.trim().toUpperCase());
  if (!coupon) {
    throw new ApiError(404, 'Coupon not found');
  }
  if (coupon.minCents != null && totalCents < coupon.minCents) {
    throw new ApiError(400, 'Cart total is below coupon minimum amount');
  }

  const applicable = coupon.productId == null
    ? totalCents
    : cartTotalCents(lines.filter((line) => line.productId === coupon.productId));
  if (coupon.productId != null && applicable <= 0) {
    throw new ApiError(400, 'Coupon is valid only for a specific product in cart');
  }

  let discountCents = Math.round(coupon.discountValue * 100);
  if (coupon.discountType === 'PERCENT') {
    discountCents = Math.min(
      Math.round((applicable * coupon.discountValue) / 100),
      coupon.maxCents ?? Infinity,
    );
  }
  return { coupon, discountCents: Math.min(discountCents, applicable) };
}

function validateCoupon({ state, user, body }) {
  const lines = cartOf(state, user);
  const totalCents = cartTotalCents(lines);
  const { coupon, discountCents } = applyCoupon(body.code, totalCents, lines);
  return {
    code: coupon.code,
    discountType: coupon.discountType,
    discountValue: coupon.discountValue,
    discountAmount: money(discountCents),
    originalTotal: money(totalCents),
    finalTotal: money(totalCents - discountCents),
    productSlug: productsById.get(coupon.productId)?.slug ?? null,
    message: 'Coupon applied successfully',
  };
}

/* ---------- orders and payment ---------- */

function toOrderItem(id, product, quantity) {
  return {
    id,
    productId: product.id,
    productName: product.name,
    productSlug: product.slug,
    unitCents: product.priceCents,
    quantity,
    lineCents: product.priceCents * quantity,
  };
}

function toOrder(order) {
  return {
    id: order.id,
    status: order.status,
    paymentStatus: order.paymentStatus,
    shippingAddress: order.shippingAddress,
    totalAmount: money(order.totalCents),
    couponCode: order.couponCode,
    discountAmount: money(order.discountCents),
    createdAt: order.createdAt,
    items: order.items.map(({ unitCents, lineCents, ...item }) => ({
      ...item,
      unitPrice: money(unitCents),
      lineTotal: money(lineCents),
    })),
  };
}

const toAdminOrder = (order) => ({ ...toOrder(order), userEmail: order.userEmail });

function findOrder(state, orderId, userEmail = null) {
  const order = state.orders.find((candidate) => (
    candidate.id === Number(orderId) && (!userEmail || candidate.userEmail === userEmail)
  ));
  if (!order) {
    throw new ApiError(404, 'Order not found');
  }
  return order;
}

function createOrder({ state, user, body }) {
  const lines = cartOf(state, user);
  if (lines.length === 0) {
    throw new ApiError(400, 'Cart is empty');
  }
  const shippingAddress = body.savedAddressId != null
    ? findAddress(state, user, body.savedAddressId).fullAddress
    : body.shippingAddress?.trim();
  if (!shippingAddress) {
    throw new ApiError(400, 'Teslimat adresi veya kayıtlı adres seçilmeli');
  }

  const items = lines.map((line) => {
    const product = productsById.get(line.productId);
    if (line.quantity > stockOf(state, product)) {
      throw new ApiError(400, 'Quantity exceeds stock');
    }
    return toOrderItem(takeId(state), product, line.quantity);
  });
  const totalCents = cartTotalCents(lines);
  const applied = body.couponCode ? applyCoupon(body.couponCode, totalCents, lines) : null;
  const discountCents = applied?.discountCents ?? 0;

  const order = {
    id: takeId(state),
    userEmail: user.email,
    status: 'PAYMENT_PENDING',
    paymentStatus: 'PENDING',
    shippingAddress,
    totalCents: totalCents - discountCents,
    discountCents,
    couponCode: applied?.coupon.code ?? null,
    createdAt: new Date().toISOString(),
    items,
  };
  state.orders.unshift(order);
  return toOrder(order);
}

function startPayment({ state, user, args: [orderId] }) {
  const order = findOrder(state, orderId, user.email);
  if (order.status !== 'PAYMENT_PENDING') {
    throw new ApiError(400, 'Order is not waiting for payment');
  }
  const payment = {
    orderId: order.id,
    paymentId: state.payments[order.id]?.paymentId ?? takeId(state),
    status: 'PENDING',
    paymentPageUrl: `#/demo/payment/${order.id}`,
    price: money(order.totalCents),
  };
  state.payments[order.id] = payment;
  return payment;
}

function getPayment({ state, user, args: [orderId] }) {
  const payment = state.payments[orderId];
  if (!payment || findOrder(state, orderId).userEmail !== user.email) {
    throw new ApiError(404, 'Payment not found');
  }
  return payment;
}

/** Plays the part of the iyzico callback (PaymentService.handleCallback). */
function completePayment(context) {
  const { state, user, body } = context;
  const payment = getPayment(context);
  const order = findOrder(state, payment.orderId, user.email);
  if (order.status !== 'PAYMENT_PENDING') {
    throw new ApiError(400, 'Order is not waiting for payment');
  }

  const enoughStock = order.items.every(
    (item) => item.quantity <= stockOf(state, productsById.get(item.productId)),
  );
  if (body.approved && enoughStock) {
    order.items.forEach((item) => {
      state.soldStock[item.productId] = (state.soldStock[item.productId] || 0) + item.quantity;
    });
    state.carts[user.email] = [];
    payment.status = 'SUCCESS';
    order.status = 'PAID';
  } else {
    payment.status = 'FAILED';
    order.status = 'FAILED';
  }
  order.paymentStatus = payment.status;
  return toOrder(order);
}

const ADMIN_TRANSITIONS = {
  PAYMENT_PENDING: ['CANCELLED'],
  PAID: ['SHIPPED', 'CANCELLED'],
  SHIPPED: ['DELIVERED', 'CANCELLED'],
};

function updateOrderStatus({ state, args: [orderId], body }) {
  const order = findOrder(state, orderId);
  if (!ADMIN_TRANSITIONS[order.status]?.includes(body.status)) {
    throw new ApiError(400, `Cannot transition order from ${order.status} to ${body.status}`);
  }
  order.status = body.status;
  return toAdminOrder(order);
}

/* ---------- addresses ---------- */

const addressesOf = (state, user) => state.addresses
  .filter((address) => address.userEmail === user.email)
  .sort((a, b) => Number(b.defaultAddress) - Number(a.defaultAddress) || b.id - a.id);

const toAddress = ({ userEmail, ...address }) => address;

function findAddress(state, user, addressId) {
  const address = addressesOf(state, user).find((a) => a.id === Number(addressId));
  if (!address) {
    throw new ApiError(404, 'Address not found');
  }
  return address;
}

function makeDefault(state, user, address) {
  addressesOf(state, user).forEach((candidate) => {
    candidate.defaultAddress = candidate === address;
  });
}

function createAddress({ state, user, body }) {
  const address = {
    id: takeId(state),
    userEmail: user.email,
    label: body.label.trim(),
    fullAddress: body.fullAddress.trim(),
    defaultAddress: false,
  };
  const isFirst = addressesOf(state, user).length === 0;
  state.addresses.push(address);
  if (body.defaultAddress || isFirst) {
    makeDefault(state, user, address);
  }
  return toAddress(address);
}

function updateAddress({ state, user, args: [addressId], body }) {
  const address = findAddress(state, user, addressId);
  address.label = body.label.trim();
  address.fullAddress = body.fullAddress.trim();
  if (body.defaultAddress) {
    makeDefault(state, user, address);
  }
  return toAddress(address);
}

function deleteAddress({ state, user, args: [addressId] }) {
  const address = findAddress(state, user, addressId);
  state.addresses = state.addresses.filter((candidate) => candidate !== address);
  const [next] = addressesOf(state, user);
  if (address.defaultAddress && next) {
    next.defaultAddress = true;
  }
  return null;
}

function setDefaultAddress({ state, user, args: [addressId] }) {
  const address = findAddress(state, user, addressId);
  makeDefault(state, user, address);
  return toAddress(address);
}

/* ---------- auth ---------- */

/** The demo has no passwords or e-mailed codes: the "verification id" is just the chosen role. */
function login({ body }) {
  const user = DEMO_USERS[body.verificationId];
  if (!user) {
    throw new ApiError(400, 'Bu demoda yalnızca hazır hesaplarla giriş yapılabilir.');
  }
  return { token: `demo-${body.verificationId}`, user };
}

/* ---------- routing ---------- */

const PUBLIC = null;
const ANY_USER = 'USER';
const ADMIN = 'ADMIN';

const ROUTES = [
  ['get', '/api/categories', PUBLIC, () => seed.categories],
  ['get', '/api/products', PUBLIC, listProducts],
  ['get', '/api/products/:slug', PUBLIC, getProduct],
  ['get', '/api/products/:slug/reviews', PUBLIC, getProductReviews],
  ['post', '/api/products/:slug/reviews', ANY_USER, createReview],
  ['get', '/api/stores/:id/reviews', PUBLIC, getStoreReviews],
  ['post', '/api/recommendations/views/:slug', PUBLIC, trackView],
  ['get', '/api/recommendations', PUBLIC, recommend],
  ['post', '/api/auth/verify-login', PUBLIC, login],
  ['get', '/api/auth/me', ANY_USER, ({ user }) => user],
  ['get', '/api/cart', ANY_USER, ({ state, user }) => toCart(state, user)],
  ['post', '/api/cart/items', ANY_USER, addCartItem],
  ['delete', '/api/cart/items', ANY_USER, clearCart],
  ['put', '/api/cart/items/:id', ANY_USER, updateCartItem],
  ['delete', '/api/cart/items/:id', ANY_USER, removeCartItem],
  ['post', '/api/coupons/validate', ANY_USER, validateCoupon],
  ['get', '/api/orders', ANY_USER, ({ state, user }) => (
    state.orders.filter((order) => order.userEmail === user.email).map(toOrder)
  )],
  ['post', '/api/orders', ANY_USER, createOrder],
  ['get', '/api/orders/:id', ANY_USER, ({ state, user, args }) => (
    toOrder(findOrder(state, args[0], user.email))
  )],
  ['post', '/api/payments/orders/:id/checkout', ANY_USER, startPayment],
  ['get', '/api/payments/orders/:id', ANY_USER, getPayment],
  ['post', '/api/demo/payments/:id/complete', ANY_USER, completePayment],
  ['get', '/api/me/addresses', ANY_USER, ({ state, user }) => addressesOf(state, user).map(toAddress)],
  ['post', '/api/me/addresses', ANY_USER, createAddress],
  ['put', '/api/me/addresses/:id', ANY_USER, updateAddress],
  ['delete', '/api/me/addresses/:id', ANY_USER, deleteAddress],
  ['put', '/api/me/addresses/:id/default', ANY_USER, setDefaultAddress],
  ['get', '/api/me/payment-cards', ANY_USER, () => []],
  ['get', '/api/admin/orders', ADMIN, ({ state }) => state.orders.map(toAdminOrder)],
  ['get', '/api/admin/orders/:id', ADMIN, ({ state, args }) => toAdminOrder(findOrder(state, args[0]))],
  ['put', '/api/admin/orders/:id/status', ADMIN, updateOrderStatus],
].map(([method, path, access, handler]) => ({
  method,
  pattern: new RegExp(`^${path.replace(/:\w+/g, '([^/]+)')}$`),
  access,
  handler,
}));

export function handleRequest({ method, path, params = {}, body = {}, token = null }) {
  const route = ROUTES.find((r) => r.method === method && r.pattern.test(path));
  if (!route) {
    throw new ApiError(404, 'Bu özellik demoda kapalı.');
  }

  const user = DEMO_USERS[token?.replace(/^demo-/, '')] ?? null;
  if (route.access && !user) {
    throw new ApiError(401, 'Unauthorized');
  }
  if (route.access === ADMIN && user.role !== 'ADMIN') {
    throw new ApiError(403, 'Forbidden');
  }

  const state = loadState();
  const args = path.match(route.pattern).slice(1).map(decodeURIComponent);
  const result = route.handler({ state, user, args, params, body });
  saveState(state);
  return result;
}
