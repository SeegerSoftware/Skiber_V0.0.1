import { ReactNode } from 'react';
import { Mountain, User, LogOut, Calendar, DollarSign, Search, Home, Info } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useRouter } from './Router';

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const { user, profile, signOut } = useAuth();
  const { navigate, currentRoute } = useRouter();

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <button
              onClick={() => navigate('/')}
              className="flex items-center space-x-2 text-2xl font-bold text-blue-600 hover:text-blue-700"
            >
              <Mountain className="w-8 h-8" />
              <span>Skiber</span>
            </button>

            <div className="flex items-center space-x-4">
              {user && profile ? (
                <>
                  <button
                    onClick={() => navigate('/')}
                    className={`flex items-center space-x-1 px-3 py-2 rounded-md text-sm font-medium ${
                      currentRoute === '/' ? 'bg-blue-50 text-blue-700' : 'text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    <Home className="w-4 h-4" />
                    <span>Accueil</span>
                  </button>

                  {profile.role === 'client' && (
                    <button
                      onClick={() => navigate('/search')}
                      className={`flex items-center space-x-1 px-3 py-2 rounded-md text-sm font-medium ${
                        currentRoute === '/search' ? 'bg-blue-50 text-blue-700' : 'text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      <Search className="w-4 h-4" />
                      <span>Réserver</span>
                    </button>
                  )}

                  {profile.role === 'moniteur' && (
                    <>
                      <button
                        onClick={() => navigate('/dashboard')}
                        className={`flex items-center space-x-1 px-3 py-2 rounded-md text-sm font-medium ${
                          currentRoute === '/dashboard' ? 'bg-blue-50 text-blue-700' : 'text-gray-700 hover:bg-gray-50'
                        }`}
                      >
                        <Calendar className="w-4 h-4" />
                        <span>Dashboard</span>
                      </button>

                      <button
                        onClick={() => navigate('/revenue')}
                        className={`flex items-center space-x-1 px-3 py-2 rounded-md text-sm font-medium ${
                          currentRoute === '/revenue' ? 'bg-blue-50 text-blue-700' : 'text-gray-700 hover:bg-gray-50'
                        }`}
                      >
                        <DollarSign className="w-4 h-4" />
                        <span>Revenus</span>
                      </button>
                    </>
                  )}

                  <button
                    onClick={() => navigate('/about')}
                    className={`flex items-center space-x-1 px-3 py-2 rounded-md text-sm font-medium ${
                      currentRoute === '/about' ? 'bg-blue-50 text-blue-700' : 'text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    <Info className="w-4 h-4" />
                    <span>À propos</span>
                  </button>

                  <button
                    onClick={() => navigate('/profile')}
                    className={`flex items-center space-x-1 px-3 py-2 rounded-md text-sm font-medium ${
                      currentRoute === '/profile' ? 'bg-blue-50 text-blue-700' : 'text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    <User className="w-4 h-4" />
                    <span>{profile.first_name}</span>
                  </button>

                  <button
                    onClick={handleSignOut}
                    className="flex items-center space-x-1 px-3 py-2 rounded-md text-sm font-medium text-red-600 hover:bg-red-50"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Déconnexion</span>
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={() => navigate('/search')}
                    className={`flex items-center space-x-1 px-3 py-2 rounded-md text-sm font-medium ${
                      currentRoute === '/search' ? 'bg-blue-50 text-blue-700' : 'text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    <Search className="w-4 h-4" />
                    <span>Réserver</span>
                  </button>
                  <button
                    onClick={() => navigate('/about')}
                    className={`px-3 py-2 rounded-md text-sm font-medium ${
                      currentRoute === '/about' ? 'bg-blue-50 text-blue-700' : 'text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    À propos
                  </button>
                  <button
                    onClick={() => navigate('/login')}
                    className="px-4 py-2 rounded-md text-sm font-medium text-blue-600 hover:bg-blue-50"
                  >
                    Connexion
                  </button>
                  <button
                    onClick={() => navigate('/register')}
                    className="px-4 py-2 rounded-md text-sm font-medium bg-blue-600 text-white hover:bg-blue-700"
                  >
                    Inscription
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>

      <main>{children}</main>

      <footer className="bg-white border-t border-gray-200 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-2">
              <Mountain className="w-6 h-6 text-blue-600" />
              <span className="text-lg font-bold text-gray-900">Skiber</span>
            </div>
            <p className="text-sm text-gray-500">
              © 2024 Skiber. Plateforme suisse de réservation de moniteurs.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
