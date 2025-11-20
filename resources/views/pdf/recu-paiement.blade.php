<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="utf-8">
    <title>Reçu de Paiement - {{ $paiement->ref_paiement }}</title>
    <style>
        body { 
            font-family: DejaVu Sans, Arial, sans-serif; 
            font-size: 12px; 
            line-height: 1.4;
            margin: 0;
            padding: 20px;
        }
        .header { 
            text-align: center; 
            margin-bottom: 30px; 
            border-bottom: 2px solid #333; 
            padding-bottom: 15px;
        }
        .header-title { 
            font-size: 20px; 
            font-weight: bold; 
            margin-bottom: 5px;
        }
        .header-sub { 
            font-size: 12px; 
            color: #555; 
        }
        .section {
            margin-bottom: 20px;
        }
        .section-title {
            font-size: 14px;
            font-weight: bold;
            margin-bottom: 10px;
            color: #333;
            border-bottom: 1px solid #ccc;
            padding-bottom: 3px;
        }
        .info-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 15px;
            margin-bottom: 20px;
        }
        .info-item {
            margin-bottom: 8px;
        }
        .info-label {
            font-weight: bold;
            color: #555;
            display: inline-block;
            width: 120px;
        }
        .info-value {
            color: #333;
        }
        .amount-section {
            background: #f5f5f5;
            padding: 15px;
            border-radius: 5px;
            text-align: center;
            margin: 20px 0;
        }
        .amount-label {
            font-size: 14px;
            color: #666;
            margin-bottom: 5px;
        }
        .amount-value {
            font-size: 24px;
            font-weight: bold;
            color: #333;
        }
        .status {
            display: inline-block;
            padding: 4px 12px;
            border-radius: 20px;
            font-size: 12px;
            font-weight: bold;
            text-transform: uppercase;
        }
        .status-valide {
            background: #d4edda;
            color: #155724;
            border: 1px solid #c3e6cb;
        }
        .footer {
            margin-top: 40px;
            padding-top: 20px;
            border-top: 1px solid #ccc;
            text-align: center;
            color: #666;
            font-size: 11px;
        }
        .watermark {
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%) rotate(-45deg);
            font-size: 72px;
            color: rgba(0, 0, 0, 0.1);
            font-weight: bold;
            z-index: -1;
        }
        .logo {
            text-align: center;
            margin-bottom: 10px;
        }
        .logo-text {
            font-size: 16px;
            font-weight: bold;
            color: #333;
        }
    </style>
</head>
<body>
    <div class="watermark">VALIDÉ</div>
    
    <div class="logo">
        <div class="logo-text">DIRECTION GÉNÉRALE DES IMPÔTS</div>
        <div class="header-sub">Direction Générale des Impôts - Madagascar</div>
    </div>

    <div class="header">
        <div class="header-title">REÇU DE PAIEMENT</div>
        <div class="header-sub">Référence: {{ $paiement->ref_paiement }}</div>
    </div>

    <div class="section">
        <div class="section-title">INFORMATIONS DU CONTRIBUABLE</div>
        <div class="info-grid">
            <div>
                <div class="info-item">
                    <span class="info-label">Nom/Raison:</span>
                    <span class="info-value">{{ $contribuable->nom_ou_raison_sociale ?? 'N/A' }}</span>
                </div>
                <div class="info-item">
                    <span class="info-label">NIF:</span>
                    <span class="info-value">{{ $contribuable->nif ?? 'N/A' }}</span>
                </div>
                <div class="info-item">
                    <span class="info-label">Adresse:</span>
                    <span class="info-value">{{ $contribuable->adresse ?? 'N/A' }}</span>
                </div>
            </div>
            <div>
                <div class="info-item">
                    <span class="info-label">Téléphone:</span>
                    <span class="info-value">{{ $contribuable->telephone ?? 'N/A' }}</span>
                </div>
                <div class="info-item">
                    <span class="info-label">Email:</span>
                    <span class="info-value">{{ $contribuable->email ?? 'N/A' }}</span>
                </div>
                <div class="info-item">
                    <span class="info-label">Statut:</span>
                    <span class="info-value">{{ $contribuable->statut ?? 'N/A' }}</span>
                </div>
            </div>
        </div>
    </div>

    <div class="section">
        <div class="section-title">DÉTAILS DU PAIEMENT</div>
        <div class="info-grid">
            <div>
                <div class="info-item">
                    <span class="info-label">Référence:</span>
                    <span class="info-value">{{ $paiement->ref_paiement }}</span>
                </div>
                <div class="info-item">
                    <span class="info-label">Date paiement:</span>
                    <span class="info-value">{{ \Carbon\Carbon::parse($paiement->date_paiement)->format('d/m/Y') }}</span>
                </div>
                <div class="info-item">
                    <span class="info-label">Mode paiement:</span>
                    <span class="info-value">{{ strtoupper($paiement->mode_paiement) }}</span>
                </div>
            </div>
            <div>
                <div class="info-item">
                    <span class="info-label">Banque:</span>
                    <span class="info-value">{{ $paiement->banque_payeur ?? 'N/A' }}</span>
                </div>
                <div class="info-item">
                    <span class="info-label">RIB:</span>
                    <span class="info-value">{{ $paiement->rib_payeur ?? 'N/A' }}</span>
                </div>
                <div class="info-item">
                    <span class="info-label">Référence virement:</span>
                    <span class="info-value">{{ $paiement->reference_virement ?? 'N/A' }}</span>
                </div>
                <div style="margin-top: 10px; font-size: 10px; color: #666; font-style: italic;">
                    * La référence de virement correspond à la référence du reçu bancaire fournie par la banque lors du paiement
                </div>
            </div>
        </div>
    </div>

    @if($declaration)
    <div class="section">
        <div class="section-title">DÉCLARATION CONCERNÉE</div>
        <div class="info-grid">
            <div>
                <div class="info-item">
                    <span class="info-label">Référence:</span>
                    <span class="info-value">{{ $declaration->ref_declaration ?? 'N/A' }}</span>
                </div>
                <div class="info-item">
                    <span class="info-label">Période:</span>
                    <span class="info-value">{{ $declaration->periode_imposition ?? 'N/A' }}</span>
                </div>
            </div>
            <div>
                <div class="info-item">
                    <span class="info-label">Date limite:</span>
                    <span class="info-value">{{ $declaration->date_limite ? \Carbon\Carbon::parse($declaration->date_limite)->format('d/m/Y') : 'N/A' }}</span>
                </div>
                <div class="info-item">
                    <span class="info-label">Type:</span>
                    <span class="info-value">{{ $declaration->type_declaration ?? 'TVA' }}</span>
                </div>
            </div>
        </div>
    </div>
    @endif

    <div class="amount-section">
        <div class="amount-label">MONTANT TOTAL PAYÉ</div>
        <div class="amount-value">{{ number_format($paiement->montant, 2, ',', ' ') }} MGA</div>
        <div style="margin-top: 10px;">
            <span class="status status-valide">{{ $paiement->statut }}</span>
        </div>
    </div>

    <div class="section">
        <div class="section-title">VALIDATION</div>
        <div class="info-grid">
            <div>
                <div class="info-item">
                    <span class="info-label">Date d'émission:</span>
                    <span class="info-value">{{ \Carbon\Carbon::parse($paiement->created_at)->format('d/m/Y H:i:s') }}</span>
                </div>
            </div>
            <div>
                <div class="info-item">
                    <span class="info-label">Statut du paiement:</span>
                    <span class="info-value">
                        <span class="status status-valide">{{ strtoupper($paiement->statut) }}</span>
                    </span>
                </div>
            </div>
        </div>
    </div>

    <div class="footer">
        <div><strong>DIRECTION GÉNÉRALE DES IMPÔTS</strong></div>
        <div>Madagascar - Service des Impôts</div>
        <div>Ce document constitue un reçu officiel de paiement</div>
        <div style="margin-top: 10px; font-size: 10px;">
            Émis le: {{ \Carbon\Carbon::now()->format('d/m/Y H:i:s') }} | 
            Référence: {{ $paiement->ref_paiement }}
        </div>
    </div>
</body>
</html>
