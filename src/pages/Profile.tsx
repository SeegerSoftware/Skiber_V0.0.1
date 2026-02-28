import { useState, useEffect } from 'react';
import { User, Calendar, Clock, MapPin } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useRouter } from '../components/Router';
import { supabase } from '../lib/supabase';
import { BookingWithDetails } from '../types/database';

export function Profile() {
  const { profile, user } = useAuth();
  const { navigate } = useRouter();
  const [bookings, setBookings] = useState<BookingWithDetails[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }

    if (profile?.role === 'client') {
      fetchBookings();
    } else {
      setLoading(false);
    }
  }, [user, profile]);

  const fetchBookings = async () => {
    if (!user) return;

    const { data, error } = await supabase
      .from('bookings')
      .select(`
        *,
        offer:offers(*),
        instructor:profiles!bookings_instructor_id_fkey(*)
      `)
      .eq('client_id', user.id)
      .order('created_at', { ascending: false });

    if (!error && data) {
      setBookings(data as unknown as BookingWithDetails[]);
    }
    setLoading(false);
  };

  if (!profile) {
    return null;
  }

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('fr-CH', {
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
      en_attente: { bg: 'bg-yellow-100', text: 'text-yellow-800', label: 'En attente' },
      confirmee: { bg: 'bg-green-100', text: 'text-green-800', label: 'Confirmée' },
      annulee: { bg: 'bg-red-100', text: 'text-red-800', label: 'Annulée' },
      remboursee: { bg: 'bg-gray-100', text: 'text-gray-800', label: 'Remboursée' },
    };
    const badge = badges[status as keyof typeof badges] || badges.en_attente;
    return (
      <span className={`px-3 py-1 rounded-full text-sm font-medium ${badge.bg} ${badge.text}`}>
        {badge.label}
      </span>
    );
  };

  const upcomingBookings = bookings.filter(b => {
    const bookingDate = new Date(b.offer.date);
    return bookingDate >= new Date() && b.status === 'confirmee';
  });

  const pastBookings = bookings.filter(b => {
    const bookingDate = new Date(b.offer.date);
    return bookingDate < new Date() || b.status !== 'confirmee';
  });

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-lg shadow-md p-8 mb-8">
          <div className="flex items-center space-x-4 mb-6">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
              <User className="w-8 h-8 text-blue-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                {profile.first_name} {profile.last_name}
              </h1>
              <p className="text-gray-600">
                {profile.role === 'client' ? 'Client' : 'Moniteur'}
              </p>
            </div>
          </div>

          <div className="border-t pt-6">
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <p className="text-gray-900">{user?.email}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Membre depuis</label>
                <p className="text-gray-900">{formatDate(profile.created_at)}</p>
              </div>
            </div>
          </div>

          {profile.role === 'moniteur' && (
            <div className="mt-6 pt-6 border-t">
              <button
                onClick={() => navigate('/dashboard')}
                className="w-full sm:w-auto px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors"
              >
                Accéder à l'espace moniteur
              </button>
            </div>
          )}
        </div>

        {profile.role === 'client' && (
          <>
            {loading ? (
              <div className="bg-white rounded-lg shadow-md p-8 text-center">
                <p className="text-gray-600">Chargement...</p>
              </div>
            ) : (
              <>
                {upcomingBookings.length > 0 && (
                  <div className="mb-8">
                    <h2 className="text-xl font-bold text-gray-900 mb-4">Réservations à venir</h2>
                    <div className="space-y-4">
                      {upcomingBookings.map((booking) => (
                        <div key={booking.id} className="bg-white rounded-lg shadow-md p-6">
                          <div className="flex justify-between items-start mb-4">
                            <div>
                              <h3 className="text-lg font-semibold text-gray-900">
                                Cours de {booking.offer.sport === 'ski' ? 'Ski' : 'Snowboard'}
                              </h3>
                              <p className="text-gray-600">
                                avec {booking.instructor.first_name} {booking.instructor.last_name}
                              </p>
                            </div>
                            {getStatusBadge(booking.status)}
                          </div>

                          <div className="grid md:grid-cols-3 gap-4 text-sm">
                            <div className="flex items-center space-x-2 text-gray-600">
                              <MapPin className="w-4 h-4" />
                              <span>{booking.offer.station}</span>
                            </div>
                            <div className="flex items-center space-x-2 text-gray-600">
                              <Calendar className="w-4 h-4" />
                              <span>{formatDate(booking.offer.date)}</span>
                            </div>
                            <div className="flex items-center space-x-2 text-gray-600">
                              <Clock className="w-4 h-4" />
                              <span>
                                {formatTime(booking.offer.start_time)} - {formatTime(booking.offer.end_time)}
                              </span>
                            </div>
                          </div>

                          <div className="mt-4 pt-4 border-t flex justify-between items-center">
                            <div>
                              <span className="text-sm text-gray-600">
                                {booking.participants_count} participant{booking.participants_count > 1 ? 's' : ''}
                              </span>
                            </div>
                            <div className="text-lg font-semibold text-gray-900">
                              {booking.total_amount.toFixed(2)} CHF
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {pastBookings.length > 0 && (
                  <div>
                    <h2 className="text-xl font-bold text-gray-900 mb-4">Historique</h2>
                    <div className="space-y-4">
                      {pastBookings.map((booking) => (
                        <div key={booking.id} className="bg-white rounded-lg shadow-md p-6 opacity-75">
                          <div className="flex justify-between items-start mb-4">
                            <div>
                              <h3 className="text-lg font-semibold text-gray-900">
                                Cours de {booking.offer.sport === 'ski' ? 'Ski' : 'Snowboard'}
                              </h3>
                              <p className="text-gray-600">
                                avec {booking.instructor.first_name} {booking.instructor.last_name}
                              </p>
                            </div>
                            {getStatusBadge(booking.status)}
                          </div>

                          <div className="grid md:grid-cols-3 gap-4 text-sm">
                            <div className="flex items-center space-x-2 text-gray-600">
                              <MapPin className="w-4 h-4" />
                              <span>{booking.offer.station}</span>
                            </div>
                            <div className="flex items-center space-x-2 text-gray-600">
                              <Calendar className="w-4 h-4" />
                              <span>{formatDate(booking.offer.date)}</span>
                            </div>
                            <div className="flex items-center space-x-2 text-gray-600">
                              <Clock className="w-4 h-4" />
                              <span>
                                {formatTime(booking.offer.start_time)} - {formatTime(booking.offer.end_time)}
                              </span>
                            </div>
                          </div>

                          <div className="mt-4 pt-4 border-t flex justify-between items-center">
                            <div>
                              <span className="text-sm text-gray-600">
                                {booking.participants_count} participant{booking.participants_count > 1 ? 's' : ''}
                              </span>
                            </div>
                            <div className="text-lg font-semibold text-gray-900">
                              {booking.total_amount.toFixed(2)} CHF
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {bookings.length === 0 && (
                  <div className="bg-white rounded-lg shadow-md p-8 text-center">
                    <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">Aucune réservation</h3>
                    <p className="text-gray-600 mb-4">Vous n'avez pas encore de réservation</p>
                    <button
                      onClick={() => navigate('/search')}
                      className="px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors"
                    >
                      Réserver un cours
                    </button>
                  </div>
                )}
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}
