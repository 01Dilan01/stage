<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <title>Ordre de virement - {{ $paiement->ref_paiement }}</title>
    <style>
        body { font-family: DejaVu Sans, Arial, Helvetica, sans-serif; font-size: 12px; color: #111; }
        .header { text-align:center; margin-bottom: 22px; }
        .box { border: 1px solid #333; padding: 10px 12px; margin-bottom: 10px; }
        .section-title { font-weight: bold; margin-bottom: 6px; font-size: 13px; }
        .row { display: flex; justify-content: space-between; margin-bottom: 4px; }
        .label { color: #555; margin-right: 6px; }
        h1 { font-size: 18px; margin: 0 0 4px; }
        small { color:#777; }
        .footer { margin-top: 18px; font-size: 11px; color:#666; text-align: right; }
    </style>
</head>
<body>
    <div class="header">
        <h1>Ordre de virement</h1>
        <small>Reçu de paiement</small>
    </div>

    <div class="box">
        <div class="section-title">Paiement</div>
        <div class="row"><span class="label">Référence :</span><span>{{ $paiement->ref_paiement }}</span></div>
        <div class="row"><span class="label">Date :</span><span>{{ \Carbon\Carbon::parse($paiement->date_paiement)->format('d/m/Y') }}</span></div>
        <div class="row"><span class="label">Montant :</span><span>{{ number_format($paiement->montant, 2, ',', ' ') }} MGA</span></div>
    </div>

    <div class="box">
        <div class="section-title">Contribuable</div>
        <div class="row"><span class="label">NIF :</span><span>{{ $contribuable->nif }}</span></div>
        <div class="row"><span class="label">Nom / Raison sociale :</span><span>{{ $contribuable->nom_ou_raison_sociale }}</span></div>
        <div class="row"><span class="label">RIB :</span><span>{{ $contribuable->rib }}</span></div>
        @if(!empty($contribuable->adresse))
            <div class="row"><span class="label">Adresse :</span><span>{{ $contribuable->adresse }}</span></div>
        @endif
    </div>

    <div class="box">
        <div class="section-title">Virement</div>
        <div class="row"><span class="label">Banque payeur :</span><span>{{ $paiement->banque_payeur }}</span></div>
        <div class="row"><span class="label">RIB payeur :</span><span>{{ $paiement->rib_payeur }}</span></div>
        @if(!empty($paiement->reference_virement))
            <div class="row"><span class="label">Référence virement :</span><span>{{ $paiement->reference_virement }}</span></div>
        @endif
    </div>

    <div class="footer">
        Généré le {{ \Carbon\Carbon::parse($generated_at)->format('d/m/Y H:i') }} par le portail TVA.
    </div>
</body>
</html>
