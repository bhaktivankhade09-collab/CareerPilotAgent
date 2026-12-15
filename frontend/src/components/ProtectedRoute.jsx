import { Navigate, useLocation } from 'react-router-dom';
import { useCareerPilot } from '../context/CareerPilotContext';

export default function ProtectedRoute({ children }) {
  const { authUser, authLoading } = useCareerPilot();
  const location = useLocation();

  if (authLoading) {
    return (
      <div className="min-h-screen bg-surface text-on-surface flex items-center justify-center p-gutter-lg">
        <div className="flex flex-col items-center gap-gutter-md">
          <div className="w-8 h-8 rounded border-2 border-primary border-t-transparent animate-spin" />
          <p className="font-body text-body-sm text-on-surface-variant">
            Verifying your student session...
          </p>
        </div>
      </div>
    );
  }

  if (!authUser) {
    return <Navigate to="/sign-in" state={{ from: location }} replace />;
  }

  return children;
}
