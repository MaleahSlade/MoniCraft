import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function OwnerRoute() {
  const { isOwner, loading } = useAuth();

  if (loading) return <p>Loading...</p>;

  return isOwner ? <Outlet /> : <Navigate to="/" replace />;
}