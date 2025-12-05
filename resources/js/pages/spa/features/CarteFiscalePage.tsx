import React from 'react';
import Section from '../ui/Section';
import { Api, getToken } from '../../../lib/api';
import Skeleton from '../ui/Skeleton';
import { QRCodeSVG } from 'qrcode.react';

type Carte = {
  id: number;
  num_carte?: string;
  raison_sociale: string;
  nif: string;
  statut: 'active' | 'expiree' | string;
  date_delivrance: string;
  date_expiration?: string | null;
  mention?: string | null;
  code_authentification?: string;
  full_card_data?: {
    type_contribuable?: string;
    regime_fiscal?: string;
    date_creation?: string;
    date_debut_activite?: string;
    adresse_professionnelle?: string;
    nature_activite?: string;
  };
};

export default function CarteFiscalePage() {
  const [carte, setCarte] = React.useState<Carte | null>(null);
  const [showMoreInfo, setShowMoreInfo] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [err, setErr] = React.useState('');

  const [me, setMe] = React.useState<{ nif?: string; raison_sociale?: string } | null>(null);

  React.useEffect(() => {
    (async () => {
      try {
        const res: any = await Api.get('me');
        setMe({ nif: res.nif, raison_sociale: res.raison_sociale || res.name });
      } catch {}
    })();
  }, []);

  async function load() {
    try {
      setLoading(true); setErr('');
      const res = await Api('cartes/active', { method: 'GET' });
      const payload = (res as any)?.data || res;

      if (!payload) {
        setCarte(null);
        return;
      }

      const mapped: Carte = {
        id: payload.id,
        num_carte: payload.num_carte,
        raison_sociale: payload.contribuable?.nom_ou_raison_sociale ?? '',
        nif: payload.contribuable?.nif ?? '',
        statut: payload.statut,
        date_delivrance: payload.date_delivrance,
        date_expiration: payload.date_expiration,
        mention: payload.mention,
        code_authentification: payload.qr_code_token,
        full_card_data: payload.full_card_data,
      };

      setCarte(mapped);
    } catch (e:any) {
      setErr(e.message || 'Erreur');
      setCarte(null);
    }
    finally { setLoading(false); }
  }

  React.useEffect(() => { load(); }, []);

  async function printPdf() {
    if (!carte) return;
    try {
      const token = getToken();
      const res = await fetch(`/api/cartes/${carte.id}/pdf`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!res.ok) {
        // On laisse l’API wrapper gérer les messages si besoin, ici on affiche juste une erreur générique
        console.error('Erreur HTTP', res.status);
        return;
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      window.open(url, '_blank');
    } catch (e) {
      console.error(e);
    }
  }

  return (
    <div className="space-y-6">
      {me && (
        <div className="text-xs rounded-md border bg-[var(--muted)] text-[var(--muted-foreground)] px-3 py-2 flex flex-wrap items-center gap-2">
          <span className="font-medium">Vous êtes connecté en tant que</span>
          {me.raison_sociale && <span>{me.raison_sociale}</span>}
          {me.nif && <span>· NIF : <span className="font-mono">{me.nif}</span></span>}
        </div>
      )}
      <div>
        <h2 className="text-2xl font-semibold text-gray-900">Carte Fiscale Virtuelle</h2>
        <p className="text-gray-600">Consultez et imprimez votre carte fiscale. Le PDF contient un QR/Code d'authentification permettant de vérifier l'authenticité.</p>
      </div>

      <Section>
        <div className="max-w-3xl mx-auto">
          {loading && (
            <div className="bg-white rounded-2xl shadow-sm border p-8 animate-in fade-in-0 slide-in-from-bottom-1">
              <div className="flex flex-col items-center gap-2 mb-6">
                <div className="w-14 h-14 rounded-lg bg-gray-200/80 animate-pulse" />
                <div className="h-6 w-56 bg-gray-200/80 rounded animate-pulse" />
                <div className="h-4 w-40 bg-gray-200/80 rounded animate-pulse" />
              </div>
              <div className="grid sm:grid-cols-2 gap-6 text-sm">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="space-y-2">
                    <div className="h-4 w-28 bg-gray-200/80 rounded animate-pulse" />
                    <div className="h-5 w-60 bg-gray-200/80 rounded animate-pulse" />
                  </div>
                ))}
              </div>
              <div className="mt-6 h-4 w-64 bg-gray-200/80 rounded animate-pulse" />
              <div className="mt-4 flex items-center gap-3">
                <div className="h-9 w-40 bg-gray-200/80 rounded animate-pulse" />
                <div className="h-9 w-40 bg-gray-200/80 rounded animate-pulse" />
              </div>
            </div>
          )}
          {err && <div className="text-xs px-2 py-1 rounded bg-red-50 border border-red-300 text-red-800">{err}</div>}
          {!loading && !err && !carte && (
            <div className="text-sm text-gray-600">
              Aucune carte fiscale active trouvée. Votre carte sera disponible dès qu’un paiement aura été validé par l’administration.
            </div>
          )}
          {carte && (
            <div className="bg-white rounded-2xl shadow-sm border p-8">
              <div className="flex flex-col items-center gap-2 mb-6">
                <div className="p-2 rounded-xl border bg-white">
                  <QRCodeSVG
                    value={JSON.stringify({
                      num_carte: carte.num_carte,
                      raison_sociale: carte.raison_sociale,
                      nif: carte.nif,
                      statut: carte.statut,
                      date_delivrance: carte.date_delivrance,
                      date_expiration: carte.date_expiration,
                    })}
                    size={100}
                    bgColor="#ffffff"
                    fgColor="#0f172a"
                    includeMargin
                  />
                </div>
                <h3 className="text-xl font-semibold tracking-wide">CARTE FISCALE VIRTUELLE</h3>
                <div className="text-[var(--muted-foreground)] text-sm">ASSUJETTI À LA TVA</div>
              </div>
              <div className="grid sm:grid-cols-2 gap-6 text-sm">
                <div>
                  <div className="text-gray-500">Numéro de carte</div>
                  <div className="font-semibold text-gray-900">{carte.num_carte || '—'}</div>
                </div>
                <div>
                  <div className="text-gray-500">Raison Sociale</div>
                  <div className="font-semibold text-gray-900">{carte.raison_sociale}</div>
                </div>
                <div>
                  <div className="text-gray-500">NIF</div>
                  <div className="font-semibold text-gray-900">{carte.nif}</div>
                </div>
                <div>
                  <div className="text-gray-500">Statut Fiscal</div>
                  <div className={`font-semibold ${carte.statut === 'active' ? 'text-emerald-600' : 'text-red-600'}`}>
                    {carte.statut === 'active' ? 'Active' : 'Expirée'}
                  </div>
                  <div className="text-xs text-gray-500 mt-1">
                    {carte.statut === 'active' ? 'Carte utilisable immédiatement.' : 'La carte a expiré. Renouvelez en soumettant une nouvelle déclaration et paiement.'}
                  </div>
                </div>
                <div>
                  <div className="text-gray-500">Date d'émission</div>
                  <div className="font-semibold text-gray-900">{carte.date_delivrance}</div>
                </div>
                <div>
                  <div className="text-gray-500">Valide jusqu'au</div>
                  <div className="font-semibold text-gray-900">{carte.date_expiration || '—'}</div>
                </div>
                <div>
                  <div className="text-gray-500">Type de contribuable</div>
                  <div className="font-semibold text-gray-900">{carte.full_card_data?.type_contribuable || '—'}</div>
                </div>
                <div>
                  <div className="text-gray-500">Régime fiscal</div>
                  <div className="font-semibold text-gray-900">{carte.full_card_data?.regime_fiscal || '—'}</div>
                </div>
              </div>
              {carte.mention && (
                <div className="mt-6 text-sm text-gray-600">{carte.mention}</div>
              )}

              <button 
                onClick={() => setShowMoreInfo(!showMoreInfo)}
                className="mt-4 text-sm text-blue-600 hover:underline flex items-center gap-1"
              >
                {showMoreInfo ? 'Moins d\'informations' : 'Plus d\'informations'}
                <svg 
                  className={`w-4 h-4 transition-transform ${showMoreInfo ? 'rotate-180' : ''}`} 
                  fill="none" 
                  stroke="currentColor" 
                  viewBox="0 0 24 24" 
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              {showMoreInfo && (
                <div className="mt-4 pt-4 border-t border-gray-100">
                  <h4 className="font-medium text-gray-700 mb-3">Informations complémentaires</h4>
                  <div className="grid sm:grid-cols-2 gap-6 text-sm">
                    <div>
                      <div className="text-gray-500">Date de création</div>
                      <div className="font-medium text-gray-900">
                        {carte.full_card_data?.date_creation || '—'}
                      </div>
                    </div>
                    <div>
                      <div className="text-gray-500">Date de début d'activité</div>
                      <div className="font-medium text-gray-900">
                        {carte.full_card_data?.date_debut_activite || '—'}
                      </div>
                    </div>
                    <div>
                      <div className="text-gray-500">Adresse professionnelle</div>
                      <div className="font-medium text-gray-900">
                        {carte.full_card_data?.adresse_professionnelle || '—'}
                      </div>
                    </div>
                    <div>
                      <div className="text-gray-500">Nature de l'activité</div>
                      <div className="font-medium text-gray-900">
                        {carte.full_card_data?.nature_activite || '—'}
                      </div>
                    </div>
                  </div>
                </div>
              )}
              <div className="mt-2 text-xs text-gray-500">Code d'authentification: {carte.code_authentification || '—'} — Scannez le QR ou vérifiez ce code sur le portail pour confirmer l'authenticité.</div>
              <div className="mt-4 flex items-center gap-3">
                <button onClick={printPdf} className="px-4 py-2 rounded-md bg-[var(--primary)] text-[var(--primary-foreground)] transition-transform active:scale-95">Imprimer la Carte</button>
                <button onClick={printPdf} className="px-4 py-2 rounded-md border transition-transform active:scale-95">Télécharger PDF</button>
              </div>
              <div className="mt-3 text-xs text-gray-500">Conseil: Conservez le PDF signé pour vos démarches administratives. Le document inclut les informations nécessaires au contrôle.</div>
            </div>
          )}
        </div>
      </Section>
    </div>
  );
}
