import { useState, useEffect } from 'react';
import { Search as SearchIcon, MapPin, Calendar, Clock, User, Filter } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useRouter } from '../components/Router';
import { supabase } from '../lib/supabase';
import { OfferWithInstructor } from '../types/database';

const STATIONS = [
  // Valais
  'Verbier',
  'Crans-Montana',
  'Nendaz',
  'Veysonnaz',
  'Thyon 2000',
  'Anzère',
  'Ovronnaz',
  'La Tzoumaz',
  'Champéry',
  'Les Crosets',
  'Morgins',
  'Champoussin',
  'Grimentz',
  'Zinal',
  'Vercorin',
  'Evolène',
  'Arolla',
  'Les Marécottes',
  'Torgon',
 
  // Vaud
  'Les Diablerets',
  'Villars-sur-Ollon',
  'Leysin',
];

export function Search() {
  const { user } = useAuth();
  const { navigate } = useRouter();

  const [offers, setOffers] = useState<OfferWithInstructor[]>([]);
  const [filteredOffers, setFilteredOffers] = useState<OfferWithInstructor[]>([]);
  const [loading, setLoading] = useState(true);

  const [stationFilter, setStationFilter] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [sportFilter, setSportFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [levelFilter, setLevelFilter] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    fetchOffers();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [offers, stationFilter, dateFilter, sportFilter, typeFilter, levelFilter]);

  const fetchOffers = async () => {
    const { data, error } = await supabase
      .from('offers')
      .select(`
        *,
        instructor:profiles!offers_instructor_id_fkey(*)
      `)
      .eq('status', 'libre')
      .gte('date', new Date().toISOString().split('T')[0])
      .order('date', { ascending: true })
      .order('start_time', { ascending: true });

    if (!error && data) {
      setOffers(data as unknown as OfferWithInstructor[]);
    }
    setLoading(false);
  };

  const applyFilters = () => {
    let filtered = [...offers];

    if (stationFilter) {
      filtered = filtered.filter((o) => o.station === stationFilter);
    }

    if (dateFilter) {
      filtered = filtered.filter((o) => o.date === dateFilter);
    }

    if (sportFilter) {
      filtered = filtered.filter((o) => o.sport === sportFilter);
    }

    if (typeFilter) {
      filtered = filtered.filter((o) => o.type === typeFilter);
    }

    if (levelFilter) {
      filtered = filtered.filter((o) => o.level === levelFilter);
    }

    setFilteredOffers(filtered);
  };

  const clearFilters = () => {
    setStationFilter('');
    setDateFilter('');
    setSportFilter('');
    setTypeFilter('');
    setLevelFilter('');
  };

  const handleReserve = (offerId: string) => {
    if (!user) {
      navigate('/login');
      return;
    }
    navigate(`/payment?offer=${offerId}`);
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('fr-CH', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  const formatTime = (timeStr: string) => {
    return timeStr.slice(0, 5);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Réserver un cours</h1>
          <p className="text-gray-600 mt-2">Trouvez le moniteur parfait pour votre niveau</p>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2">
              <Filter className="w-5 h-5 text-gray-600" />
              <h2 className="text-lg font-semibold text-gray-900">Filtres</h2>
            </div>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="px-4 py-2 text-sm font-medium text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
            >
              {showFilters ? 'Masquer' : 'Afficher'} les filtres
            </button>
          </div>

          {showFilters && (
            <div className="space-y-4">
              <div className="grid md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Station</label>
                  <select
                    value={stationFilter}
                    onChange={(e) => setStationFilter(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">Toutes les stations</option>
                    {STATIONS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Date</label>
                  <input
                    type="date"
                    value={dateFilter}
                    onChange={(e) => setDateFilter(e.target.value)}
                    min={new Date().toISOString().split('T')[0]}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Sport</label>
                  <select
                    value={sportFilter}
                    onChange={(e) => setSportFilter(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">Tous</option>
                    <option value="ski">Ski</option>
                    <option value="snowboard">Snowboard</option>
                  </select>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Type</label>
                  <select
                    value={typeFilter}
                    onChange={(e) => setTypeFilter(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">Tous</option>
                    <option value="prive">Privé</option>
                    <option value="collectif">Collectif</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Niveau</label>
                  <select
                    value={levelFilter}
                    onChange={(e) => setLevelFilter(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">Tous niveaux</option>
                    <option value="debutant">Débutant</option>
                    <option value="intermediaire">Intermédiaire</option>
                    <option value="avance">Avancé</option>
                    <option value="expert">Expert</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  onClick={clearFilters}
                  className="px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50 rounded-lg transition-colors"
                >
                  Réinitialiser les filtres
                </button>
              </div>
            </div>
          )}
        </div>

        {loading ? (
          <div className="bg-white rounded-lg shadow-md p-8 text-center">
            <p className="text-gray-600">Chargement des offres...</p>
          </div>
        ) : filteredOffers.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredOffers.map((offer) => (
              <div key={offer.id} className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow">
                <div className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-xl font-semibold text-gray-900 mb-1">
                        {offer.sport === 'ski' ? 'Ski' : 'Snowboard'}
                      </h3>
                      <p className="text-sm text-gray-600">
                        {offer.type === 'prive' ? 'Cours privé' : 'Cours collectif'}
                      </p>
                    </div>
                    <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
                      {offer.level}
                    </span>
                  </div>

                  <div className="space-y-2 mb-4">
                    {offer.instructor && (
                      <div className="flex items-center space-x-2 text-sm text-gray-600">
                        <User className="w-4 h-4" />
                        <span>
                          {offer.instructor.first_name} {offer.instructor.last_name}
                        </span>
                      </div>
                    )}
                    <div className="flex items-center space-x-2 text-sm text-gray-600">
                      <MapPin className="w-4 h-4" />
                      <span>{offer.station}</span>
                    </div>
                    <div className="flex items-center space-x-2 text-sm text-gray-600">
                      <Calendar className="w-4 h-4" />
                      <span>{formatDate(offer.date)}</span>
                    </div>
                    <div className="flex items-center space-x-2 text-sm text-gray-600">
                      <Clock className="w-4 h-4" />
                      <span>
                        {formatTime(offer.start_time)} - {formatTime(offer.end_time)}
                      </span>
                    </div>
                  </div>

                  <div className="pt-4 border-t flex items-center justify-between">
                    <div>
                      <span className="text-2xl font-bold text-gray-900">{offer.price.toFixed(2)}</span>
                      <span className="text-gray-600 ml-1">CHF</span>
                    </div>
                    <button
                      onClick={() => handleReserve(offer.id)}
                      className="px-6 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors"
                    >
                      Réserver
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-md p-8 text-center">
            <SearchIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Aucune offre trouvée</h3>
            <p className="text-gray-600 mb-4">Essayez de modifier vos filtres de recherche</p>
            <button
              onClick={clearFilters}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors"
            >
              Réinitialiser les filtres
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
