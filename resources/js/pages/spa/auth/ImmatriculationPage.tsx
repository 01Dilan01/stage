ImmatriculationPage.tsx

import React from 'react';
import { ChevronLeft, ChevronRight, Check } from 'lucide-react';
import { Api } from '@/lib/api';
import ToastProvider, { useToast } from '../ui/Toast';
import Section from '../ui/Section';


export default function ImmatriculationPage() {
  const { addToast } = useToast();
  const [currentStep, setCurrentStep] = React.useState(0);
  const [form, setForm] = React.useState({
    // Champs de base
    nom_ou_raison_sociale: '',
    type_contribuable: 'personne_physique',
    regime_fiscal: '',
    email: '',
    telephone: '',
    adresse: '',
    fokontany: '',
    password: '',
    password_confirmation: '',
    
    // Champs communs
    banque_nom: '',
    rib: '',
    adresse_professionnelle: '',
    adresse_residence: '',
    lieu_exploitation: '',
    telephone_secondaire: '',
    site_web: '',
    statut_tva: '',
    date_debut_activite: '',
    date_creation: '',
    capital_ariary: '',
    
    // Champs personnes physiques
    sexe: '',
    date_naissance: '',
    lieu_naissance: '',
    nationalite: 'Malagasy',
    cin_passeport: '',
    date_delivrance_cin: '',
    lieu_delivrance_cin: '',
    nature_activite: '',
    
    // Champs personnes morales
    sigle: '',
    forme_juridique: '',
    num_rcs: '',
    date_rcs: '',
    num_stat: '',
    objet_social: '',
    adresse_siege_social: '',
    adresse_etablissements_secondaires: '',
    nom_representant: '',
    date_naissance_representant: '',
    lieu_naissance_representant: '',
    fonction_representant: '',
    cin_representant: '',
    adresse_representant: '',
    telephone_representant: '',
    email_representant: ''
  });
  
  const [loading, setLoading] = React.useState(false);
  const [err, setErr] = React.useState('');

  function onChange(key: string, value: string) {
    setForm(f => ({ ...f, [key]: value }));
  }

  const steps = [
    { title: 'Informations de base', subtitle: 'Identité et type' },
    { title: 'Coordonnées', subtitle: 'Contact et adresse' },
    { title: form.type_contribuable === 'personne_physique' ? 'Informations personnelles' : 'Informations société', subtitle: 'Détails spécifiques' },
    { title: form.type_contribuable === 'personne_morale' ? 'Représentant légal' : 'Informations complémentaires', subtitle: 'Détails additionnels' },
    { title: 'Sécurité', subtitle: 'Mot de passe' }
  ];

  async function onSubmit(e: any) {
    e.preventDefault();
    setErr('');
    
    if (form.password !== form.password_confirmation) {
      setErr('Les mots de passe ne correspondent pas.');
      return;
    }
    
    try {
      setLoading(true);
      console.log(form);
      await Api.post('client/register', form);
      
      addToast({ tone: 'success', message: "Demande d'immatriculation envoyée." });
      alert("Votre demande d'immatriculation a été enregistrée. Elle sera examinée par la DGI.");
    } catch (e: any) {
      const m = e?.message || 'Erreur lors de la demande.';
      setErr(m);
      addToast({ tone: 'error', message: m });
    } finally {
      setLoading(false);
    }
  }

  function nextStep() {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
      window.scrollTo(0, 0);
    }
  }

  function prevStep() {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
      window.scrollTo(0, 0);
    }
  }

  function renderStepContent() {
    const inputClass = "border border-gray-300 rounded-md px-3 py-2 w-full focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent";
    const labelClass = "block text-xs font-medium text-gray-700 mb-1";

    switch (currentStep) {
      case 0: // Informations de base
        return (
          <div className="space-y-4">
            <div>
              <label className={labelClass}>Nom / Raison sociale *</label>
              <input 
                className={inputClass} 
                value={form.nom_ou_raison_sociale} 
                onChange={e => onChange('nom_ou_raison_sociale', e.target.value)} 
                required 
              />
            </div>
            
            <div>
              <label className={labelClass}>Type de contribuable *</label>
              <select 
                className={inputClass} 
                value={form.type_contribuable} 
                onChange={e => onChange('type_contribuable', e.target.value)}
              >
                <option value="personne_physique">Personne physique</option>
                <option value="personne_morale">Personne morale</option>
              </select>
            </div>

            {form.type_contribuable === 'personne_morale' && (
              <div>
                <label className={labelClass}>Sigle</label>
                <input 
                  className={inputClass} 
                  value={form.sigle} 
                  onChange={e => onChange('sigle', e.target.value)} 
                />
              </div>
            )}
            
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Régime fiscal</label>
                <input 
                  className={inputClass} 
                  value={form.regime_fiscal} 
                  onChange={e => onChange('regime_fiscal', e.target.value)} 
                  placeholder="Ex: RSI, RNI..."
                />
              </div>
              <div>
                <label className={labelClass}>Statut TVA</label>
                <select 
                  className={inputClass} 
                  value={form.statut_tva} 
                  onChange={e => onChange('statut_tva', e.target.value)}
                >
                  <option value="">Sélectionner</option>
                  <option value="assujetti">Assujetti</option>
                  <option value="non_assujetti">Non assujetti</option>
                </select>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Date de création</label>
                <input 
                  type="date"
                  className={inputClass} 
                  value={form.date_creation} 
                  onChange={e => onChange('date_creation', e.target.value)} 
                />
              </div>
              <div>
                <label className={labelClass}>Date début d'activité</label>
                <input 
                  type="date"
                  className={inputClass} 
                  value={form.date_debut_activite} 
                  onChange={e => onChange('date_debut_activite', e.target.value)} 
                />
              </div>
            </div>
          </div>
        );

      case 1: // Coordonnées
        return (
          <div className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Email *</label>
                <input 
                  type="email" 
                  className={inputClass} 
                  value={form.email} 
                  onChange={e => onChange('email', e.target.value)} 
                  required 
                />
              </div>
              <div>
                <label className={labelClass}>Téléphone *</label>
                <input 
                  className={inputClass} 
                  value={form.telephone} 
                  onChange={e => onChange('telephone', e.target.value)} 
                  required
                />
              </div>
            </div>

            <div>
              <label className={labelClass}>Téléphone secondaire</label>
              <input 
                className={inputClass} 
                value={form.telephone_secondaire} 
                onChange={e => onChange('telephone_secondaire', e.target.value)} 
              />
            </div>

            <div>
              <label className={labelClass}>Site web</label>
              <input 
                type="url"
                className={inputClass} 
                value={form.site_web} 
                onChange={e => onChange('site_web', e.target.value)} 
                placeholder="https://..."
              />
            </div>

            <div>
              <label className={labelClass}>Adresse</label>
              <input 
                className={inputClass} 
                value={form.adresse} 
                onChange={e => onChange('adresse', e.target.value)} 
              />
            </div>

            <div>
              <label className={labelClass}>Fokontany</label>
              <input 
                className={inputClass} 
                value={form.fokontany} 
                onChange={e => onChange('fokontany', e.target.value)} 
              />
            </div>

            <div>
              <label className={labelClass}>
                {form.type_contribuable === 'personne_physique' ? 'Adresse de résidence' : 'Adresse du siège social'}
              </label>
              <input 
                className={inputClass} 
                value={form.type_contribuable === 'personne_physique' ? form.adresse_residence : form.adresse_siege_social} 
                onChange={e => onChange(form.type_contribuable === 'personne_physique' ? 'adresse_residence' : 'adresse_siege_social', e.target.value)} 
              />
            </div>

            <div>
              <label className={labelClass}>Adresse professionnelle / Lieu d'exploitation</label>
              <input 
                className={inputClass} 
                value={form.adresse_professionnelle || form.lieu_exploitation} 
                onChange={e => {
                  onChange('adresse_professionnelle', e.target.value);
                  onChange('lieu_exploitation', e.target.value);
                }} 
              />
            </div>

            {form.type_contribuable === 'personne_morale' && (
              <div>
                <label className={labelClass}>Adresse des établissements secondaires</label>
                <textarea 
                  className={inputClass} 
                  rows={3}
                  value={form.adresse_etablissements_secondaires} 
                  onChange={e => onChange('adresse_etablissements_secondaires', e.target.value)} 
                  placeholder="Séparer les adresses par des virgules"
                />
              </div>
            )}
          </div>
        );

      case 2: // Informations spécifiques
        if (form.type_contribuable === 'personne_physique') {
          return (
            <div className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>Sexe</label>
                  <select 
                    className={inputClass} 
                    value={form.sexe} 
                    onChange={e => onChange('sexe', e.target.value)}
                  >
                    <option value="">Sélectionner</option>
                    <option value="M">Masculin</option>
                    <option value="F">Féminin</option>
                  </select>
                </div>
                <div>
                  <label className={labelClass}>Nationalité</label>
                  <input 
                    className={inputClass} 
                    value={form.nationalite} 
                    onChange={e => onChange('nationalite', e.target.value)} 
                  />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>Date de naissance</label>
                  <input 
                    type="date"
                    className={inputClass} 
                    value={form.date_naissance} 
                    onChange={e => onChange('date_naissance', e.target.value)} 
                  />
                </div>
                <div>
                  <label className={labelClass}>Lieu de naissance</label>
                  <input 
                    className={inputClass} 
                    value={form.lieu_naissance} 
                    onChange={e => onChange('lieu_naissance', e.target.value)} 
                  />
                </div>
              </div>

              <div>
                <label className={labelClass}>CIN / Passeport</label>
                <input 
                  className={inputClass} 
                  value={form.cin_passeport} 
                  onChange={e => onChange('cin_passeport', e.target.value)} 
                />
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>Date de délivrance CIN</label>
                  <input 
                    type="date"
                    className={inputClass} 
                    value={form.date_delivrance_cin} 
                    onChange={e => onChange('date_delivrance_cin', e.target.value)} 
                  />
                </div>
                <div>
                  <label className={labelClass}>Lieu de délivrance CIN</label>
                  <input 
                    className={inputClass} 
                    value={form.lieu_delivrance_cin} 
                    onChange={e => onChange('lieu_delivrance_cin', e.target.value)} 
                  />
                </div>
              </div>

              <div>
                <label className={labelClass}>Nature de l'activité</label>
                <textarea 
                  className={inputClass} 
                  rows={3}
                  value={form.nature_activite} 
                  onChange={e => onChange('nature_activite', e.target.value)} 
                  placeholder="Décrivez votre activité professionnelle"
                />
              </div>
            </div>
          );
        } else {
          return (
            <div className="space-y-4">
              <div>
                <label className={labelClass}>Forme juridique</label>
                <input 
                  className={inputClass} 
                  value={form.forme_juridique} 
                  onChange={e => onChange('forme_juridique', e.target.value)} 
                  placeholder="Ex: SARL, SA, EURL..."
                />
              </div>

              <div>
                <label className={labelClass}>Capital (Ariary)</label>
                <input 
                  type="number"
                  className={inputClass} 
                  value={form.capital_ariary} 
                  onChange={e => onChange('capital_ariary', e.target.value)} 
                />
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>Numéro RCS</label>
                  <input 
                    className={inputClass} 
                    value={form.num_rcs} 
                    onChange={e => onChange('num_rcs', e.target.value)} 
                  />
                </div>
                <div>
                  <label className={labelClass}>Date RCS</label>
                  <input 
                    type="date"
                    className={inputClass} 
                    value={form.date_rcs} 
                    onChange={e => onChange('date_rcs', e.target.value)} 
                  />
                </div>
              </div>

              <div>
                <label className={labelClass}>Numéro STAT</label>
                <input 
                  className={inputClass} 
                  value={form.num_stat} 
                  onChange={e => onChange('num_stat', e.target.value)} 
                />
              </div>

              <div>
                <label className={labelClass}>Objet social</label>
                <textarea 
                  className={inputClass} 
                  rows={4}
                  value={form.objet_social} 
                  onChange={e => onChange('objet_social', e.target.value)} 
                  placeholder="Décrivez l'objet social de la société"
                />
              </div>
            </div>
          );
        }

      case 3: // Représentant légal ou Infos complémentaires
        if (form.type_contribuable === 'personne_morale') {
          return (
            <div className="space-y-4">
              <div className="text-sm font-medium text-gray-900 mb-3">Représentant légal</div>
              
              <div>
                <label className={labelClass}>Nom complet du représentant</label>
                <input 
                  className={inputClass} 
                  value={form.nom_representant} 
                  onChange={e => onChange('nom_representant', e.target.value)} 
                />
              </div>

              <div>
                <label className={labelClass}>Fonction</label>
                <input 
                  className={inputClass} 
                  value={form.fonction_representant} 
                  onChange={e => onChange('fonction_representant', e.target.value)} 
                  placeholder="Ex: Gérant, Directeur Général..."
                />
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>Date de naissance</label>
                  <input 
                    type="date"
                    className={inputClass} 
                    value={form.date_naissance_representant} 
                    onChange={e => onChange('date_naissance_representant', e.target.value)} 
                  />
                </div>
                <div>
                  <label className={labelClass}>Lieu de naissance</label>
                  <input 
                    className={inputClass} 
                    value={form.lieu_naissance_representant} 
                    onChange={e => onChange('lieu_naissance_representant', e.target.value)} 
                  />
                </div>
              </div>

              <div>
                <label className={labelClass}>CIN du représentant</label>
                <input 
                  className={inputClass} 
                  value={form.cin_representant} 
                  onChange={e => onChange('cin_representant', e.target.value)} 
                />
              </div>

              <div>
                <label className={labelClass}>Adresse du représentant</label>
                <input 
                  className={inputClass} 
                  value={form.adresse_representant} 
                  onChange={e => onChange('adresse_representant', e.target.value)} 
                />
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>Téléphone</label>
                  <input 
                    className={inputClass} 
                    value={form.telephone_representant} 
                    onChange={e => onChange('telephone_representant', e.target.value)} 
                  />
                </div>
                <div>
                  <label className={labelClass}>Email</label>
                  <input 
                    type="email"
                    className={inputClass} 
                    value={form.email_representant} 
                    onChange={e => onChange('email_representant', e.target.value)} 
                  />
                </div>
              </div>
            </div>
          );
        } else {
          return (
            <div className="space-y-4">
              <div className="text-sm font-medium text-gray-900 mb-3">Informations bancaires</div>
              
              <div>
                <label className={labelClass}>Nom de la banque</label>
                <input 
                  className={inputClass} 
                  value={form.banque_nom} 
                  onChange={e => onChange('banque_nom', e.target.value)} 
                />
              </div>

              <div>
                <label className={labelClass}>RIB</label>
                <input 
                  className={inputClass} 
                  value={form.rib} 
                  onChange={e => onChange('rib', e.target.value)} 
                  placeholder="Relevé d'Identité Bancaire"
                />
              </div>
            </div>
          );
        }

      case 4: // Sécurité
        return (
          <div className="space-y-4">
            <div className="mb-4 text-xs rounded-md bg-amber-50 border border-amber-200 text-amber-900 px-3 py-2">
              <p className="font-semibold mb-1">Sécurité de votre compte</p>
              <p>Choisissez un mot de passe fort contenant au moins 8 caractères, incluant des lettres majuscules, minuscules et des chiffres.</p>
            </div>

            <div>
              <label className={labelClass}>Mot de passe *</label>
              <input 
                type="password" 
                className={inputClass} 
                value={form.password} 
                onChange={e => onChange('password', e.target.value)} 
                required 
                minLength={8}
              />
            </div>

            <div>
              <label className={labelClass}>Confirmer le mot de passe *</label>
              <input 
                type="password" 
                className={inputClass} 
                value={form.password_confirmation} 
                onChange={e => onChange('password_confirmation', e.target.value)} 
                required 
                minLength={8}
              />
            </div>

            {form.password && form.password_confirmation && form.password !== form.password_confirmation && (
              <div className="text-xs text-red-600">Les mots de passe ne correspondent pas</div>
            )}
          </div>
        );

      default:
        return null;
    }
  }

  return (
    <ToastProvider>
      <div className="min-h-screen relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-[#0B3B64] via-[#0B3B64]/90 to-[#0B3B64]/80" />
        <div className="absolute inset-0 opacity-30" style={{ backgroundImage: 'radial-gradient(white 1px, transparent 1px)', backgroundSize: '24px 24px' }} />

        <div className="relative z-10 flex min-h-screen items-center justify-center p-4 py-8">
          <div className="w-full max-w-3xl">
            <div className="text-center mb-6 text-white">
              <h1 className="text-2xl font-semibold mb-2">Demande d'immatriculation</h1>
              <p className="text-sm text-white/80">Créez votre dossier contribuable pour accéder à l'espace client.</p>
            </div>

            {/* Progress Steps */}
            <div className="mb-6 bg-white/10 backdrop-blur-sm rounded-lg p-4">
              <div className="flex items-center justify-between">
                {steps.map((step, index) => (
                  <React.Fragment key={index}>
                    <div className="flex flex-col items-center flex-1">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium transition-all ${
                        index < currentStep ? 'bg-green-500 text-white' :
                        index === currentStep ? 'bg-white text-[#0B3B64]' :
                        'bg-white/20 text-white/60'
                      }`}>
                        {index < currentStep ? <Check className="w-5 h-5" /> : index + 1}
                      </div>
                      <div className={`mt-2 text-xs text-center hidden sm:block ${
                        index === currentStep ? 'text-white font-medium' : 'text-white/60'
                      }`}>
                        {step.title}
                      </div>
                    </div>
                    {index < steps.length - 1 && (
                      <div className={`h-0.5 flex-1 mx-2 ${
                        index < currentStep ? 'bg-green-500' : 'bg-white/20'
                      }`} />
                    )}
                  </React.Fragment>
                ))}
              </div>
            </div>

            <Section>
              {currentStep === 0 && (
                <div className="mb-4 text-xs rounded-md bg-blue-50 border border-blue-200 text-blue-900 px-3 py-2">
                  <p className="font-semibold mb-1">Comment se déroule l'immatriculation ?</p>
                  <ol className="list-decimal ml-4 space-y-1">
                    <li>Vous remplissez ce formulaire avec vos informations exactes.</li>
                    <li>Votre demande est examinée et validée par l'administration fiscale.</li>
                    <li>Un <span className="font-medium">NIF</span> vous est attribué et un compte contribuable est créé.</li>
                    <li>Vous pourrez ensuite vous connecter à l'espace client avec votre NIF et votre mot de passe.</li>
                  </ol>
                </div>
              )}

              <div className="mb-4">
                <h2 className="text-lg font-semibold text-gray-900">{steps[currentStep].title}</h2>
                <p className="text-sm text-gray-600">{steps[currentStep].subtitle}</p>
              </div>

              <form onSubmit={onSubmit}>
                {renderStepContent()}

                {err && (
                  <div className="mt-4 text-xs px-3 py-2 rounded bg-red-50 border border-red-300 text-red-800">
                    {err}
                  </div>
                )}

                <div className="flex justify-between items-center mt-6 pt-4 border-t">
                  <button
                    type="button"
                    onClick={prevStep}
                    disabled={currentStep === 0}
                    className="flex items-center gap-2 px-4 py-2 rounded-md bg-gray-100 text-gray-700 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    Précédent
                  </button>

                  {currentStep < steps.length - 1 ? (
                    <button
                      type="button"
                      onClick={nextStep}
                      className="flex items-center gap-2 px-4 py-2 rounded-md bg-[#0B3B64] text-white hover:bg-[#0B3B64]/90 transition-colors"
                    >
                      Suivant
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  ) : (
                    <button
                      type="submit"
                      disabled={loading}
                      className="flex items-center gap-2 px-6 py-2 rounded-md bg-green-600 text-white hover:bg-green-700 disabled:opacity-50 transition-colors"
                    >
                      {loading ? 'Envoi…' : 'Envoyer la demande'}
                      <Check className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </form>

              <div className="text-xs text-gray-500 text-center mt-4 pt-4 border-t">
                Déjà immatriculé ? <a href="/app/login" className="underline underline-offset-2 text-[#0B3B64]">Retour à la connexion</a>
              </div>
            </Section>
          </div>
        </div>
      </div>
    </ToastProvider>
  );
}