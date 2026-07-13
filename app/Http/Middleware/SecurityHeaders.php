<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class SecurityHeaders
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $response = $next($request);

        // Prevent page from being displayed in an iframe (Anti-Clickjacking)
        $response->headers->set('X-Frame-Options', 'SAMEORIGIN');
        
        // Prevent browser from sniffing MIME types (Anti-MIME Sniffing)
        $response->headers->set('X-Content-Type-Options', 'nosniff');
        
        // Enable XSS filtering in the browser
        $response->headers->set('X-XSS-Protection', '1; mode=block');
        
        // Control how much referrer information is sent
        $response->headers->set('Referrer-Policy', 'strict-origin-when-cross-origin');
        
        // Content Security Policy (Basic set)
        // $response->headers->set('Content-Security-Policy', "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data:;");

        return $response;
    }
}
