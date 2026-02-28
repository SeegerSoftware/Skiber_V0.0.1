import { Search, Calendar, CreditCard, Mountain, Users, Award } from 'lucide-react';
import { useRouter } from '../components/Router';
import { useAuth } from '../contexts/AuthContext';

export function Home() {
  const { navigate } = useRouter();
  const { user, profile } = useAuth();

  const handleReserverClick = () => {
    if (user && profile?.role === 'client') {
      navigate('/search');
    } else {
      navigate('/register');
    }
  };

  const handleDevenirMoniteurClick = () => {
    navigate('/register');
  };

  return (
    <div className="min-h-screen">
      <section className="bg-gradient-to-br from-blue-600 via-blue-700 to-cyan-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="text-center">
            <h1 className="text-5xl md:text-6xl font-bold mb-6 leading-tight">
              Réservez votre moniteur<br />en quelques clics
            </h1>
            <p className="text-xl md:text-2xl mb-8 text-blue-100 max-w-3xl mx-auto">
              La première plateforme suisse pour réserver facilement des cours de ski et snowboard avec des moniteurs indépendants
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <button
                onClick={handleReserverClick}
                className="px-8 py-4 bg-white text-blue-600 rounded-lg font-semibold text-lg hover:bg-blue-50 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
              >
                Réserver maintenant
              </button>
              <button
                onClick={handleDevenirMoniteurClick}
                className="px-8 py-4 bg-transparent border-2 border-white text-white rounded-lg font-semibold text-lg hover:bg-white hover:text-blue-600 transition-all"
              >
                Devenir moniteur
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center mb-12 text-gray-900">
            Comment ça marche ?
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mb-4">
                <Search className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="text-xl font-semibold mb-3 text-gray-900">1. Trouvez votre moniteur</h3>
              <p className="text-gray-600">
                Choisissez votre station, votre date et filtrez selon vos besoins : niveau, sport, type de cours
              </p>
            </div>

            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mb-4">
                <Calendar className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="text-xl font-semibold mb-3 text-gray-900">2. Sélectionnez un créneau</h3>
              <p className="text-gray-600">
                Consultez les créneaux disponibles et choisissez celui qui vous convient le mieux
              </p>
            </div>

            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mb-4">
                <CreditCard className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="text-xl font-semibold mb-3 text-gray-900">3. Payez et profitez</h3>
              <p className="text-gray-600">
                Paiement sécurisé en ligne, confirmation instantanée. Rendez-vous directement sur les pistes !
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center mb-12 text-gray-900">
            Pourquoi choisir Skiber ?
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-white p-6 rounded-lg shadow-sm">
              <Mountain className="w-12 h-12 text-blue-600 mb-4" />
              <h3 className="text-xl font-semibold mb-3 text-gray-900">Toutes les stations suisses</h3>
              <p className="text-gray-600">
                Accédez à des moniteurs dans toutes les stations de ski de Suisse
              </p>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-sm">
              <Users className="w-12 h-12 text-blue-600 mb-4" />
              <h3 className="text-xl font-semibold mb-3 text-gray-900">Cours sur mesure</h3>
              <p className="text-gray-600">
                Choisissez entre cours privés ou collectifs, adaptés à tous les niveaux
              </p>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-sm">
              <Award className="w-12 h-12 text-blue-600 mb-4" />
              <h3 className="text-xl font-semibold mb-3 text-gray-900">Moniteurs qualifiés</h3>
              <p className="text-gray-600">
                Tous nos moniteurs sont des professionnels indépendants expérimentés
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 bg-blue-600 text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold mb-6">
            Vous êtes moniteur de ski ou snowboard ?
          </h2>
          <p className="text-xl mb-8 text-blue-100">
            Rejoignez Skiber et gérez vos réservations en toute simplicité. Publiez vos disponibilités, recevez des réservations et suivez vos revenus.
          </p>
          <button
            onClick={handleDevenirMoniteurClick}
            className="px-8 py-4 bg-white text-blue-600 rounded-lg font-semibold text-lg hover:bg-blue-50 transition-all shadow-lg"
          >
            Devenir moniteur partenaire
          </button>
        </div>
      </section>
    </div>
  );
}
