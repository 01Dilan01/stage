<?php phpinfo(); ?>
<!DOCTYPE html>
<html>

<head>
    <meta http-equiv="Content-Type" content="text/html; charset=utf-8" />
    <title>Carte Fiscale - {{ $carte->num_carte }}</title>
    <style>
        body {
            font-family: Arial, sans-serif;
        }

        .carte-container {
            width: 210mm;
            min-height: 297mm;
            padding: 20mm;
            margin: 0 auto;
            position: relative;
        }

        .carte-header {
            text-align: center;
            margin-bottom: 20px;
        }

        .carte-body {
            border: 2px solid #000;
            padding: 20px;
            border-radius: 10px;
        }

        .carte-title {
            font-size: 18px;
            font-weight: bold;
            text-align: center;
            margin-bottom: 20px;
        }

        .carte-info {
            margin-bottom: 15px;
        }

        .carte-info-label {
            font-weight: bold;
            display: inline-block;
            width: 150px;
        }

        .carte-qr {
            text-align: center;
            margin: 20px 0;
        }

        .carte-footer {
            margin-top: 30px;
            text-align: center;
            font-size: 12px;
        }

        .logo {
            max-width: 100px;
            margin-bottom: 10px;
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

        <div class="carte-body">
            <div class="carte-info">
                <span class="carte-info-label">Numéro de carte :</span>
                {{ $carte->num_carte }}
            </div>
            <div class="carte-info">
                <span class="carte-info-label">Raison sociale :</span>
                {{ $carte->contribuable->nom_ou_raison_sociale }}
            </div>
            <div class="carte-info">
                <span class="carte-info-label">NIF :</span>
                {{ $carte->contribuable->nif }}
            </div>
            <div class="carte-info">
                <span class="carte-info-label">Date de délivrance :</span>
                {{ \Carbon\Carbon::parse($carte->date_delivrance)->format('d/m/Y') }}
            </div>
            @if($carte->date_expiration)
                <div class="carte-info">
                    <span class="carte-info-label">Date d'expiration :</span>
                    {{ \Carbon\Carbon::parse($carte->date_expiration)->format('d/m/Y') }}
                </div>
            @endif

            <div class="carte-qr">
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
                        'num_carte' => $carte->num_carte,
                        'nif' => $carte->contribuable->nif,
                        'raison_sociale' => $carte->contribuable->nom_ou_raison_sociale,
                        'date_delivrance' => $carte->date_delivrance,
                        'date_expiration' => $carte->date_expiration
                    ]);
                    $qrCode = base64_encode($writer->writeString($qrData));
                @endphp
                <img src="data:image/png;base64,{{ $qrCode }}" alt="QR Code">
            </div>

            <div class="carte-info" style="text-align: center; font-style: italic; margin-top: 30px;">
                {{ $carte->mention ?? 'ASSUJETTI À LA TVA' }}
            </div>
        </div>

        <div class="carte-footer">
            <p>Généré le {{ \Carbon\Carbon::now()->format('d/m/Y à H:i') }}</p>
            <p>© {{ date('Y') }} Direction Générale des Impôts - Tous droits réservés</p>
        </div>
    </div>
</body>

</html>