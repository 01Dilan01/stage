<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <title>Demandes d'immatriculation</title>
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/tailwindcss@2.2.19/dist/tailwind.min.css">
</head>
<body class="bg-gray-100">
<div class="max-w-5xl mx-auto py-8">
    <h1 class="text-2xl font-semibold mb-4">Demandes d'immatriculation</h1>
    @if(session('status'))
        <div class="mb-4 text-sm px-3 py-2 rounded bg-emerald-50 border border-emerald-300 text-emerald-800">{{ session('status') }}</div>
    @endif
    <div class="bg-white shadow rounded overflow-hidden">
        <table class="min-w-full text-sm">
            <thead class="bg-gray-50">
            <tr>
                <th class="px-3 py-2 text-left">ID</th>
                <th class="px-3 py-2 text-left">Nom / Raison sociale</th>
                <th class="px-3 py-2 text-left">Email</th>
                <th class="px-3 py-2 text-left">Statut</th>
                <th class="px-3 py-2 text-left">NIF attribué</th>
                <th class="px-3 py-2 text-left">Actions</th>
            </tr>
            </thead>
            <tbody>
            @forelse($demandes as $d)
                <tr class="border-t">
                    <td class="px-3 py-2">{{ $d->id }}</td>
                    <td class="px-3 py-2">{{ $d->nom_ou_raison_sociale }}</td>
                    <td class="px-3 py-2">{{ $d->email }}</td>
                    <td class="px-3 py-2">{{ $d->statut }}</td>
                    <td class="px-3 py-2">{{ $d->nif_attribue ?? '-' }}</td>
                    <td class="px-3 py-2">
                        @if($d->statut !== 'approuvee')
                            <form method="POST" action="{{ url('/admin/immatriculations/'.$d->id.'/approuver') }}" onsubmit="return confirm('Approuver cette demande ?');">
                                @csrf
                                <button class="px-3 py-1 rounded bg-emerald-600 text-white text-xs">Approuver</button>
                            </form>
                        @else
                            <span class="text-xs text-gray-500">Traitée</span>
                        @endif
                    </td>
                </tr>
            @empty
                <tr>
                    <td colspan="6" class="px-3 py-4 text-center text-gray-500 text-sm">Aucune demande.</td>
                </tr>
            @endforelse
            </tbody>
        </table>
    </div>
</div>
</body>
</html>
