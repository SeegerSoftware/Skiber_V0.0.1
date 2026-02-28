import { AuthProvider } from './contexts/AuthContext';
import { RouterProvider, useRouter } from './components/Router';
import { Layout } from './components/Layout';
import { Home } from './pages/Home';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { Profile } from './pages/Profile';
import { InstructorDashboard } from './pages/InstructorDashboard';
import { CreateOffer } from './pages/CreateOffer';
import { Calendar } from './pages/Calendar';
import { Search } from './pages/Search';
import { Payment } from './pages/Payment';
import { Revenue } from './pages/Revenue';
import { About } from './pages/About';

function AppContent() {
  const { currentRoute } = useRouter();

  const renderPage = () => {
    if (currentRoute.startsWith('/payment')) {
      return <Payment />;
    }

    switch (currentRoute) {
      case '/':
        return <Home />;
      case '/login':
        return <Login />;
      case '/register':
        return <Register />;
      case '/profile':
        return <Profile />;
      case '/dashboard':
        return <InstructorDashboard />;
      case '/create-offer':
        return <CreateOffer />;
      case '/calendar':
        return <Calendar />;
      case '/search':
        return <Search />;
      case '/revenue':
        return <Revenue />;
      case '/about':
        return <About />;
      default:
        return <Home />;
    }
  };

  return <Layout>{renderPage()}</Layout>;
}

function App() {
  return (
    <AuthProvider>
      <RouterProvider>
        <AppContent />
      </RouterProvider>
    </AuthProvider>
  );
}

export default App;
