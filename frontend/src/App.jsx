import { Route, Routes } from 'react-router-dom';
import AppHeader from './components/AppHeader.jsx';
import ScrollToTop from './components/ScrollToTop.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import AdminRoute from './components/AdminRoute.jsx';
import ProductDetailPage from './pages/ProductDetailPage.jsx';
import ProductListPage from './pages/ProductListPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import VerifyLoginPage from './pages/VerifyLoginPage.jsx';
import CartPage from './pages/CartPage.jsx';
import AdminOrdersPage from './pages/AdminOrdersPage.jsx';
import StoreReviewsPage from './pages/StoreReviewsPage.jsx';
import AccountAddressesPage from './pages/AccountAddressesPage.jsx';
import AccountCardsPage from './pages/AccountCardsPage.jsx';
import AccountOrdersPage from './pages/AccountOrdersPage.jsx';
import { ToastProvider } from './context/ToastContext.jsx';
import DemoBanner from './demo/DemoBanner.jsx';
import DemoCardsPage from './demo/DemoCardsPage.jsx';
import DemoLoginPage from './demo/DemoLoginPage.jsx';
import DemoPaymentPage from './demo/DemoPaymentPage.jsx';
import { IS_DEMO } from './demo/demoMode';

export default function App() {
  return (
    <ToastProvider>
      <ScrollToTop />
      {IS_DEMO && <DemoBanner />}
      <AppHeader />
      <Routes>
        <Route path="/" element={<ProductListPage />} />
        <Route path="/products" element={<ProductListPage />} />
        <Route path="/stores/:storeId" element={<StoreReviewsPage />} />
        <Route path="/products/:slug" element={<ProductDetailPage />} />
        <Route path="/register" element={IS_DEMO ? <DemoLoginPage /> : <RegisterPage />} />
        <Route path="/login" element={IS_DEMO ? <DemoLoginPage /> : <LoginPage />} />
        <Route path="/verify-login" element={IS_DEMO ? <DemoLoginPage /> : <VerifyLoginPage />} />
        {IS_DEMO && (
          <Route
            path="/demo/payment/:orderId"
            element={(
              <ProtectedRoute>
                <DemoPaymentPage />
              </ProtectedRoute>
            )}
          />
        )}
        <Route
          path="/cart"
          element={(
            <ProtectedRoute>
              <CartPage />
            </ProtectedRoute>
          )}
        />
        <Route
          path="/account/orders"
          element={(
            <ProtectedRoute>
              <AccountOrdersPage />
            </ProtectedRoute>
          )}
        />
        <Route
          path="/account/addresses"
          element={(
            <ProtectedRoute>
              <AccountAddressesPage />
            </ProtectedRoute>
          )}
        />
        <Route
          path="/account/cards"
          element={(
            <ProtectedRoute>
              {IS_DEMO ? <DemoCardsPage /> : <AccountCardsPage />}
            </ProtectedRoute>
          )}
        />
        <Route
          path="/admin/orders"
          element={(
            <AdminRoute>
              <AdminOrdersPage />
            </AdminRoute>
          )}
        />
      </Routes>
    </ToastProvider>
  );
}

