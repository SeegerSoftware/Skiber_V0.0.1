import { useState, useEffect, FormEvent } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useRouter } from '../components/Router';
import { supabase } from '../lib/supabase';
import { Sport, OfferType, SkillLevel } from '../types/database';
import { Tooltip } from '../components/Tooltip';
import { Plus, X } from 'lucide-react';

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
  'Les Marécottes',
  'Arolla',
  'Torgon',
 
  // Vaud
  'Les Diablerets',
  'Villars-sur-Ollon',
  'Leysin',
];

const AGE_RANGES = [
  { value: 'enfants_4_6', label: 'Enfants 4-6 ans' },
  { value: 'enfants_7_12', label: 'Enfants 7-12 ans' },
  { value: 'adolescents', label: 'Adolescents 13-17 ans' },
  { value: 'adultes', label: 'Adultes 18+' },
  { value: 'libre', label: 'Libre (défini par 1ère réservation)' },
];

const TIME_SLOTS = [
  '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
  '12:00', '12:30', '13:00', '13:30', '14:00', '14:30',
  '15:00', '15:30', '16:00'
];

interface TimeSlot {
  id: string;
  startTime: string;
  endTime: string;
}

export function CreateOffer() {
  const { profile, user } = useAuth();
  const { navigate } = useRouter();

  const [sport, setSport] = useState<Sport>('ski');
  const [type, setType] = useState<OfferType>('prive');
  const [station, setStation] = useState('');
  const [dates, setDates] = useState<string[]>(['']);
  const [timeSlots, setTimeSlots] = useState<TimeSlot[]>([
    { id: '1', startTime: '09:00', endTime: '10:00' }
  ]);
  const [level, setLevel] = useState<SkillLevel>('debutant');
  const [ageRange, setAgeRange] = useState('adultes');
  const [minParticipants, setMinParticipants] = useState(1);
  const [maxParticipants, setMaxParticipants] = useState(1);
  const [price, setPrice] = useState('');
  const [pricePerParticipant, setPricePerParticipant] = useState(false);
  const [createSimultaneous, setCreateSimultaneous] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }

    if (profile?.role !== 'moniteur') {
      navigate('/');
    }
  }, [user, profile]);

  useEffect(() => {
    if (type === 'prive') {
      setMinParticipants(1);
      if (maxParticipants < 1) setMaxParticipants(1);
    } else {
      if (minParticipants < 2) setMinParticipants(2);
      if (maxParticipants < minParticipants) setMaxParticipants(minParticipants);
    }
  }, [type]);

  const addDate = () => {
    setDates([...dates, '']);
  };

  const removeDate = (index: number) => {
    if (dates.length > 1) {
      setDates(dates.filter((_, i) => i !== index));
    }
  };

  const updateDate = (index: number, value: string) => {
    const newDates = [...dates];
    newDates[index] = value;
    setDates(newDates);
  };

  const addTimeSlot = () => {
    const lastSlot = timeSlots[timeSlots.length - 1];
    const lastEndIndex = TIME_SLOTS.indexOf(lastSlot.endTime);
    const newStart = lastEndIndex < TIME_SLOTS.length - 1 ? TIME_SLOTS[lastEndIndex] : '09:00';
    const newEndIndex = TIME_SLOTS.indexOf(newStart) + 1;
    const newEnd = newEndIndex < TIME_SLOTS.length ? TIME_SLOTS[newEndIndex] : '10:00';

    setTimeSlots([
      ...timeSlots,
      { id: Date.now().toString(), startTime: newStart, endTime: newEnd }
    ]);
  };

  const removeTimeSlot = (id: string) => {
    if (timeSlots.length > 1) {
      setTimeSlots(timeSlots.filter(slot => slot.id !== id));
    }
  };

  const updateTimeSlot = (id: string, field: 'startTime' | 'endTime', value: string) => {
    setTimeSlots(timeSlots.map(slot =>
      slot.id === id ? { ...slot, [field]: value } : slot
    ));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!user) return;

    const validDates = dates.filter(d => d);
    if (validDates.length === 0) {
      setError('Veuillez sélectionner au moins une date');
      setLoading(false);
      return;
    }

    if (minParticipants > maxParticipants) {
      setError('Le nombre minimum de participants ne peut pas être supérieur au maximum');
      setLoading(false);
      return;
    }

    const offersToCreate = [];
    const groupId = createSimultaneous ? crypto.randomUUID() : null;

    for (const date of validDates) {
      for (const slot of timeSlots) {
        if (new Date(`${date}T${slot.startTime}`) >= new Date(`${date}T${slot.endTime}`)) {
          setError('Les heures de fin doivent être après les heures de début');
          setLoading(false);
          return;
        }

        offersToCreate.push({
          instructor_id: user.id,
          sport,
          type,
          station,
          date,
          start_time: slot.startTime,
          end_time: slot.endTime,
          level,
          age_range: ageRange,
          min_participants: minParticipants,
          max_participants: maxParticipants,
          price: parseFloat(price),
          price_per_participant: pricePerParticipant,
          offer_group_id: groupId,
          status: 'libre',
        });
      }
    }

    const { error: insertError } = await supabase
      .from('offers')
      .insert(offersToCreate);

    if (insertError) {
      setError('Une erreur est survenue lors de la création des offres');
      setLoading(false);
    } else {
      setSuccess(true);
      setTimeout(() => {
        navigate('/calendar');
      }, 2000);
    }
  };

  if (!profile || profile.role !== 'moniteur') {
    return null;
  }

  if (success) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white rounded-lg shadow-md p-8 max-w-md text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            {timeSlots.length * dates.filter(d => d).length} offre(s) créée(s) avec succès !
          </h2>
          <p className="text-gray-600">Redirection vers votre calendrier...</p>
        </div>
      </div>
    );
  }

  const ageRangeTooltip = (
    <div>
      <p className="font-semibold mb-2">Tranche d'âge :</p>
      <p className="mb-2">Choisissez la tranche d'âge ciblée pour votre cours.</p>
      <p><strong>Libre :</strong> La catégorie d'âge sera définie par la première personne qui réserve.</p>
    </div>
  );

  const courseTypeTooltip = (
    <div>
      <p className="font-semibold mb-2">Types de cours :</p>
      <p className="mb-2"><strong>Cours privé :</strong> 1 à plusieurs personnes qui réservent ensemble en même temps. Idéal pour familles ou groupes d'amis.</p>
      <p><strong>Cours collectif :</strong> Plusieurs personnes qui réservent séparément. Le cours se remplit au fur et à mesure des réservations.</p>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Publier des offres</h1>
          <p className="text-gray-600 mt-2">
            Créez plusieurs créneaux disponibles en une seule fois
          </p>
        </div>

        <div className="bg-white rounded-lg shadow-md p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
                {error}
              </div>
            )}

            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Sport</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setSport('ski')}
                    className={`px-4 py-3 border-2 rounded-lg font-medium transition-all ${
                      sport === 'ski'
                        ? 'border-blue-600 bg-blue-50 text-blue-700'
                        : 'border-gray-200 text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    Ski
                  </button>
                  <button
                    type="button"
                    onClick={() => setSport('snowboard')}
                    className={`px-4 py-3 border-2 rounded-lg font-medium transition-all ${
                      sport === 'snowboard'
                        ? 'border-blue-600 bg-blue-50 text-blue-700'
                        : 'border-gray-200 text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    Snowboard
                  </button>
                </div>
              </div>

              <div>
                <div className="flex items-center space-x-2 mb-2">
                  <label className="block text-sm font-medium text-gray-700">Type de cours</label>
                  <Tooltip content={courseTypeTooltip} />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setType('prive')}
                    className={`px-4 py-3 border-2 rounded-lg font-medium transition-all ${
                      type === 'prive'
                        ? 'border-blue-600 bg-blue-50 text-blue-700'
                        : 'border-gray-200 text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    Privé
                  </button>
                  <button
                    type="button"
                    onClick={() => setType('collectif')}
                    className={`px-4 py-3 border-2 rounded-lg font-medium transition-all ${
                      type === 'collectif'
                        ? 'border-blue-600 bg-blue-50 text-blue-700'
                        : 'border-gray-200 text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    Collectif
                  </button>
                </div>
              </div>
            </div>

            <div>
              <label htmlFor="station" className="block text-sm font-medium text-gray-700 mb-2">
                Station
              </label>
              <select
                id="station"
                required
                value={station}
                onChange={(e) => setStation(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">Sélectionnez une station</option>
                {STATIONS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="block text-sm font-medium text-gray-700">Dates</label>
                <button
                  type="button"
                  onClick={addDate}
                  className="flex items-center space-x-1 text-sm text-blue-600 hover:text-blue-700"
                >
                  <Plus className="w-4 h-4" />
                  <span>Ajouter une date</span>
                </button>
              </div>
              <div className="space-y-3">
                {dates.map((date, index) => (
                  <div key={index} className="flex space-x-2">
                    <input
                      type="date"
                      required
                      value={date}
                      onChange={(e) => updateDate(index, e.target.value)}
                      min={new Date().toISOString().split('T')[0]}
                      className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                    {dates.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeDate(index)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="block text-sm font-medium text-gray-700">
                  Créneaux horaires (9h-16h)
                </label>
                <button
                  type="button"
                  onClick={addTimeSlot}
                  className="flex items-center space-x-1 text-sm text-blue-600 hover:text-blue-700"
                >
                  <Plus className="w-4 h-4" />
                  <span>Ajouter un créneau</span>
                </button>
              </div>
              <div className="space-y-3">
                {timeSlots.map((slot) => (
                  <div key={slot.id} className="flex space-x-2">
                    <select
                      value={slot.startTime}
                      onChange={(e) => updateTimeSlot(slot.id, 'startTime', e.target.value)}
                      className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      {TIME_SLOTS.map((time) => (
                        <option key={time} value={time}>
                          {time}
                        </option>
                      ))}
                    </select>
                    <span className="flex items-center px-2 text-gray-500">→</span>
                    <select
                      value={slot.endTime}
                      onChange={(e) => updateTimeSlot(slot.id, 'endTime', e.target.value)}
                      className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      {TIME_SLOTS.map((time) => (
                        <option key={time} value={time}>
                          {time}
                        </option>
                      ))}
                    </select>
                    {timeSlots.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeTimeSlot(slot.id)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="level" className="block text-sm font-medium text-gray-700 mb-2">
                  Niveau
                </label>
                <select
                  id="level"
                  required
                  value={level}
                  onChange={(e) => setLevel(e.target.value as SkillLevel)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="debutant">Débutant</option>
                  <option value="intermediaire">Intermédiaire</option>
                  <option value="avance">Avancé</option>
                  <option value="expert">Expert</option>
                </select>
              </div>

              <div>
                <div className="flex items-center space-x-2 mb-2">
                  <label htmlFor="ageRange" className="block text-sm font-medium text-gray-700">
                    Tranche d'âge
                  </label>
                  <Tooltip content={ageRangeTooltip} />
                </div>
                <select
                  id="ageRange"
                  required
                  value={ageRange}
                  onChange={(e) => setAgeRange(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  {AGE_RANGES.map((range) => (
                    <option key={range.value} value={range.value}>
                      {range.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="minParticipants" className="block text-sm font-medium text-gray-700 mb-2">
                  Nombre minimum de participants
                </label>
                <input
                  id="minParticipants"
                  type="number"
                  required
                  min={type === 'collectif' ? 2 : 1}
                  max="15"
                  value={minParticipants}
                  onChange={(e) => setMinParticipants(parseInt(e.target.value))}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label htmlFor="maxParticipants" className="block text-sm font-medium text-gray-700 mb-2">
                  Nombre maximum de participants
                </label>
                <input
                  id="maxParticipants"
                  type="number"
                  required
                  min={minParticipants}
                  max="15"
                  value={maxParticipants}
                  onChange={(e) => setMaxParticipants(parseInt(e.target.value))}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>

            <div>
              <label htmlFor="price" className="block text-sm font-medium text-gray-700 mb-2">
                Prix (CHF)
              </label>
              <input
                id="price"
                type="number"
                required
                min="0"
                step="0.01"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="150.00"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <div className="mt-2">
                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={pricePerParticipant}
                    onChange={(e) => setPricePerParticipant(e.target.checked)}
                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                  <span className="text-sm text-gray-700">Prix par participant</span>
                </label>
              </div>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <label className="flex items-start space-x-3">
                <input
                  type="checkbox"
                  checked={createSimultaneous}
                  onChange={(e) => setCreateSimultaneous(e.target.checked)}
                  className="mt-1 w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
                <div className="flex-1">
                  <span className="font-medium text-blue-900">Offres simultanées</span>
                  <p className="text-sm text-blue-800 mt-1">
                    Si coché, toutes ces offres seront liées. Dès qu'une personne réserve l'une d'elles,
                    les autres seront automatiquement supprimées.
                  </p>
                </div>
              </label>
            </div>

            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-sm text-gray-700">
                <strong>Total :</strong> {timeSlots.length * dates.filter(d => d).length} offre(s) seront créées
              </p>
            </div>

            <div className="flex gap-4 pt-4">
              <button
                type="button"
                onClick={() => navigate('/dashboard')}
                className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition-colors"
              >
                Annuler
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                {loading ? 'Création...' : `Publier ${timeSlots.length * dates.filter(d => d).length} offre(s)`}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
