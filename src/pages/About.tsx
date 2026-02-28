import { Mountain, Target, Heart, Shield, Mail } from 'lucide-react';

export function About() {
  return (
    <div className="min-h-screen bg-gray-50">
      <section className="bg-gradient-to-br from-blue-600 to-cyan-600 text-white py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <Mountain className="w-16 h-16 mx-auto mb-6" />
          <h1 className="text-4xl md:text-5xl font-bold mb-6">À propos de Skiber</h1>
          <p className="text-xl text-blue-100">
            La plateforme suisse qui connecte les passionnés de glisse avec des moniteurs indépendants
          </p>
        </div>
      </section>

      <section className="py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="prose prose-lg max-w-none">
            <h2 className="text-3xl font-bold text-gray-900 mb-6">Notre Vision</h2>
            <p className="text-gray-600 mb-8 text-lg leading-relaxed">
              Skiber est née d'une vision simple : rendre l'apprentissage du ski et du snowboard accessible,
              flexible et transparent. Nous croyons que chacun devrait pouvoir trouver facilement un moniteur
              qualifié, au moment qui lui convient, sans contraintes administratives.
            </p>

            <div className="grid md:grid-cols-3 gap-8 my-12">
              <div className="text-center">
                <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Target className="w-8 h-8 text-blue-600" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">Notre Mission</h3>
                <p className="text-gray-600">
                  Simplifier la réservation de cours de ski et snowboard en Suisse tout en soutenant
                  les moniteurs indépendants.
                </p>
              </div>

              <div className="text-center">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Heart className="w-8 h-8 text-green-600" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">Nos Valeurs</h3>
                <p className="text-gray-600">
                  Transparence, simplicité et qualité. Nous mettons en relation des professionnels
                  passionnés avec des élèves motivés.
                </p>
              </div>

              <div className="text-center">
                <div className="w-16 h-16 bg-cyan-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Shield className="w-8 h-8 text-cyan-600" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">Notre Engagement</h3>
                <p className="text-gray-600">
                  Garantir une expérience sécurisée et de qualité, tant pour les clients
                  que pour les moniteurs partenaires.
                </p>
              </div>
            </div>

            <h2 className="text-3xl font-bold text-gray-900 mb-6 mt-12">Comment ça marche ?</h2>

            <div className="bg-white rounded-lg shadow-md p-8 mb-8">
              <h3 className="text-xl font-semibold text-blue-600 mb-4">Pour les clients</h3>
              <ol className="space-y-3 text-gray-700">
                <li className="flex items-start">
                  <span className="font-semibold mr-2">1.</span>
                  <span>Recherchez un moniteur selon vos critères (station, date, niveau, sport)</span>
                </li>
                <li className="flex items-start">
                  <span className="font-semibold mr-2">2.</span>
                  <span>Réservez le créneau qui vous convient en quelques clics</span>
                </li>
                <li className="flex items-start">
                  <span className="font-semibold mr-2">3.</span>
                  <span>Payez en ligne de manière sécurisée</span>
                </li>
                <li className="flex items-start">
                  <span className="font-semibold mr-2">4.</span>
                  <span>Recevez votre confirmation et rendez-vous sur les pistes !</span>
                </li>
              </ol>
            </div>

            <div className="bg-white rounded-lg shadow-md p-8 mb-8">
              <h3 className="text-xl font-semibold text-green-600 mb-4">Pour les moniteurs</h3>
              <ol className="space-y-3 text-gray-700">
                <li className="flex items-start">
                  <span className="font-semibold mr-2">1.</span>
                  <span>Créez votre profil et publiez vos disponibilités</span>
                </li>
                <li className="flex items-start">
                  <span className="font-semibold mr-2">2.</span>
                  <span>Gérez votre calendrier en toute autonomie</span>
                </li>
                <li className="flex items-start">
                  <span className="font-semibold mr-2">3.</span>
                  <span>Recevez des réservations automatiquement</span>
                </li>
                <li className="flex items-start">
                  <span className="font-semibold mr-2">4.</span>
                  <span>Suivez vos revenus en temps réel (commission de 15%)</span>
                </li>
              </ol>
            </div>

            <h2 className="text-3xl font-bold text-gray-900 mb-6 mt-12">Transparence tarifaire</h2>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-8">
              <p className="text-gray-700 mb-4">
                Skiber prélève une commission de <strong>15% sur chaque réservation</strong>. Cette commission
                nous permet de maintenir et développer la plateforme, d'assurer un support client de qualité
                et de traiter les paiements de manière sécurisée.
              </p>
              <p className="text-gray-700">
                Les prix affichés sont les prix finaux pour les clients. Les moniteurs reçoivent 85% du montant
                de chaque réservation, sans frais cachés.
              </p>
            </div>

            <h2 className="text-3xl font-bold text-gray-900 mb-6 mt-12">Contact</h2>
            <div className="bg-white rounded-lg shadow-md p-8">
              <div className="flex items-start space-x-4">
                <Mail className="w-6 h-6 text-blue-600 mt-1" />
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Besoin d'aide ?</h3>
                  <p className="text-gray-700 mb-4">
                    Notre équipe est là pour vous aider. N'hésitez pas à nous contacter pour toute question
                    concernant la plateforme, les réservations ou votre compte.
                  </p>
                  <a
                    href="mailto:contact@skiber.ch"
                    className="text-blue-600 hover:text-blue-700 font-medium"
                  >
                    contact@skiber.ch
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
