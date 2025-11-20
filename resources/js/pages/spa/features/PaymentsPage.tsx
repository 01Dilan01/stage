import React from 'react';
import Section from '../ui/Section';
import BankCard from '@/pages/spa/ui/BankCard';
import Modal from '../ui/Modal';
import { useToast } from '../ui/Toast';
import { Api } from '../../../lib/api';

// Types
type Paiement = {
  id: number;
  declaration_id: number;
  ref_paiement: string;
  date_paiement?: string | null;
  created_at: string;
  statut?: 'en_attente' | 'valide' | 'rejete';
  reference_virement?: string;
};

type Declaration = {
  id: number;
  ref_declaration: string;
  periode_imposition: string;
  montant_total: string | number;
  echeance?: string;
  date_limite?: string;
  statut?: string;
};

type DueDecl = {
  id: number;
  ref_declaration: string;
  periode_imposition: string;
  montant_total: number;
  echeance?: string;
  deja_payee: boolean;
  date_paiement?: string;
  ref_paiement?: string;
  paiementStatut?: 'en_attente' | 'valide' | 'rejete';
  reference_virement?: string;
};

export default function PaymentsPage() {
  const [dues, setDues] = React.useState<DueDecl[]>([]);
  const [ok, setOk] = React.useState('');
  const [err, setErr] = React.useState('');
  const [loadingId, setLoadingId] = React.useState<number | null>(null);
  const [loadingList, setLoadingList] = React.useState<boolean>(false);
  const [confirmOpen, setConfirmOpen] = React.useState(false);
  const [confirmId, setConfirmId] = React.useState<number | null>(null);
  const [confirmAmount, setConfirmAmount] = React.useState<number>(0);
  const [confirmLabel, setConfirmLabel] = React.useState<string>('');
  const [referenceVirement, setReferenceVirement] = React.useState<string>('');
  const { addToast } = useToast();

  const [me, setMe] = React.useState<{ 
    contribuable_id?: number; 
    nif?: string; 
    raison_sociale?: string;
  } | null>(null);

  React.useEffect(() => {
    (async () => {
      try {
        const res: any = await Api.get('me');
        setMe({ 
          contribuable_id: res.contribuable_id, 
          nif: res.nif, 
          raison_sociale: res.raison_sociale || res.name 
        });
      } catch (e) {
        console.error('Erreur lors de la récupération des informations utilisateur:', e);
      }
    })();
  }, []);

  async function load() {
    setLoadingList(true);
    try { 
      setErr(''); 
      setOk(''); 
      setLoadingList(true);
      
      const [declsRes, paiesRes] = await Promise.all([
        Api('declarations', { method: 'GET', query: { per_page: 50 } }),
        Api('paiements', { method: 'GET', query: { per_page: 50 } })
      ]);
      
      // Gestion des différents formats de réponse de l'API
      const declarations = Array.isArray(declsRes) ? declsRes : (Array.isArray(declsRes?.data) ? declsRes.data : []);
      const paiements = Array.isArray(paiesRes) ? paiesRes : (Array.isArray(paiesRes?.data) ? paiesRes.data : []);
      
      console.log('Déclarations chargées:', declarations);
      console.log('Paiements chargés:', paiements);

      const paiementsParDeclaration = new Map<number, Paiement>();
      
      paiements
        .filter((p): p is Paiement & { declaration_id: number } => 
          p !== null && 
          typeof p === 'object' && 
          'declaration_id' in p
        )
        .forEach(p => {
          paiementsParDeclaration.set(Number(p.declaration_id), p);
        });

      const declarationsAvecPaiement = declarations
          .filter(
    (d): d is Declaration & { id: number } =>
      d &&
      typeof d === 'object' &&
      'id' in d &&
      d.statut === 'validee' // ← n’afficher que les déclarations validées
  )
        .map(d => {
          const paiement = paiementsParDeclaration.get(d.id);
          const montant = typeof d.montant_total === 'string' 
            ? parseFloat(d.montant_total) 
            : Number(d.montant_total) || 0;
          const statut = paiement?.statut;
          const isValidated = statut === 'valide';

          return {
            id: d.id,
            ref_declaration: d.ref_declaration || '',
            periode_imposition: d.periode_imposition || '',
            montant_total: montant,
            echeance: d.echeance || d.date_limite || undefined,
            deja_payee: isValidated,
            date_paiement: paiement?.date_paiement || paiement?.created_at,
            ref_paiement: paiement?.ref_paiement,
            paiementStatut: statut,
            reference_virement: paiement?.reference_virement,
          };
        })
        .sort((a, b) => {
          const dateA = a.echeance ? new Date(a.echeance).getTime() : 0;
          const dateB = b.echeance ? new Date(b.echeance).getTime() : 0;
          return dateA - dateB;
        });

      setDues(declarationsAvecPaiement);
      
    } catch (e: any) { 
      console.error('Erreur lors du chargement:', e);
      setErr('Erreur lors du chargement des données');
      addToast({ 
        tone: 'error', 
        message: 'Impossible de charger les déclarations. Veuillez réessayer.' 
      });
    } finally { 
      setLoadingList(false); 
    }
  }

  React.useEffect(() => { 
    load(); 
  }, []);

  function openConfirm(id: number, amount: number, label: string) {
    setConfirmId(id);
    setConfirmAmount(amount);
    setConfirmLabel(label);
    setReferenceVirement('');
    setConfirmOpen(true);
  }

  async function payNow(declarationId: number, amount: number) {
    try {
      setLoadingId(declarationId);
      setErr('');
      setOk('');

      // Vérifier si un paiement existe déjà pour cette déclaration
      const existingPaymentsRes = await Api('paiements', {
        method: 'GET',
        query: {
          declaration_id: declarationId,
          per_page: 5,
        },
      });

      const existingPayments = Array.isArray(existingPaymentsRes?.data)
        ? existingPaymentsRes.data
        : Array.isArray(existingPaymentsRes)
          ? existingPaymentsRes
          : [];

      const blockingPayment = existingPayments.find(p => p?.statut && p.statut !== 'rejete');
      if (blockingPayment) {
        const message =
          blockingPayment.statut === 'en_attente'
            ? 'Un paiement est déjà en attente de validation pour cette déclaration. Veuillez patienter que la DGI le traite.'
            : 'Un paiement validé existe déjà pour cette déclaration.';
        throw new Error(message);
      }

      // Créer un nouveau paiement
      const today = new Date().toISOString().slice(0, 10);
      const newPaymentRes = await Api('paiements', {
        method: 'POST',
        body: {
          declaration_id: declarationId,
          montant: amount,
          date_paiement: today,
          mode_paiement: 'virement',
          statut: 'valide',
          reference_virement: referenceVirement || `VIR-${Date.now()}`,
        },
        // S'assurer que les en-têtes sont corrects
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'X-Requested-With': 'XMLHttpRequest'
        }
      });
      
      const createdPayment = (newPaymentRes as any)?.data || newPaymentRes;
      setDues(prevDues =>
        prevDues.map(d =>
          d.id === declarationId
            ? {
                ...d,
                paiementStatut: 'en_attente',
                deja_payee: false,
                ref_paiement: createdPayment?.ref_paiement || d.ref_paiement,
                reference_virement: createdPayment?.reference_virement || referenceVirement || d.reference_virement,
                date_paiement: createdPayment?.date_paiement || createdPayment?.created_at || d.date_paiement,
              }
            : d,
        ),
      );
      
      setOk('Paiement enregistré. Il sera validé dès que l’administration aura vérifié votre justificatif.');
      
      addToast({
        tone: 'success',
        message: 'Paiement enregistré. En attente de validation par la DGI.',
        timeoutMs: 8000,
      });
    } catch (e: any) {
      const message = e.message || 'Une erreur est survenue lors du paiement';
      console.error('Erreur paiement:', e);
      setErr(message);
      addToast({ 
        tone: 'error', 
        message: message 
      });
    } finally { 
      setLoadingId(null); 
      setConfirmOpen(false); 
    }
  }

  return (
    <div className="space-y-8">
      {me && (
        <div className="bg-white p-4 rounded-lg shadow-sm border">
          <div className="flex flex-col space-y-3">
            {me.raison_sociale && (
              <div className="flex items-center">
                <svg className="w-5 h-5 text-gray-400 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
                <span className="font-medium text-gray-900">{me.raison_sociale}</span>
              </div>
            )}
            {me.nif && (
              <div className="flex items-center text-sm text-gray-600">
                <svg className="w-4 h-4 text-gray-400 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <span>NIF: <span className="font-mono bg-gray-50 px-2 py-0.5 rounded">{me.nif}</span></span>
              </div>
            )}
          </div>
        </div>
      )}

      <div className="bg-white p-6 rounded-lg shadow-sm border">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Paiement en Ligne</h1>
            <p className="mt-1 text-gray-600">
              Effectuez vos paiements par virement bancaire en toute sécurité.
            </p>
          </div>
          <div className="mt-4 md:mt-0">
            <button 
              onClick={load}
              className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              <svg className="-ml-1 mr-2 h-4 w-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              Actualiser
            </button>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
            <div className="px-6 py-4 border-b flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">Déclarations à payer</h2>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                {dues.length} déclaration{dues.length !== 1 ? 's' : ''}
              </span>
            </div>
            
            <div className="p-6">
              <div className="mb-4 text-sm bg-blue-50 border border-blue-100 p-3 rounded-lg text-blue-900">
                <p className="font-medium">Important</p>
                <p>Seules les déclarations <span className="font-semibold">validées par l'administration</span> apparaissent ici. Après paiement, le statut reste « En attente » jusqu’à validation par la DGI.</p>
                <p className="mt-1">Vous ne pourrez refaire un paiement que si le précédent est explicitement rejeté.</p>
              </div>
              
              {loadingList ? (
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="animate-pulse p-5 rounded-xl border border-gray-200">
                      <div className="flex justify-between">
                        <div className="space-y-3 w-2/3">
                          <div className="h-5 bg-gray-200 rounded w-3/4"></div>
                          <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                          <div className="h-3 bg-gray-200 rounded w-2/3"></div>
                        </div>
                        <div className="flex flex-col items-end space-y-2">
                          <div className="h-6 bg-gray-200 rounded w-24"></div>
                          <div className="h-8 bg-gray-200 rounded-full w-32"></div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : dues.length === 0 ? (
                <div className="text-center py-10 bg-gray-50 rounded-lg">
                  <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  <h3 className="mt-2 text-sm font-medium text-gray-900">Aucune déclaration à payer</h3>
                  <p className="mt-1 text-sm text-gray-500 max-w-md mx-auto">
                    Toutes vos déclarations sont à jour. Revenez après votre prochaine déclaration validée.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {dues.map((d) => (
                    <div 
                      key={d.id} 
                      className={`group relative overflow-hidden rounded-xl border bg-white p-5 transition-all duration-200 ${
                        d.deja_payee 
                          ? 'border-green-100 bg-green-50' 
                          : 'border-gray-200 hover:border-blue-300 hover:shadow-md'
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center">
                            <div className={`flex-shrink-0 h-3 w-3 rounded-full mr-3 ${
                              d.deja_payee ? 'bg-green-400' : 'bg-yellow-400 animate-pulse'
                            }`}></div>
                            <h3 className="text-lg font-semibold text-gray-900 truncate">
                              TVA {d.periode_imposition}
                            </h3>
                            <span className="ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                              {d.ref_declaration}
                            </span>
                          </div>
                          
                          <div className="mt-2 flex flex-wrap items-center text-sm text-gray-500">
                            {d.echeance && (
                              <div className="flex items-center mr-4">
                                <svg className="flex-shrink-0 mr-1.5 h-4 w-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                </svg>
                                <span>Échéance: <span className="font-medium">{new Date(d.echeance).toLocaleDateString()}</span></span>
                              </div>
                            )}
                          </div>
                          
                          <p className="mt-2 text-sm text-gray-600">
                            <span className="font-medium">Conseil :</span> Indiquez la référence <span className="font-mono bg-gray-100 px-1.5 py-0.5 rounded text-xs">{d.ref_declaration}</span> dans le motif de virement.
                          </p>
                        </div>
                        
                        <div className="mt-4 sm:mt-0 sm:ml-4 flex flex-col items-end">
                          <div className="text-2xl font-bold text-gray-900 mb-2">
                            {Number(d.montant_total).toLocaleString()} MGA
                          </div>
                          
                          {d.paiementStatut === 'valide' ? (
                            <div className="flex flex-col items-end space-y-2">
                              <div className="flex items-center bg-gray-100 text-gray-600 px-3 py-1.5 rounded-full text-sm font-medium">
                                <svg className="-ml-0.5 mr-1.5 h-4 w-4 text-gray-500" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                </svg>
                                Paiement déjà effectué
                              </div>
                            </div>
                          ) : d.paiementStatut === 'en_attente' ? (
                            <div className="flex flex-col items-end space-y-2">
                              <div className="flex items-center bg-amber-50 text-amber-700 px-3 py-1.5 rounded-full text-sm font-medium">
                                <svg className="-ml-0.5 mr-1.5 h-4 w-4 text-amber-500" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm.75-4.25a.75.75 0 11-1.5 0v-1.5a.75.75 0 011.5 0v1.5zm0-6.5a.75.75 0 11-1.5 0v4a.75.75 0 011.5 0v-4z" clipRule="evenodd" />
                                </svg>
                                Paiement en attente de validation
                              </div>
                              <p className="text-xs text-amber-700 text-right">Vous serez notifié dès que l’administration l’aura traité.</p>
                            </div>
                          ) : (
                            <div className="flex flex-col items-end space-y-2">
                              <button
                                onClick={(e) => {
                                  e.preventDefault();
                                  openConfirm(
                                    d.id, 
                                    Number(d.montant_total), 
                                    `TVA ${d.periode_imposition} · ${d.ref_declaration}` 
                                  );
                                }}
                                disabled={loadingId === d.id}
                                className={`inline-flex items-center justify-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white ${
                                  loadingId === d.id 
                                    ? 'bg-blue-400' 
                                    : 'bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500'
                                } ${loadingId === d.id ? 'opacity-50 cursor-not-allowed' : ''}`}
                              >
                                {loadingId === d.id ? (
                                  <>
                                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                    </svg>
                                    Traitement...
                                  </>
                                ) : (
                                  'Payer maintenant (virement)'
                                )}
                              </button>
                              {d.paiementStatut === 'rejete' && (
                                <span className="text-xs text-red-600 font-medium">Paiement rejeté — veuillez soumettre un nouveau virement.</span>
                              )}
                              {d.echeance && new Date(d.echeance) < new Date() && (
                                <span className="text-xs text-red-600 font-medium">
                                  Échéance dépassée
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="sticky top-6 h-fit">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
            <div className="px-6 py-4 bg-gradient-to-r from-blue-600 to-blue-700">
              <h3 className="text-lg font-semibold text-white">Virement Bancaire</h3>
              <p className="text-blue-100 text-sm mt-1">Utilisez l'un des comptes ci-dessous</p>
            </div>
            
            <div className="p-5 space-y-5">
              <div className="space-y-4">
                <BankCard 
                  title="Banque: BNI Madagascar" 
                  account="123 456 789 01" 
                  code="DGI-TVA-2024" 
                  tone="blue"
                  icon={
                    <svg className="h-6 w-6 text-blue-500" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm.31-8.86c-1.77-.45-2.34-.94-2.34-1.67 0-.84.79-1.43 2.1-1.43 1.38 0 1.9.66 1.94 1.64h1.71c-.05-1.34-.87-2.57-2.49-2.97V5H10.9v1.69c-1.51.32-2.72 1.3-2.72 2.81 0 1.97 1.5 2.98 3.45 3.51 1.77.46 2.34.94 2.34 1.67 0 .53-.39 1.39-2.1 1.39-1.6 0-2.23-.72-2.32-1.64H8.04c.1 1.7 1.36 2.66 2.86 2.97V19h2.34v-1.67c1.52-.29 2.72-1.16 2.73-2.77-.01-2.2-1.9-3.12-3.66-3.56z"/>
                    </svg>
                  }
                />
                
                <BankCard 
                  title="Banque: BOA Madagascar" 
                  account="987 654 321 09" 
                  code="DGI-TVA-2024" 
                  tone="green"
                  icon={
                    <svg className="h-6 w-6 text-green-500" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm.31-8.86c-1.77-.45-2.34-.94-2.34-1.67 0-.84.79-1.43 2.1-1.43 1.38 0 1.9.66 1.94 1.64h1.71c-.05-1.34-.87-2.57-2.49-2.97V5H10.9v1.69c-1.51.32-2.72 1.3-2.72 2.81 0 1.97 1.5 2.98 3.45 3.51 1.77.46 2.34.94 2.34 1.67 0 .53-.39 1.39-2.1 1.39-1.6 0-2.23-.72-2.32-1.64H8.04c.1 1.7 1.36 2.66 2.86 2.97V19h2.34v-1.67c1.52-.29 2.72-1.16 2.73-2.77-.01-2.2-1.9-3.12-3.66-3.56z"/>
                    </svg>
                  }
                />
              </div>
              
              <div className="p-4 bg-blue-50 rounded-lg border border-blue-100">
                <h4 className="font-medium text-blue-800 mb-2 flex items-center">
                  <svg className="w-5 h-5 mr-2 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  Instructions importantes
                </h4>
                <ul className="text-sm text-gray-600 space-y-1.5">
                  <li className="flex items-start">
                    <span className="text-blue-500 mr-2">•</span>
                    <span>Indiquez dans le motif : <span className="font-medium">NIF {me?.nif || '2025XXXXXXX'}</span></span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-blue-500 mr-2">•</span>
                    <span>Précisez la <span className="font-medium">référence de déclaration</span></span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-blue-500 mr-2">•</span>
                    <span>Conservez votre reçu bancaire</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-blue-500 mr-2">•</span>
                    <span>Le traitement peut prendre 24-48h</span>
                  </li>
                </ul>
              </div>
            
            </div>
          </div>
        </div>
      </div>

      <Modal
        open={confirmOpen}
        onCancel={() => setConfirmOpen(false)}
        title="Confirmer le paiement"
        actions={[
          {
            children: 'Annuler',
            onClick: () => setConfirmOpen(false),
            variant: 'secondary',
          },
          {
            children: 'Confirmer',
            onClick: () => {
              if (confirmId) {
                payNow(confirmId, confirmAmount);
              }
            },
            disabled: loadingId !== null,
            loading: loadingId !== null,
          },
        ]}
      >
        <div className="space-y-4">
          <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
            <h4 className="font-medium text-gray-900 mb-1">Résumé du paiement</h4>
            <div className="flex justify-between items-center py-2 border-b border-blue-100">
              <span className="text-gray-600">Désignation</span>
              <span className="font-medium text-gray-900">{confirmLabel}</span>
            </div>
            <div className="flex justify-between items-center py-2">
              <span className="text-gray-600">Montant à payer</span>
              <span className="text-2xl font-bold text-gray-900">{confirmAmount.toLocaleString()} MGA</span>
            </div>
          </div>
          
          <div>
            <label htmlFor="reference" className="block text-sm font-medium text-gray-700 mb-1">
              Référence de virement
              <span className="text-red-500 ml-1">*</span>
            </label>
            <input
              type="text"
              id="reference"
              className="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm py-2 px-3 border"
              placeholder={`Référence du reçu bancaire (ex: RIB${me?.nif || '2025XXXXXXX'}-123456)`}
              value={referenceVirement}
              onChange={(e) => setReferenceVirement(e.target.value)}
              required
            />
            <p className="mt-1 text-xs text-gray-500">
              Indiquez la référence du reçu bancaire fournie par votre banque lors du paiement.
            </p>
          </div>
          
          <div className="p-3 bg-yellow-50 border-l-4 border-yellow-400 rounded-r">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-yellow-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-yellow-800">Instructions importantes</h3>
                <div className="mt-1 text-sm text-yellow-700">
                  <ul className="list-disc pl-5 space-y-1">
                    <li>Effectuez le virement sur l'un des comptes indiqués</li>
                    <li>Utilisez la référence exacte ci-dessus</li>
                    <li>Conservez le justificatif de virement</li>
                    <li>Le traitement peut prendre 24-48h ouvrées</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
          
          <div className="flex items-start">
            <div className="flex items-center h-5">
              <input
                id="terms"
                name="terms"
                type="checkbox"
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                required
              />
            </div>
            <div className="ml-3 text-sm">
              <label htmlFor="terms" className="font-medium text-gray-700">
                Je certifie avoir effectué le virement avec les informations fournies
              </label>
              <p className="text-gray-500">
                En cochant cette case, vous confirmez que les informations sont exactes.
              </p>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
}