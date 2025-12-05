<!DOCTYPE html>
<html>

<head>
    <meta http-equiv="Content-Type" content="text/html; charset=utf-8" />
    <title>Carte Fiscale - {{ $carte->num_carte }}</title>
    <style>
        @page {
            margin: 8mm 12mm;
            size: A4;
        }

        body {
            font-family: "Helvetica", "Arial", sans-serif;
            margin: 0;
            padding: 0;
            background: #f2f4f8;
            color: #000;
        }

        /* -------------------------
            CONTAINER PRINCIPALE
        --------------------------*/
        .carte-container {
            max-width: 185mm;
            margin: 0 auto;
            background: #ffffff;
            padding: 12mm 15mm;
            border-radius: 6px;
            box-shadow: 0 0 4px rgba(0, 0, 0, 0.25);
            position: relative;
        }

        /* -------------------------
            WATERMARK
        --------------------------*/
        .watermark {
            position: absolute;
            top: 48%;
            left: 50%;
            transform: translate(-50%, -50%) rotate(-30deg);
            font-size: 80px;
            opacity: 0.05;
            color: #0b2f6a;
            font-weight: 800;
            letter-spacing: 4px;
            pointer-events: none;
        }

        /* -------------------------
            ENTÊTE
        --------------------------*/
        .carte-header {
            text-align: center;
            margin-bottom: 25px;
            padding-bottom: 12px;
            border-bottom: 3px solid #0b2f6a;
        }

        .carte-header h2,
        .carte-header h3 {
            margin: 3px 0;
            font-weight: 600;
            color: #0b2f6a;
        }

        .carte-header h1 {
            margin-top: 10px;
            font-size: 26px;
            font-weight: 800;
            color: #0b2f6a;
            text-transform: uppercase;
            letter-spacing: 1.5px;
        }

        .logo {
            max-width: 80px;
            margin-bottom: 8px;
        }

        /* -------------------------
            BANDEAU SUPERIEUR STYLE OFFICIEL
        --------------------------*/
        .carte-body:before {
            content: "";
            display: block;
            height: 6px;
            width: 100%;
            margin-bottom: 15px;
            background: linear-gradient(90deg, #0b2f6a, #154a9e, #0b2f6a);
            border-radius: 4px;
        }

        /* -------------------------
            Informations
        --------------------------*/
        .carte-info {
            display: flex;
            margin-bottom: 8px;
            font-size: 14px;
        }

        .carte-info-label {
            width: 180px;
            font-weight: 700;
            color: #0b2f6a;
            font-size: 13px;
        }

        .carte-info-value {
            flex: 1;
            font-size: 14px;
            color: #222;
            font-weight: 500;
        }

        /* -------------------------
            Mention (TVA, etc.)
        --------------------------*/
        .mention {
            background: #eaf0ff;
            border-left: 4px solid #0b2f6a;
            padding: 12px 15px;
            margin: 20px 0;
            font-weight: 700;
            border-radius: 3px;
            text-transform: uppercase;
            color: #0b2f6a;
            box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
        }

        /* -------------------------
            QR CODE
        --------------------------*/
        .carte-qr {
            margin: 30px auto;
            text-align: center;
            padding: 20px 25px;
            border-radius: 6px;
            background: #fbfbfb;
            border: 1px solid #d8dfea;
            width: fit-content;
            box-shadow: 0 1px 5px rgba(0, 0, 0, 0.1);
        }

        .carte-qr img {
            width: 200px;
            border-radius: 6px;
            border: 1px solid #ccc;
            background: white;
        }

        /* -------------------------
            Section authentification
        --------------------------*/
        .auth-section {
            text-align: center;
            margin-top: 15px;
            margin-bottom: 20px;
        }

        .auth-section .label {
            font-size: 13px;
            color: #333;
            font-weight: 600;
        }

        .auth-code {
            font-family: "Courier New", monospace;
            padding: 8px 14px;
            border: 1px solid #dcdcdc;
            background: #f6f6f6;
            display: inline-block;
            border-radius: 4px;
            font-size: 13px;
            margin-top: 6px;
            letter-spacing: 1.3px;
        }

        .auth-section .info {
            margin-top: 6px;
            font-size: 11px;
            color: #555;
            max-width: 280px;
            margin-left: auto;
            margin-right: auto;
        }

        /* -------------------------
            Pied de page
        --------------------------*/
        .carte-footer {
            margin-top: 35px;
            padding-top: 10px;
            border-top: 1px solid #e6e6e6;
            text-align: center;
            font-size: 10px;
            color: #777;
            line-height: 1.5;
        }
    </style>
</head>

<body>
    <div class="carte-container">
        <div class="carte-header">
            <img src="{{ public_path('images/logo.png') }}" alt="Logo" class="logo">
            <h2>RÉPUBLIQUE DE MADAGASCAR</h2>
            <h3>MINISTÈRE DES FINANCES ET DU BUDGET</h3>
            <h3>DIRECTION GÉNÉRALE DES IMPÔTS</h3>
            <h1>CARTE FISCALE</h1>
        </div>

        <div class="watermark">DGI MADAGASCAR</div>
        <div class="carte-body">
            <div class="carte-info">
                <span class="carte-info-label">Numéro de carte :</span>
                <span class="carte-info-value">{{ $carte->num_carte }}</span>
            </div>
            <div class="carte-info">
                <span class="carte-info-label">Raison sociale :</span>
                <span class="carte-info-value">{{ $carte->contribuable->nom_ou_raison_sociale }}</span>
            </div>
            <div class="carte-info">
                <span class="carte-info-label">NIF :</span>
                <span class="carte-info-value">{{ $carte->contribuable->nif }}</span>
            </div>
            <div class="carte-info">
                <span class="carte-info-label">Date de délivrance :</span>
                <span class="carte-info-value">{{ \Carbon\Carbon::parse($carte->date_delivrance)->format('d/m/Y') }}</span>
            </div>
            @if($carte->date_expiration)
                <div class="carte-info">
                    <span class="carte-info-label">Date d'expiration :</span>
                    <span class="carte-info-value">{{ \Carbon\Carbon::parse($carte->date_expiration)->format('d/m/Y') }}</span>
                </div>
            @endif
            
            <div class="carte-info">
                <span class="carte-info-label">Type de contribuable :</span>
                <span class="carte-info-value">{{ ucfirst(str_replace('_', ' ', $carte->full_card_data['type_contribuable'] ?? '')) }}</span>
            </div>
            
            <div class="carte-info">
                <span class="carte-info-label">Régime fiscal :</span>
                <span class="carte-info-value">{{ ucfirst(str_replace('_', ' ', $carte->full_card_data['regime_fiscal'] ?? '')) }}</span>
            </div>
            
            <div class="carte-info">
                <span class="carte-info-label">Date de création :</span>
                <span class="carte-info-value">{{ $carte->full_card_data['date_creation'] ? \Carbon\Carbon::parse($carte->full_card_data['date_creation'])->format('d/m/Y') : '' }}</span>
            </div>
            
            <div class="carte-info">
                <span class="carte-info-label">Date début d'activité :</span>
                <span class="carte-info-value">{{ $carte->full_card_data['date_debut_activite'] ? \Carbon\Carbon::parse($carte->full_card_data['date_debut_activite'])->format('d/m/Y') : '' }}</span>
            </div>
            
            <div class="carte-info">
                <span class="carte-info-label">Adresse professionnelle :</span>
                <span class="carte-info-value">{{ $carte->full_card_data['adresse_professionnelle'] ?? '' }}</span>
            </div>
            
            <div class="carte-info">
                <span class="carte-info-label">Nature de l'activité :</span>
                <span class="carte-info-value">{{ $carte->full_card_data['nature_activite'] ?? '' }}</span>
            </div>
            
            <div class="carte-info">
                <span class="carte-info-label">Statut :</span>
                <span class="carte-info-value">
                    {{ ucfirst($carte->statut) }}
                    @if($carte->statut === 'active')
                        (Carte utilisable immédiatement.)
                    @endif
                </span>
            </div>

            <div style="page-break-inside: avoid;">
                <div class="mention">
                    {{ $carte->mention ?? 'ASSUJETTI À LA TVA' }}
                </div>
            </div>
            
            <div class="carte-qr" style="page-break-inside: avoid;">
                @php
                    use BaconQrCode\Writer;
                    use BaconQrCode\Renderer\ImageRenderer;
                    use BaconQrCode\Renderer\Image\ImagickImageBackEnd;
                    use BaconQrCode\Renderer\RendererStyle\RendererStyle;

                    $renderer = new ImageRenderer(
                        new RendererStyle(200),
                        new ImagickImageBackEnd()
                    );
                    $writer = new Writer($renderer);
                    $qrData = json_encode([
                        // Informations de la carte
                        'num_carte' => $carte->num_carte,
                        'date_delivrance' => $carte->date_delivrance,
                        'date_expiration' => $carte->date_expiration,
                        'statut' => $carte->statut,
                        'mention' => $carte->mention ?? 'ASSUJETTI À LA TVA',
                        'code_authentification' => $carte->qr_code_token,
                        
                        // Informations du contribuable
                        'nif' => $carte->contribuable->nif,
                        'raison_sociale' => $carte->contribuable->nom_ou_raison_sociale,
                        'type_contribuable' => $carte->full_card_data['type_contribuable'] ?? null,
                        'regime_fiscal' => $carte->full_card_data['regime_fiscal'] ?? null,
                        'date_creation' => $carte->full_card_data['date_creation'] ?? null,
                        'date_debut_activite' => $carte->full_card_data['date_debut_activite'] ?? null,
                        'nature_activite' => $carte->full_card_data['nature_activite'] ?? null,
                        'adresse_professionnelle' => $carte->full_card_data['adresse_professionnelle'] ?? null,
                        
                        // Informations de contact
                        'adresse' => $carte->contribuable->adresse ?? null,
                        'telephone' => $carte->contribuable->telephone ?? null,
                        'email' => $carte->contribuable->email ?? null,
                        
                        // Informations supplémentaires
                        'sigle' => $carte->contribuable->sigle ?? null,
                        'forme_juridique' => $carte->contribuable->forme_juridique ?? null,
                        'num_rcs' => $carte->contribuable->num_rcs ?? null,
                        'statut_tva' => $carte->contribuable->statut_tva ?? null
                    ], JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
                    $qrCode = base64_encode($writer->writeString($qrData));
                @endphp
                <img src="data:image/png;base64,{{ $qrCode }}" alt="QR Code">
            </div>

            <div style="text-align: center; margin: 25px 0; page-break-inside: avoid;">
                <div style="margin-bottom: 8px; font-weight: 600; color: #444;">Code d'authentification :</div>
                <div style="font-family: 'Courier New', monospace; font-size: 13px; letter-spacing: 1.5px; margin: 12px 0; padding: 8px 12px; background: #f5f5f5; border-radius: 4px; display: inline-block; border: 1px solid #e0e0e0;">
                    {{ $carte->qr_code_token }}
                </div>
                <div style="font-size: 11px; color: #666; max-width: 300px; margin: 0 auto; line-height: 1.4;">
                    Scannez le QR code ou utilisez ce code pour authentifier cette carte
                </div>
            </div>
        </div>

        <div style="margin-top: 40px; padding-top: 12px; border-top: 1px solid #eee; text-align: center; font-size: 10px; color: #777; line-height: 1.5;">
            <div>Document généré le {{ \Carbon\Carbon::now()->format('d/m/Y à H:i') }}</div>
            <div>© {{ date('Y') }} Direction Générale des Impôts - Tous droits réservés</div>
        </div>
    </div>
</body>

</html>