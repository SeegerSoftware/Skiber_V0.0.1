import { useState, useEffect } from 'react';
import { MapPin, Calendar, Clock, User, CreditCard, CheckCircle } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useRouter } from '../components/Router';
import { supabase } from '../lib/supabase';
import { OfferWithInstructor } from '../types/database';

export function Payment() {
  const { profile, user } = useAuth();
  const { navigate, currentRoute } = useRouter();

  const [offer, setOffer] = useState<OfferWithInstructor | null>(null);
  const [participants, setParticipants] = useState(1);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const urlParams = new URLSearchParams(currentRoute.split('?')[1] || '');
    const offerId = urlParams.get('offer');

    if (!offerId) {
      navigate('/search');
      return;
    }

    if (!user) {
      navigate(`/login`);
      return;
    }

    if (profile && profile.role !== 'client') {
      navigate('/');
      return;
    }

    fetchOffer(offerId);
  }, [user, profile, currentRoute]);

  const fetchOffer = async (offerId: string) => {
    const { data, error } = await supabase
      .from('offers')
      .select(`
        *,
        instructor:profiles!offers_instructor_id_fkey(*)
      `)
      .eq('id', offerId)
      .eq('status', 'libre')
      .maybeSingle();

    if (!error && data) {
      setOffer(data as unknown as OfferWithInstructor);
    } else {
      navigate('/search');
    }
    setLoading(false);
  };

  const handlePayment = async () => {
    if (!offer || !user) return;

    setProcessing(true);
    setError('');

    const totalAmount = offer.price_per_participant
      ? offer.price * participants
      : offer.price;
    const commissionRate = 0.15;
    const commissionAmount = totalAmount * commissionRate;
    const instructorAmount = totalAmount - commissionAmount;

    try {
      const { data: booking, error: bookingError } = await supabase
        .from('bookings')
        .insert([
          {
            client_id: user.id,
            instructor_id: offer.instructor_id,
            offer_id: offer.id,
            participants_count: participants,
            total_amount: totalAmount,
            status: 'confirmee',
          },
        ])
        .select()
        .single();

      if (bookingError) throw bookingError;

      const { error: transactionError } = await supabase.from('transactions').insert([
        {
          booking_id: booking.id,
          instructor_id: offer.instructor_id,
          total_amount: totalAmount,
          commission_rate: commissionRate,
          commission_amount: commissionAmount,
          instructor_amount: instructorAmount,
          status: 'complete',
        },
      ]);

      if (transactionError) throw transactionError;

      const { error: updateError } = await supabase
        .from('offers')
        .update({ status: 'reserve' })
        .eq('id', offer.id);

      if (updateError) throw updateError;

      setSuccess(true);
      setTimeout(() => {
        navigate('/profile');
      }, 3000);
    } catch (err) {
      setError('Une erreur est survenue lors du paiement');
      setProcessing(false);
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

  if (!profile || profile.role !== 'client') {
    return null;
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-gray-600">Chargement...</p>
      </div>
    );
  }

  if (!offer) {
    return null;
  }

  if (success) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white rounded-lg shadow-md p-8 max-w-md text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-10 h-10 text-green-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Réservation confirmée !</h2>
          <p className="text-gray-600 mb-4">
            Votre cours a été réservé avec succès. Vous recevrez bientôt un email de confirmation.
          </p>
          <p className="text-sm text-gray-500">Redirection vers votre profil...</p>
        </div>
      </div>
    );
  }

  const totalAmount = offer.price * participants;

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Confirmer votre réservation</h1>
          <p className="text-gray-600 mt-2">Vérifiez les détails avant de payer</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-md p-8 mb-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">Détails du cours</h2>

              <div className="space-y-4">
                <div className="flex items-start justify-between pb-4 border-b">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">
                      Cours de {offer.sport === 'ski' ? 'Ski' : 'Snowboard'}
                    </h3>
                    <p className="text-gray-600">
                      {offer.type === 'prive' ? 'Cours privé' : 'Cours collectif'} - Niveau {offer.level}
                    </p>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div className="flex items-center space-x-3 text-gray-700">
                    <User className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="text-sm text-gray-500">Moniteur</p>
                      <p className="font-medium">
                        {offer.instructor.first_name} {offer.instructor.last_name}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3 text-gray-700">
                    <MapPin className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="text-sm text-gray-500">Station</p>
                      <p className="font-medium">{offer.station}</p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3 text-gray-700">
                    <Calendar className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="text-sm text-gray-500">Date</p>
                      <p className="font-medium">{formatDate(offer.date)}</p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3 text-gray-700">
                    <Clock className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="text-sm text-gray-500">Horaire</p>
                      <p className="font-medium">
                        {formatTime(offer.start_time)} - {formatTime(offer.end_time)}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Nombre de participants
                  </label>
                  <select
                    value={participants}
                    onChange={(e) => setParticipants(parseInt(e.target.value))}
                    className="w-full md:w-48 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    {Array.from(
                      { length: offer.max_participants - offer.min_participants + 1 },
                      (_, i) => i + offer.min_participants
                    ).map((num) => (
                      <option key={num} value={num}>
                        {num} participant{num > 1 ? 's' : ''}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
              <div className="flex items-start space-x-3">
                <CreditCard className="w-6 h-6 text-blue-600 mt-1" />
                <div>
                  <h3 className="font-semibold text-blue-900 mb-2">Paiement sécurisé</h3>
                  <p className="text-sm text-blue-800">
                    Votre paiement est traité de manière sécurisée. En cliquant sur "Payer", vous confirmez votre réservation et acceptez nos conditions d'utilisation.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-md p-6 sticky top-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">Récapitulatif</h2>

              <div className="space-y-4 mb-6">
                <div className="flex justify-between text-gray-700">
                  <span>{offer.price_per_participant ? 'Prix par participant' : 'Prix du cours'}</span>
                  <span className="font-medium">{offer.price.toFixed(2)} CHF</span>
                </div>
                {offer.price_per_participant && (
                  <div className="flex justify-between text-gray-700">
                    <span>Nombre de participants</span>
                    <span className="font-medium">{participants}</span>
                  </div>
                )}
                <div className="pt-4 border-t flex justify-between items-center">
                  <span className="text-lg font-semibold text-gray-900">Total</span>
                  <span className="text-2xl font-bold text-blue-600">{totalAmount.toFixed(2)} CHF</span>
                </div>
              </div>

              {error && (
                <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
                  {error}
                </div>
              )}

              <button
                onClick={handlePayment}
                disabled={processing}
                className="w-full py-4 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed text-lg"
              >
                {processing ? 'Traitement...' : 'Payer et confirmer'}
              </button>

              <p className="text-xs text-gray-500 text-center mt-4">
                En confirmant, vous acceptez nos conditions générales de vente
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
