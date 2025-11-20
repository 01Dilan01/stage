import React, { useState, useEffect } from 'react';
import { Api } from '../../../../lib/api';
import { useToast } from '../../../../components/ui/toast';
// Formatage de date simple sans dépendance externe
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
}

export default function AdminPaymentsPage() {
  const { addToast } = useToast();
  const [payments, setPayments] = useState<Payment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Récupérer les paiements en attente
  useEffect(() => {
    const fetchPayments = async () => {
      try {
        setIsLoading(true);
        const response = await Api('admin/paiements/en-attente');
        setPayments(response.data || []);
        setError(null);
      } catch (err) {
        console.error('Erreur lors du chargement des paiements:', err);
        setError('Erreur lors du chargement des paiements');
        addToast({
          variant: 'destructive',
          message: 'Impossible de charger les paiements',
          duration: 3000
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchPayments();
  }, [addToast]);

  // Mettre à jour le statut d'un paiement
  const handleUpdateStatus = async (id: number, status: 'valide' | 'rejete') => {
    if (window.confirm(`Êtes-vous sûr de vouloir ${status === 'valide' ? 'valider' : 'rejeter'} ce paiement ?`)) {
      try {
        await Api(`admin/paiements/${id}/status`, {
          method: 'PUT',
          body: { statut: status }
        });
        
        // Mettre à jour l'état local
        setPayments(prevPayments => 
          prevPayments.filter(payment => payment.id !== id)
        );
        
        addToast({
          variant: 'success',
          message: `Paiement ${status === 'valide' ? 'validé' : 'rejeté'} avec succès`,
          duration: 3000
        });
      } catch (err) {
        console.error('Erreur lors de la mise à jour du statut:', err);
        addToast({
          variant: 'destructive',
          message: 'Erreur lors de la mise à jour du statut',
          duration: 3000
        });
      }
    }
  };

  if (isLoading) return <div className="p-8 text-center">Chargement des paiements en attente...</div>;
  if (error) return <div className="p-8 text-center text-red-500">{error}</div>;

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-6">Validation des paiements</h1>
      
      <div className="bg-white rounded-lg shadow overflow-hidden">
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
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {payments?.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-6 py-4 text-center text-gray-500">
                  Aucun paiement en attente de validation
                </td>
              </tr>
            ) : (
              payments?.map((payment) => (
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
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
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
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
