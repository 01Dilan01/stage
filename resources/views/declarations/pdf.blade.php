<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="utf-8">
    <title>Déclaration TVA - {{ $declaration->ref_declaration }}</title>
    <style>
        body { font-family: DejaVu Sans, sans-serif; font-size: 12px; }
        h1 { font-size: 18px; margin-bottom: 4px; }
        h2 { font-size: 14px; margin-top: 18px; margin-bottom: 6px; }
        table { width: 100%; border-collapse: collapse; margin-top: 8px; }
        th, td { padding: 4px 6px; border: 1px solid #ccc; }
        .meta { margin-bottom: 12px; }
        .meta div { margin-bottom: 2px; }
        .right { text-align: right; }
        .header { margin-bottom: 16px; border-bottom: 1px solid #ccc; padding-bottom: 8px; }
        .header-title { font-size: 16px; font-weight: bold; }
        .header-sub { font-size: 11px; color: #555; }
        .status {
            display: inline-block;
            padding: 2px 6px;
            border-radius: 4px;
            font-size: 11px;
        }
        .status-brouillon { background: #eee; color: #333; }
        .status-en_attente { background: #fff3cd; color: #856404; }
        .status-validee { background: #d4edda; color: #155724; }
        .status-rejetee { background: #f8d7da; color: #721c24; }
    </style>
</head>
<body>
    <div class="header">
        <div class="header-title">PORTAIL.IMPOTS.MG</div>
        <div class="header-sub">Direction Générale des Impôts – Déclaration de TVA</div>
    </div>

    <h1>Déclaration TVA</h1>
    <div class="meta">
        <div><strong>Référence :</strong> {{ $declaration->ref_declaration }}</div>
        <div><strong>Période d'imposition :</strong> {{ $declaration->periode_imposition }}</div>
        <div><strong>Date de déclaration :</strong> {{ $declaration->date_declaration }}</div>
        <div>
            <strong>Statut :</strong>
            @php
                $statut = $declaration->statut;
            @endphp
            <span class="status status-{{ $statut }}">
                @switch($statut)
                    @case('validee') Déclaration validée @break
                    @case('en_attente') En attente de validation DGI @break
                    @case('rejetee') Déclaration rejetée @break
                    @default Brouillon @break
                @endswitch
            </span>
            @if($statut === 'rejetee')
                <div style="font-size: 10px; color: #721c24; margin-top: 4px;">
                    Cette déclaration a été rejetée. Veuillez corriger les informations et soumettre une nouvelle déclaration pour la même période.
                </div>
            @endif
        </div>
        @if(!empty($declaration->date_validation))
            <div><strong>Date de validation :</strong> {{ $declaration->date_validation }}</div>
        @endif
        <div><strong>Généré le :</strong> {{ $generated_at }}</div>
    </div>

    @if($contribuable)
        <h2>Contribuable</h2>
        <div class="meta">
            <div><strong>NIF :</strong> {{ $contribuable->nif }}</div>
            <div><strong>Raison sociale :</strong> {{ $contribuable->nom_ou_raison_sociale ?? '' }}</div>
        </div>
    @endif

    <h2>Détails</h2>
    <table>
        <tbody>
            <tr>
                <th>Chiffre d'affaires HT</th>
                <td class="right">{{ number_format($declaration->chiffre_affaires_ht ?? 0, 0, ',', ' ') }} Ar</td>
            </tr>
            <tr>
                <th>TVA collectée</th>
                <td class="right">{{ number_format($declaration->tva_collectee ?? 0, 0, ',', ' ') }} Ar</td>
            </tr>
            <tr>
                <th>TVA déductible</th>
                <td class="right">{{ number_format($declaration->tva_deductible ?? 0, 0, ',', ' ') }} Ar</td>
            </tr>
            <tr>
                <th>Montant TVA nette à payer</th>
                <td class="right">{{ number_format($declaration->montant_total ?? 0, 0, ',', ' ') }} Ar</td>
            </tr>
            <tr>
                <th>Nature d'impôt</th>
                <td>{{ $declaration->nature_impot }}</td>
            </tr>
        </tbody>
    </table>
</body>
</html>
