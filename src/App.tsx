import { useEffect, useState } from 'react';
import CustomerApp from './CustomerApp';
import AdminApp from './AdminApp';

export default function App() {
  const [isAdminRoute, setIsAdminRoute] = useState(() => {
    return window.location.pathname.startsWith('/admin');
  });

  useEffect(() => {
    // Listen for custom address history state or page changes
    const checkPath = () => {
      setIsAdminRoute(window.location.pathname.startsWith('/admin'));
    };

    window.addEventListener('popstate', checkPath);
    return () => {
      window.removeEventListener('popstate', checkPath);
    };
  }, []);

  if (isAdminRoute) {
    return <AdminApp />;
  }

  return <CustomerApp />;
}
