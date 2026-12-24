<?php

namespace App\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Str;

class SessionController extends Controller
{
    public function csrf(Request $request): JsonResponse
    {
        return response()->json(['token' => $request->session()->token()], headers: ['Cache-Control' => 'no-store']);
    }

    public function login(Request $request): JsonResponse
    {
        $credentials = $request->validate([
            'email' => ['required', 'string', 'email', 'max:255'],
            'password' => ['required', 'string', 'max:72'],
        ]);

        $password = $credentials['password'];
        if (strlen($password) > 72 || str_contains($password, "\0")
            || ! Auth::attempt([...$credentials, 'email' => Str::lower($credentials['email']), 'active' => true])) {
            return response()->json(['message' => 'Email atau kata sandi tidak valid.'], 401);
        }

        $request->session()->regenerate();
        $request->session()->put('password_hash_web', Auth::guard('web')->hashPasswordForCookie($request->user()->getAuthPassword()));

        return $this->me($request);
    }

    public function me(Request $request): JsonResponse
    {
        return response()->json(['user' => $request->user()->accountDetails()], headers: ['Cache-Control' => 'no-store']);
    }

    public function logout(Request $request): Response
    {
        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return response()->noContent();
    }
}
