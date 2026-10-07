import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const Index = () => {
  const navigate = useNavigate();
  useEffect(() => {
    const session = localStorage.getItem('rydex_admin_session');
    if (session) {
      navigate('/dashboard');
    } else {
      navigate('/login');
    }
  }, [navigate]);
  return null;
};

export default Index;
