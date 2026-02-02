<?php

/**
 * Updated TrainingDayController with Secure File URLs
 * 
 * This shows how to modify your existing controller to return secure URLs
 * Update your existing TrainingDayController with these changes
 */

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\TrainingDay;
use Illuminate\Http\Request;
use App\Http\Controllers\Api\SecureFileController;

class TrainingDayController extends Controller
{
    /**
     * Get materials for a specific training day
     * 
     * @param int $id Training Day ID
     * @return \Illuminate\Http\JsonResponse
     */
    public function getMaterials($id)
    {
        $trainingDay = TrainingDay::with('materials')->findOrFail($id);
        
        // Verify user has access to this training day
        $user = auth()->user();
        $trainingProgram = $trainingDay->trainingProgram;
        
        $hasAccess = $user->trainingPrograms()
            ->where('training_program_id', $trainingProgram->id)
            ->exists();
            
        if (!$hasAccess) {
            return response()->json([
                'success' => false,
                'message' => 'You do not have access to this training program'
            ], 403);
        }

        // Transform materials to include secure URLs
        $materials = $trainingDay->materials->map(function ($material) {
            return [
                'id' => $material->id,
                'title' => $material->title,
                'file_url' => SecureFileController::generateSignedUrl($material),
                'type' => $this->getFileType($material->file_path),
                'category' => $material->category,
                'is_main' => $material->is_main,
                'description' => $material->description,
            ];
        });

        return response()->json([
            'success' => true,
            'data' => $materials,
            'message' => 'Day Materials retrieved successfully'
        ]);
    }

    /**
     * Determine file type from file path
     * 
     * @param string $filePath
     * @return string
     */
    private function getFileType($filePath)
    {
        $extension = pathinfo($filePath, PATHINFO_EXTENSION);
        
        $typeMap = [
            'pdf' => 'document',
            'doc' => 'document',
            'docx' => 'document',
            'mp4' => 'video',
            'mov' => 'video',
            'avi' => 'video',
            'ppt' => 'presentation',
            'pptx' => 'presentation',
        ];

        return $typeMap[strtolower($extension)] ?? 'document';
    }

    /**
     * Mark a training day as completed
     * 
     * @param Request $request
     * @param int $id
     * @return \Illuminate\Http\JsonResponse
     */
    public function markComplete(Request $request, $id)
    {
        $user = auth()->user();
        $trainingDay = TrainingDay::findOrFail($id);

        // Verify access
        $hasAccess = $user->trainingPrograms()
            ->where('training_program_id', $trainingDay->training_program_id)
            ->exists();

        if (!$hasAccess) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized'
            ], 403);
        }

        // Record completion
        $user->completedTrainingDays()->syncWithoutDetaching([
            $id => ['completed_at' => now()]
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Training day marked as completed',
            'data' => [
                'completed_at' => now()->toDateTimeString()
            ]
        ]);
    }
}
