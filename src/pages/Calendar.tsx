import { useState, useEffect } from 'react';
import { Calendar as CalendarIcon, Clock, MapPin, Trash2, Users } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useRouter } from '../components/Router';
import { supabase } from '../lib/supabase';
import { Offer, BookingWithDetails } from '../types/database';

export function Calendar() {
  const { profile, user } = useAuth();
  const { navigate } = useRouter();
  const [offers, setOffers] = useState<Offer[]>([]);
  const [bookings, setBookings] = useState<BookingWithDetails[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }

    if (profile?.role !== 'moniteur') {
      navigate('/');
      return;
    }

    fetchData();
  }, [user, profile]);

  const fetchData = async () => {
    if (!user) return;

    const [offersResult, bookingsResult] = await Promise.all([
      supabase
        .from('offers')
        .select('*')
        .eq('instructor_id', user.id)
        .order('date', { ascending: true })
        .order('start_time', { ascending: true }),
      supabase
        .from('bookings')
        .select(`
          *,
          offer:offers(*),
          client:profiles!bookings_client_id_fkey(*)
        `)
        .eq('instructor_id', user.id)
        .eq('status', 'confirmee')
        .order('created_at', { ascending: false }),
    ]);

    if (!offersResult.error && offersResult.data) {
      setOffers(offersResult.data as Offer[]);
    }

    if (!bookingsResult.error && bookingsResult.data) {
      setBookings(bookingsResult.data as unknown as BookingWithDetails[]);
    }

    setLoading(false);
  };

  const handleDeleteOffer = async (offerId: string) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer ce créneau ?')) {
      return;
    }

    const { error } = await supabase.from('offers').delete().eq('id', offerId);

    if (!error) {
      setOffers(offers.filter((o) => o.id !== offerId));
    }
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('fr-CH', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  };

  const formatTime = (timeStr: string) => {
    return timeStr.slice(0, 5);
  };

  const getStatusBadge = (status: string) => {
    const badges = {
      libre: { bg: 'bg-green-100', text: 'text-green-800', label: 'Libre' },
      reserve: { bg: 'bg-blue-100', text: 'text-blue-800', label: 'Réservé' },
      annule: { bg: 'bg-red-100', text: 'text-red-800', label: 'Annulé' },
    };
    const badge = badges[status as keyof typeof badges] || badges.libre;
    return (
      <span className={`px-3 py-1 rounded-full text-sm font-medium ${badge.bg} ${badge.text}`}>
        {badge.label}
      </span>
    );
  };

  if (!profile || profile.role !== 'moniteur') {
    return null;
  }

  const upcomingOffers = offers.filter((o) => new Date(o.date) >= new Date());
  const pastOffers = offers.filter((o) => new Date(o.date) < new Date());

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Mon Calendrier</h1>
            <p className="text-gray-600 mt-2">Gérez vos disponibilités et réservations</p>
          </div>
          <button
            onClick={() => navigate('/create-offer')}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors"
          >
            Ajouter un créneau
          </button>
        </div>

        {loading ? (
          <div className="bg-white rounded-lg shadow-md p-8 text-center">
            <p className="text-gray-600">Chargement...</p>
          </div>
        ) : (
          <>
            {bookings.length > 0 && (
              <div className="mb-8">
                <h2 className="text-xl font-bold text-gray-900 mb-4">Réservations confirmées</h2>
                <div className="bg-white rounded-lg shadow-md overflow-hidden">
                  <div className="divide-y divide-gray-200">
                    {bookings.map((booking) => (
                      <div key={booking.id} className="p-6 hover:bg-gray-50">
                        <div className="flex justify-between items-start mb-3">
                          <div>
                            <h3 className="text-lg font-semibold text-gray-900">
                              Cours de {booking.offer.sport === 'ski' ? 'Ski' : 'Snowboard'}
                            </h3>
                            <p className="text-gray-600">
                              Client : {booking.client.first_name} {booking.client.last_name}
                            </p>
                          </div>
                          <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
                            Réservé
                          </span>
                        </div>

                        <div className="grid md:grid-cols-4 gap-4 text-sm">
                          <div className="flex items-center space-x-2 text-gray-600">
                            <MapPin className="w-4 h-4" />
                            <span>{booking.offer.station}</span>
                          </div>
                          <div className="flex items-center space-x-2 text-gray-600">
                            <CalendarIcon className="w-4 h-4" />
                            <span>{formatDate(booking.offer.date)}</span>
                          </div>
                          <div className="flex items-center space-x-2 text-gray-600">
                            <Clock className="w-4 h-4" />
                            <span>
                              {formatTime(booking.offer.start_time)} - {formatTime(booking.offer.end_time)}
                            </span>
                          </div>
                          <div className="flex items-center space-x-2 text-gray-600">
                            <Users className="w-4 h-4" />
                            <span>{booking.participants_count} participant(s)</span>
                          </div>
                        </div>

                        <div className="mt-3 pt-3 border-t">
                          <span className="text-lg font-semibold text-gray-900">
                            {booking.total_amount.toFixed(2)} CHF
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {upcomingOffers.length > 0 && (
              <div className="mb-8">
                <h2 className="text-xl font-bold text-gray-900 mb-4">Créneaux à venir</h2>
                <div className="bg-white rounded-lg shadow-md overflow-hidden">
                  <div className="divide-y divide-gray-200">
                    {upcomingOffers.map((offer) => (
                      <div key={offer.id} className="p-6 hover:bg-gray-50">
                        <div className="flex justify-between items-start mb-3">
                          <div>
                            <h3 className="text-lg font-semibold text-gray-900">
                              Cours de {offer.sport === 'ski' ? 'Ski' : 'Snowboard'} -{' '}
                              {offer.type === 'prive' ? 'Privé' : 'Collectif'}
                            </h3>
                            <p className="text-gray-600">Niveau : {offer.level}</p>
                          </div>
                          <div className="flex items-center space-x-3">
                            {getStatusBadge(offer.status)}
                            {offer.status === 'libre' && (
                              <button
                                onClick={() => handleDeleteOffer(offer.id)}
                                className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                title="Supprimer"
                              >
                                <Trash2 className="w-5 h-5" />
                              </button>
                            )}
                          </div>
                        </div>

                        <div className="grid md:grid-cols-4 gap-4 text-sm">
                          <div className="flex items-center space-x-2 text-gray-600">
                            <MapPin className="w-4 h-4" />
                            <span>{offer.station}</span>
                          </div>
                          <div className="flex items-center space-x-2 text-gray-600">
                            <CalendarIcon className="w-4 h-4" />
                            <span>{formatDate(offer.date)}</span>
                          </div>
                          <div className="flex items-center space-x-2 text-gray-600">
                            <Clock className="w-4 h-4" />
                            <span>
                              {formatTime(offer.start_time)} - {formatTime(offer.end_time)}
                            </span>
                          </div>
                          <div className="flex items-center space-x-2 text-gray-600">
                            <Users className="w-4 h-4" />
                            <span>Max {offer.max_participants} pers.</span>
                          </div>
                        </div>

                        <div className="mt-3 pt-3 border-t">
                          <span className="text-lg font-semibold text-gray-900">{offer.price.toFixed(2)} CHF</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {pastOffers.length > 0 && (
              <div>
                <h2 className="text-xl font-bold text-gray-900 mb-4">Créneaux passés</h2>
                <div className="bg-white rounded-lg shadow-md overflow-hidden opacity-75">
                  <div className="divide-y divide-gray-200">
                    {pastOffers.map((offer) => (
                      <div key={offer.id} className="p-6">
                        <div className="flex justify-between items-start mb-3">
                          <div>
                            <h3 className="text-lg font-semibold text-gray-900">
                              Cours de {offer.sport === 'ski' ? 'Ski' : 'Snowboard'} -{' '}
                              {offer.type === 'prive' ? 'Privé' : 'Collectif'}
                            </h3>
                            <p className="text-gray-600">Niveau : {offer.level}</p>
                          </div>
                          {getStatusBadge(offer.status)}
                        </div>

                        <div className="grid md:grid-cols-4 gap-4 text-sm">
                          <div className="flex items-center space-x-2 text-gray-600">
                            <MapPin className="w-4 h-4" />
                            <span>{offer.station}</span>
                          </div>
                          <div className="flex items-center space-x-2 text-gray-600">
                            <CalendarIcon className="w-4 h-4" />
                            <span>{formatDate(offer.date)}</span>
                          </div>
                          <div className="flex items-center space-x-2 text-gray-600">
                            <Clock className="w-4 h-4" />
                            <span>
                              {formatTime(offer.start_time)} - {formatTime(offer.end_time)}
                            </span>
                          </div>
                          <div className="flex items-center space-x-2 text-gray-600">
                            <Users className="w-4 h-4" />
                            <span>Max {offer.max_participants} pers.</span>
                          </div>
                        </div>

                        <div className="mt-3 pt-3 border-t">
                          <span className="text-lg font-semibold text-gray-900">{offer.price.toFixed(2)} CHF</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {offers.length === 0 && (
              <div className="bg-white rounded-lg shadow-md p-8 text-center">
                <CalendarIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Aucun créneau</h3>
                <p className="text-gray-600 mb-4">Commencez par créer votre premier créneau</p>
                <button
                  onClick={() => navigate('/create-offer')}
                  className="px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors"
                >
                  Créer un créneau
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
