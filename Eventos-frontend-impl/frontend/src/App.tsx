import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import CreateEventPage from './pages/CreateEventPage';

// Simple Dashboard Placeholder
const Dashboard = () => {
    return <div>Dashboard Content (See Plan for full implementation)</div>;
};

// Protected Route Component
const ProtectedRoute = ({ children, allowedRoles }: { children: React.JSX.Element, allowedRoles: string[] }) => {
    const { role } = useAuth();
    if (!allowedRoles.includes(role)) {
        return <div>Access Denied. You need to be {allowedRoles.join(' or ')}.</div>;
    }
    return children;
};

const queryClient = new QueryClient();

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Layout />}>
              <Route index element={<Dashboard />} />
              <Route
                path="crear-evento"
                element={
                    <ProtectedRoute allowedRoles={['ADMIN', 'ORGANIZER']}>
                        <CreateEventPage />
                    </ProtectedRoute>
                }
              />
            </Route>
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
