import { useState, useEffect } from 'react';
import { DollarSign, TrendingUp, Calendar, User } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useRouter } from '../components/Router';
import { supabase } from '../lib/supabase';
import { TransactionWithBooking } from '../types/database';

export function Revenue() {
  const { profile, user } = useAuth();
  const { navigate } = useRouter();
  const [transactions, setTransactions] = useState<TransactionWithBooking[]>([]);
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

    fetchTransactions();
  }, [user, profile]);

  const fetchTransactions = async () => {
    if (!user) return;

    const { data, error } = await supabase
      .from('transactions')
      .select(`
        *,
        booking:bookings(
          *,
          offer:offers(*),
          client:profiles!bookings_client_id_fkey(*)
        )
      `)
      .eq('instructor_id', user.id)
      .eq('status', 'complete')
      .order('created_at', { ascending: false });

    if (!error && data) {
      setTransactions(data as unknown as TransactionWithBooking[]);
    }
    setLoading(false);
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('fr-CH', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  };

  if (!profile || profile.role !== 'moniteur') {
    return null;
  }

  const totalRevenue = transactions.reduce((sum, t) => sum + parseFloat(t.instructor_amount.toString()), 0);
  const totalCommission = transactions.reduce((sum, t) => sum + parseFloat(t.commission_amount.toString()), 0);
  const totalGross = transactions.reduce((sum, t) => sum + parseFloat(t.total_amount.toString()), 0);

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Mes Revenus</h1>
          <p className="text-gray-600 mt-2">Suivez vos gains et transactions</p>
        </div>

        {loading ? (
          <div className="bg-white rounded-lg shadow-md p-8 text-center">
            <p className="text-gray-600">Chargement...</p>
          </div>
        ) : (
          <>
            <div className="grid md:grid-cols-3 gap-6 mb-8">
              <div className="bg-white rounded-lg shadow-md p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                    <DollarSign className="w-6 h-6 text-green-600" />
                  </div>
                </div>
                <p className="text-sm text-gray-600 mb-1">Revenu net</p>
                <p className="text-3xl font-bold text-gray-900">{totalRevenue.toFixed(2)} CHF</p>
                <p className="text-xs text-gray-500 mt-2">Après commission (15%)</p>
              </div>

              <div className="bg-white rounded-lg shadow-md p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                    <TrendingUp className="w-6 h-6 text-blue-600" />
                  </div>
                </div>
                <p className="text-sm text-gray-600 mb-1">Revenu brut</p>
                <p className="text-3xl font-bold text-gray-900">{totalGross.toFixed(2)} CHF</p>
                <p className="text-xs text-gray-500 mt-2">Total des réservations</p>
              </div>

              <div className="bg-white rounded-lg shadow-md p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 bg-cyan-100 rounded-lg flex items-center justify-center">
                    <Calendar className="w-6 h-6 text-cyan-600" />
                  </div>
                </div>
                <p className="text-sm text-gray-600 mb-1">Cours donnés</p>
                <p className="text-3xl font-bold text-gray-900">{transactions.length}</p>
                <p className="text-xs text-gray-500 mt-2">Total des transactions</p>
              </div>
            </div>

            {transactions.length > 0 ? (
              <div className="bg-white rounded-lg shadow-md overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200">
                  <h2 className="text-xl font-semibold text-gray-900">Historique des transactions</h2>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Date
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Client
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Cours
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Station
                        </th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Montant brut
                        </th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Commission
                        </th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Revenu net
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {transactions.map((transaction) => (
                        <tr key={transaction.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {formatDate(transaction.created_at)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center">
                              <User className="w-4 h-4 text-gray-400 mr-2" />
                              <span className="text-sm text-gray-900">
                                {transaction.booking.client.first_name} {transaction.booking.client.last_name}
                              </span>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {transaction.booking.offer.sport === 'ski' ? 'Ski' : 'Snowboard'}
                            {' - '}
                            {transaction.booking.offer.type === 'prive' ? 'Privé' : 'Collectif'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {transaction.booking.offer.station}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 text-right">
                            {parseFloat(transaction.total_amount.toString()).toFixed(2)} CHF
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-red-600 text-right">
                            -{parseFloat(transaction.commission_amount.toString()).toFixed(2)} CHF
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-green-600 text-right">
                            {parseFloat(transaction.instructor_amount.toString()).toFixed(2)} CHF
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-lg shadow-md p-8 text-center">
                <DollarSign className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Aucune transaction</h3>
                <p className="text-gray-600 mb-4">
                  Vous n'avez pas encore reçu de paiement. Commencez par créer des créneaux disponibles.
                </p>
                <button
                  onClick={() => navigate('/create-offer')}
                  className="px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors"
                >
                  Créer une offre
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
