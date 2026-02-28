import { useEffect } from 'react';
import { Plus, Calendar as CalendarIcon, DollarSign } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useRouter } from '../components/Router';

export function InstructorDashboard() {
  const { profile, user } = useAuth();
  const { navigate } = useRouter();

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }

    if (profile?.role !== 'moniteur') {
      navigate('/');
    }
  }, [user, profile]);

  if (!profile || profile.role !== 'moniteur') {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Espace Moniteur</h1>
          <p className="text-gray-600 mt-2">
            Gérez vos offres, votre calendrier et suivez vos revenus
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          <button
            onClick={() => navigate('/create-offer')}
            className="bg-white rounded-lg shadow-md p-8 hover:shadow-lg transition-shadow text-left group"
          >
            <div className="w-14 h-14 bg-blue-100 rounded-lg flex items-center justify-center mb-4 group-hover:bg-blue-200 transition-colors">
              <Plus className="w-7 h-7 text-blue-600" />
            </div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">Publier une offre</h2>
            <p className="text-gray-600">
              Créez un nouveau créneau disponible pour vos clients
            </p>
          </button>

          <button
            onClick={() => navigate('/calendar')}
            className="bg-white rounded-lg shadow-md p-8 hover:shadow-lg transition-shadow text-left group"
          >
            <div className="w-14 h-14 bg-green-100 rounded-lg flex items-center justify-center mb-4 group-hover:bg-green-200 transition-colors">
              <CalendarIcon className="w-7 h-7 text-green-600" />
            </div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">Gérer mon calendrier</h2>
            <p className="text-gray-600">
              Consultez et gérez vos disponibilités et réservations
            </p>
          </button>

          <button
            onClick={() => navigate('/revenue')}
            className="bg-white rounded-lg shadow-md p-8 hover:shadow-lg transition-shadow text-left group"
          >
            <div className="w-14 h-14 bg-cyan-100 rounded-lg flex items-center justify-center mb-4 group-hover:bg-cyan-200 transition-colors">
              <DollarSign className="w-7 h-7 text-cyan-600" />
            </div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">Voir mes revenus</h2>
            <p className="text-gray-600">
              Consultez vos gains et l'historique de vos transactions
            </p>
          </button>
        </div>

        <div className="mt-12 bg-blue-50 border border-blue-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-blue-900 mb-2">
            Conseils pour optimiser vos réservations
          </h3>
          <ul className="space-y-2 text-blue-800">
            <li className="flex items-start">
              <span className="mr-2">•</span>
              <span>Publiez vos créneaux à l'avance pour maximiser vos chances de réservation</span>
            </li>
            <li className="flex items-start">
              <span className="mr-2">•</span>
              <span>Proposez des cours adaptés à différents niveaux pour élargir votre clientèle</span>
            </li>
            <li className="flex items-start">
              <span className="mr-2">•</span>
              <span>Mettez régulièrement à jour votre calendrier pour refléter votre disponibilité</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
