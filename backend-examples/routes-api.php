/**
 * Add these routes to your routes/api.php file
 */

// Secure file serving route (must be authenticated)
Route::middleware(['auth:sanctum'])->group(function () {
    
    // Serve secure files with authentication
    Route::get('/secure-file/{path}', [App\Http\Controllers\Api\SecureFileController::class, 'serveSecureFile'])
        ->where('path', '.*')
        ->name('api.secure-file');
    
    // Training day materials (already authenticated)
    Route::get('/training-days/{id}/materials', [App\Http\Controllers\Api\TrainingDayController::class, 'getMaterials']);
    
    // Mark training day as complete
    Route::post('/training-days/{id}/complete', [App\Http\Controllers\Api\TrainingDayController::class, 'markComplete']);
});

/**
 * IMPORTANT SECURITY NOTES:
 * 
 * 1. The 'auth:sanctum' middleware ensures only authenticated users can access these routes
 * 2. The SecureFileController performs additional authorization checks
 * 3. All file access is logged for audit purposes
 * 4. Files should be stored in storage/app/private (not public)
 * 
 * CORS Configuration (config/cors.php):
 * - Make sure your mobile app's origin is allowed
 * - For development, you can use '*' but restrict in production
 * 
 * Rate Limiting (Optional but Recommended):
 * Add to app/Http/Kernel.php:
 * 
 * 'api' => [
 *     'throttle:60,1', // 60 requests per minute
 *     \Illuminate\Routing\Middleware\SubstituteBindings::class,
 * ],
 */
