import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { Tabs, TabsList, TabsTrigger } from '../../../../../components/ui/tabs';
import { Api } from '../../../../../lib/api';
import { useToast } from '../../../../../components/ui/toast';
import { PaymentsAdminMenu } from './index';

interface Payment {
  id: number;
  ref_paiement: string;
  date_paiement: string;
  montant: number;
  statut: 'en_attente' | 'valide' | 'rejete';
  declaration_id: number;
  contribuable: {
    id: number;
    raison_sociale: string;
    nif: string;
  };
  created_at: string;
  reference_virement?: string;
  declaration?: {
    ref_declaration?: string;
    periode_imposition?: string;
  };
}

interface PaymentsAdminPageProps {
  tab?: string;
}

export default function PaymentsAdminPage({ tab = 'en-attente' }: PaymentsAdminPageProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const { addToast } = useToast();
  const [payments, setPayments] = useState<Payment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Mettre à jour l'URL lorsque l'onglet change
  const handleTabChange = (value: string) => {
    navigate(`/app/admin/paiements/${value}`, { replace: true });
  };
  
  // Mettre à jour l'onglet actif lorsque l'URL change
  useEffect(() => {
    const currentTab = location.pathname.split('/').pop();
    if (currentTab === 'paiements') {
      navigate('/app/admin/paiements/en-attente', { replace: true });
    }
  }, [location.pathname, navigate]);

  const fetchPayments = React.useCallback(async () => {
    try {
      setIsLoading(true);
      const endpoint = tab === 'historique'
        ? 'admin/paiements/valides'
        : 'admin/paiements/en-attente';

      const response = await Api(endpoint);
      const rows = Array.isArray(response?.data)
        ? response.data
        : Array.isArray(response)
          ? response
          : [];
      setPayments(rows as Payment[]);
      setError(null);
    } catch (err) {
      console.error('Erreur lors du chargement des paiements:', err);
      setError('Erreur lors du chargement des paiements');
      addToast({
        variant: 'destructive',
        message: 'Impossible de charger les paiements',
        timeoutMs: 3000,
      });
    } finally {
      setIsLoading(false);
    }
  }, [tab, addToast]);

  useEffect(() => {
    fetchPayments();
  }, [fetchPayments]);


  // Mettre à jour le statut d'un paiement
  const handleUpdateStatus = async (id: number, status: 'valide' | 'rejete') => {
    if (window.confirm(`Êtes-vous sûr de vouloir ${status === 'valide' ? 'valider' : 'rejeter'} ce paiement ?`)) {
      try {
        await Api(`admin/paiements/${id}/status`, {
          method: 'PUT',
          body: { statut: status }
        });
        
        await fetchPayments();
        
        addToast({
          variant: 'success',
          message: `Paiement ${status === 'valide' ? 'validé' : 'rejeté'} avec succès`,
          timeoutMs: 3000
        });
      } catch (err) {
        console.error('Erreur lors de la mise à jour du statut:', err);
        addToast({
          variant: 'destructive',
          message: 'Erreur lors de la mise à jour du statut',
          timeoutMs: 3000
        });
      }
    }
  };

  // Fonction utilitaire pour formater les dates
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (isLoading) return <div className="p-8 text-center">Chargement des paiements...</div>;
  if (error) return <div className="p-8 text-center text-red-500">{error}</div>;

  return (
    <div className="flex-1">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Gestion des paiements</h1>
        <p className="mt-1 text-sm text-gray-500">
          {tab === 'historique' 
            ? 'Historique des validations de paiement' 
            : 'Paiements en attente de validation'}
        </p>
      </div>

      <Tabs 
        value={tab} 
        onValueChange={handleTabChange}
        className="mb-6"
      >
        <TabsList>
          <TabsTrigger value="en-attente">En attente</TabsTrigger>
          <TabsTrigger value="historique">Historique</TabsTrigger>
        </TabsList>
      </Tabs>

      {/* Contenu principal */}
      <div className="flex-1">
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-medium text-gray-900">
              {tab === 'historique' ? 'Historique des validations' : 'Paiements en attente'}
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              {tab === 'historique' 
                ? 'Liste des paiements validés ou rejetés' 
                : 'Paiements en attente de validation'}
            </p>
          </div>
          
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Référence
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Montant
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Contribuable
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Déclaration
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Statut
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {payments.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-4 text-center text-gray-500">
                      {tab === 'historique' 
                        ? 'Aucun historique de paiement disponible' 
                        : 'Aucun paiement en attente de validation'}
                    </td>
                  </tr>
                ) : (
                  payments.map((payment) => (
                    <tr key={payment.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {payment.ref_paiement}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {formatDate(payment.date_paiement || payment.created_at)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {payment.montant.toLocaleString('fr-MG')} MGA
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        <div>{payment.contribuable.raison_sociale}</div>
                        <div className="text-gray-400">NIF: {payment.contribuable.nif}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        <div>{payment.declaration?.ref_declaration || `#${payment.declaration_id}`}</div>
                        <div className="text-gray-400">Période : {payment.declaration?.periode_imposition || '—'}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                          payment.statut === 'valide' 
                            ? 'bg-green-100 text-green-800' 
                            : payment.statut === 'rejete'
                            ? 'bg-red-100 text-red-800'
                            : 'bg-yellow-100 text-yellow-800'
                        }`}>
                          {payment.statut === 'valide' 
                            ? 'Validé' 
                            : payment.statut === 'rejete'
                            ? 'Rejeté'
                            : 'En attente'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                        {payment.reference_virement && (
                          <div className="text-xs text-gray-500">Réf. virement : {payment.reference_virement}</div>
                        )}
                        {payment.statut === 'en_attente' && (
                          <>
                            <button
                              onClick={() => handleUpdateStatus(payment.id, 'valide')}
                              className="text-green-600 hover:text-green-900 mr-3 px-3 py-1 border border-green-200 rounded hover:bg-green-50"
                              disabled={isLoading}
                            >
                              Valider
                            </button>
                            <button
                              onClick={() => handleUpdateStatus(payment.id, 'rejete')}
                              className="text-red-600 hover:text-red-900 px-3 py-1 border border-red-200 rounded hover:bg-red-50"
                              disabled={isLoading}
                            >
                              Rejeter
                            </button>
                          </>
                        )}
                        {tab === 'historique' && (
                          <button
                            onClick={() => navigate(`/app/consultation/paiements/${payment.id}`)}
                            className="text-indigo-600 hover:text-indigo-900 px-3 py-1 border border-indigo-200 rounded hover:bg-indigo-50"
                          >
                            Voir détails
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
