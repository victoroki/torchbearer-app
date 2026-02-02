<?php

/**
 * Secure File Controller for Torchbearer Backend
 * 
 * This controller handles authenticated file access with proper security measures.
 * Place this in: app/Http/Controllers/Api/SecureFileController.php
 */

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Log;
use App\Models\TrainingDayMaterial;
use App\Models\AppUser;

class SecureFileController extends Controller
{
    /**
     * Serve a secure file with authentication and authorization checks
     * 
     * @param Request $request
     * @param string $path
     * @return \Illuminate\Http\Response
     */
    public function serveSecureFile(Request $request, $path)
    {
        // Get authenticated user
        $user = $request->user();
        
        if (!$user) {
            abort(401, 'Unauthorized');
        }

        // Decode the path (in case it was URL encoded)
        $decodedPath = urldecode($path);
        
        // Verify user has access to this specific file
        if (!$this->userHasAccessToFile($user, $decodedPath)) {
            Log::warning('Unauthorized file access attempt', [
                'user_id' => $user->id,
                'file_path' => $decodedPath,
                'ip' => $request->ip()
            ]);
            abort(403, 'You do not have permission to access this resource');
        }

        // Construct full file path
        $fullPath = storage_path('app/private/' . $decodedPath);
        
        // Verify file exists
        if (!file_exists($fullPath)) {
            abort(404, 'File not found');
        }

        // Log file access for audit trail
        Log::info('Secure file accessed', [
            'user_id' => $user->id,
            'file_path' => $decodedPath,
            'ip' => $request->ip()
        ]);

        // Return file with proper headers
        return response()->file($fullPath, [
            'Content-Type' => 'application/pdf',
            'Content-Disposition' => 'inline; filename="' . basename($decodedPath) . '"',
            'X-Content-Type-Options' => 'nosniff',
            'Cache-Control' => 'private, max-age=3600',
            'X-Frame-Options' => 'SAMEORIGIN',
        ]);
    }

    /**
     * Check if user has access to the requested file
     * 
     * @param AppUser $user
     * @param string $filePath
     * @return bool
     */
    private function userHasAccessToFile($user, $filePath)
    {
        // Find the material by file path
        $material = TrainingDayMaterial::where('file_path', $filePath)->first();
        
        if (!$material) {
            return false;
        }

        // Get the training day
        $trainingDay = $material->trainingDay;
        
        if (!$trainingDay) {
            return false;
        }

        // Get the training program
        $trainingProgram = $trainingDay->trainingProgram;
        
        if (!$trainingProgram) {
            return false;
        }

        // Check if user is assigned to this training program
        $isAssigned = $user->trainingPrograms()
            ->where('training_program_id', $trainingProgram->id)
            ->exists();

        // Additional checks (optional):
        // - Check if user's subscription is active
        // - Check if the training program has started
        // - Check if user has completed prerequisites
        
        return $isAssigned && $user->is_active;
    }

    /**
     * Generate a temporary signed URL for a material
     * This is called by the materials endpoint
     * 
     * @param TrainingDayMaterial $material
     * @return string
     */
    public static function generateSignedUrl($material)
    {
        // For cloud storage (S3, etc.)
        if (config('filesystems.default') === 's3') {
            return Storage::disk('s3')->temporaryUrl(
                $material->file_path,
                now()->addHour(),
                [
                    'ResponseContentType' => 'application/pdf',
                    'ResponseContentDisposition' => 'inline'
                ]
            );
        }

        // For local storage, return a route to our secure file controller
        return route('api.secure-file', [
            'path' => $material->file_path
        ]);
    }
}
