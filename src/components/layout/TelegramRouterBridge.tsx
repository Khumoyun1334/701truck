import { useLocation, useNavigate } from 'react-router-dom';
import { useTelegramBackButton } from '../../hooks/useTelegramButtons';

const ROOT_TABS = ['/', '/menu', '/cart', '/orders', '/profile'];

/** Shows Telegram's native BackButton on every screen except the five root tabs. */
export function TelegramRouterBridge() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const isRoot = ROOT_TABS.includes(pathname);
  useTelegramBackButton(!isRoot, () => {
    if (window.history.length > 1) navigate(-1);
    else navigate('/');
  });
  return null;
}
