# TVA App — Déploiement & Pré‑production

## Prérequis
- PHP >= 8.2
- Composer
- Node.js 18+
- MySQL (ou MariaDB) et base configurée dans `.env`

## Installation
1. `composer install`
2. Copier `.env.example` en `.env` et configurer DB, `APP_URL`, `SANCTUM_STATEFUL_DOMAINS` si nécessaire
3. `php artisan key:generate`
4. `php artisan migrate --seed`
5. `npm ci`

## Build assets (prod)
- `npm run build`
- Les fichiers sont générés dans `public/build` avec hash + `manifest.json`

## Sécurité (headers)
Les en‑têtes sont appliqués via `App\Http\Middleware\SecurityHeadersMiddleware`:
- `X-Content-Type-Options: nosniff`
- Pages HTML: `Cache-Control: no-cache, no-store, must-revalidate`, `Pragma: no-cache`
- `Content-Security-Policy`: `default-src 'self'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self';`
- `Referrer-Policy: strict-origin-when-cross-origin`
- Assets (CSS/JS/fonts/images ou chemin `build/*`): `Cache-Control: public, max-age=31536000, immutable`

Ajuster la CSP si des domaines externes (CDN, fonts, APIs) sont utilisés.

## Lancer l’application (prod simple)
- `php artisan config:cache`
- `php artisan route:cache`
- `php artisan view:cache`
- Démarrer le serveur: `php artisan serve --host=127.0.0.1 --port=8081`

## Vérifier les headers (PowerShell)
- Page HTML:
  ```powershell
  (Invoke-WebRequest http://127.0.0.1:8081).Headers
  ```
  Vérifier `Content-Security-Policy` et `Referrer-Policy`.

- Asset CSS (adapter le nom de fichier construit):
  ```powershell
  (Invoke-WebRequest http://127.0.0.1:8081/build/assets/app-*.css -UseBasicParsing).Headers
  ```
  Vérifier `Cache-Control: public, max-age=31536000, immutable`.

## Tests backend
- Désactiver Xdebug en CLI si nécessaire (erreur DLL): commenter la ligne `zend_extension=...xdebug...dll` dans `C:\wamp64\bin\php\php8.4.0\php.ini`
- `php artisan test -q`

## Dépannage
- Erreurs de migration MySQL (utf8mb4): `AppServiceProvider` définit `Schema::defaultStringLength(191)` et les colonnes Spatie ont été réduites.
- Conflit de port dev PHP: utiliser `--port=8081` ou config serveur web.
- CSP: si des ressources externes sont ajoutées (ex: fonts CDN), étendre `script-src`, `style-src`, `font-src`, `img-src` ou `connect-src`.

## Notes
- Rôles: admin, agent, contribuable (Spatie)
- Auth API: Sanctum
- PDF reçus: barryvdh/laravel-dompdf
- Front: React + Vite + Tailwind
