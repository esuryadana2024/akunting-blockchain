<?php

use App\Http\Controllers\AccountController;
use App\Http\Controllers\MasterDataController;
use App\Http\Controllers\SessionController;
use App\Http\Controllers\SiaController;
use App\Http\Middleware\EnsureActiveAccount;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Route;

Route::get('/health', fn (): JsonResponse => response()->json(['status' => 'ok']));

Route::middleware('web')->group(function (): void {
    Route::get('/auth/csrf', [SessionController::class, 'csrf']);
    Route::post('/auth/login', [SessionController::class, 'login'])->middleware('throttle:sia-login');

    Route::middleware(['auth:web', 'auth.session', EnsureActiveAccount::class])->group(function (): void {
        Route::get('/auth/me', [SessionController::class, 'me']);
        Route::post('/auth/logout', [SessionController::class, 'logout']);

        Route::prefix('master-data/{resource}')->controller(MasterDataController::class)->group(function (): void {
            Route::get('/', 'index');
            Route::post('/', 'store');
            Route::post('/image', 'uploadImage');
            Route::put('/{id}/image', 'updateImage')->where('id', '[a-z0-9-]{1,64}');
            Route::get('/{id}', 'show')->where('id', '[a-z0-9-]{1,64}');
            Route::put('/{id}', 'update')->where('id', '[a-z0-9-]{1,64}');
        });

        Route::group([
            'prefix' => 'sia',
            'where' => ['page' => '[a-z][a-z0-9-]{0,63}', 'id' => '[a-zA-Z0-9_.:-]{1,180}', 'action' => '[a-z0-9-]{1,80}'],
            'controller' => SiaController::class,
        ], function (): void {
            Route::get('/menu', 'menu');
            Route::get('/cadangkan-data', 'readBackup');
            Route::put('/cadangkan-data', 'restoreBackup');
            Route::post('/{page}/form', 'form');
            Route::post('/{page}/document-preview', 'documentPreview');
            Route::get('/{page}/export', 'export');
            Route::get('/{page}/drafts', 'drafts');
            Route::post('/{page}/drafts', 'saveDraft');
            Route::get('/{page}/drafts/{id}', 'showDraft');
            Route::put('/{page}/drafts/{id}', 'saveDraft');
            Route::get('/{page}/drafts/{id}/document', 'draftDocument');
            Route::post('/{page}/drafts/{id}/issue', 'issueDraft');
            Route::get('/{page}/{id}/document', 'document');
            Route::post('/{page}/{id}/actions/{action}', 'action');
            Route::get('/{page}', 'index');
            Route::post('/{page}', 'storeRecord');
            Route::get('/{page}/{id}', 'show');
            Route::put('/{page}/{id}', 'updateRecord');
        });

        Route::middleware('can:manage-accounts')->group(function (): void {
            Route::get('/accounts', [AccountController::class, 'index']);
            Route::post('/accounts', [AccountController::class, 'store']);
            Route::put('/accounts/{user}', [AccountController::class, 'update'])->whereNumber('user');
        });
    });
});
