<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class SecurityHeadersMiddleware
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $response = $next($request);

        $response->headers->set('X-Content-Type-Options', 'nosniff', false);

        // Security headers for HTML documents (detected via response Content-Type)
        $respType = (string) $response->headers->get('Content-Type', '');
        if (str_contains($respType, 'text/html')) {
            $response->headers->set('Cache-Control', 'no-cache, no-store, must-revalidate', false);
            $response->headers->set('Pragma', 'no-cache', false);

            // In local environment, skip CSP to simplify development and avoid blocking dev tools/assets
            if (!app()->environment('local')) {
                // Content Security Policy (adjust if you integrate external CDNs)
                $csp = "default-src 'self'; "
                    . "base-uri 'self'; frame-ancestors 'none'; form-action 'self'; "
                    . "script-src 'self' 'unsafe-inline'; "
                    . "style-src 'self' 'unsafe-inline' https://fonts.bunny.net; "
                    . "img-src 'self' data: blob:; "
                    . "font-src 'self' data: https://fonts.bunny.net; "
                    . "connect-src 'self';";
                $response->headers->set('Content-Security-Policy', $csp, false);
            }

            // Referrer Policy
            $response->headers->set('Referrer-Policy', 'strict-origin-when-cross-origin', false);
        }

        // Long cache for versioned static assets
        $path = ltrim($request->path(), '/');
        $ctype = (string) $response->headers->get('Content-Type', '');
        $isBuildPath = str_starts_with($path, 'build/');
        $isAssetType = str_contains($ctype, 'text/css')
            || str_contains($ctype, 'javascript')
            || str_contains($ctype, 'font')
            || str_contains($ctype, 'image');
        if ($isBuildPath || $isAssetType) {
            $response->headers->set('Cache-Control', 'public, max-age=31536000, immutable', false);
        }

        return $response;
    }
}
