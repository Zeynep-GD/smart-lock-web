import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function ProtectedRoute({ children }) {
  const { user } = useAuth(); // Kullanıcıyı kontrol et

  // Eğer giriş yapmış kullanıcı yoksa Login sayfasına yönlendir
  if (!user) {
    return <Navigate to="/" replace />;
  }

  // Eğer kullanıcı varsa gitmek istediği sayfayı (children) ona göster
  return children;
}

export default ProtectedRoute;