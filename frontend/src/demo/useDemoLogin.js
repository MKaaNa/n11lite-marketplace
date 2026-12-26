import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const LANDING_PAGES = { customer: '/products', admin: '/admin/orders' };

/** One-click sign-in with one of the ready-made demo accounts. */
export function useDemoLogin() {
  const { verifyLoginCode } = useAuth();
  const navigate = useNavigate();

  return async function loginAs(role) {
    await verifyLoginCode({ verificationId: role });
    navigate(LANDING_PAGES[role]);
  };
}
