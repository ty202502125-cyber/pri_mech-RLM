<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\PrivateFileService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class CompletionPhotoController extends Controller
{
    /**
     * Serve a private completion photo to the booking owner or an admin.
     */
    public function show(Request $request, int $id, PrivateFileService $files)
    {
        $photo = DB::table('booking_completion_photos as cp')
            ->join('bookings as b', 'b.id', '=', 'cp.booking_id')
            ->where('cp.id', $id)
            ->first(['cp.file_name', 'cp.content_type', 'b.customer_id']);

        if (! $photo || ($request->user()->role !== 'admin' && (int) $photo->customer_id !== (int) $request->user()->id)) {
            return response()->json(['error' => 'Completion photo not found.'], 404);
        }

        $path = $files->path('completion-photos', $photo->file_name);
        if (! is_file($path)) {
            return response()->json(['error' => 'Completion photo file is unavailable.'], 404);
        }

        return response()->file($path, [
            'Content-Type' => $photo->content_type,
            'Content-Disposition' => 'inline; filename="'.basename($photo->file_name).'"',
            'X-Content-Type-Options' => 'nosniff',
            'Cache-Control' => 'private, no-store',
        ]);
    }

    /**
     * Public gallery of opt-in photos from completed services.
     */
    public function showcase(): JsonResponse
    {
        $photos = DB::table('booking_completion_photos as cp')
            ->join('bookings as b', 'b.id', '=', 'cp.booking_id')
            ->join('services as s', 's.id', '=', 'b.service_id')
            ->where('b.status', 'completed')
            ->where('cp.is_public', 1)
            ->orderByDesc('cp.created_at')
            ->limit(48)
            ->get([
                'cp.id',
                'cp.caption',
                'cp.created_at',
                's.name as service_name',
                'b.bicycle_type',
                'b.bicycle_brand',
                'b.bicycle_model',
            ]);

        $completed = (int) DB::table('bookings')->where('status', 'completed')->count();

        return response()->json([
            'photos' => $photos,
            'completed_count' => $completed,
        ]);
    }

    /**
     * Stream a public showcase photo without exposing the private file path.
     */
    public function showcasePhoto(int $id, PrivateFileService $files)
    {
        $photo = DB::table('booking_completion_photos as cp')
            ->join('bookings as b', 'b.id', '=', 'cp.booking_id')
            ->where('cp.id', $id)
            ->where('cp.is_public', 1)
            ->where('b.status', 'completed')
            ->first(['cp.file_name', 'cp.content_type']);

        if (! $photo) {
            return response()->json(['error' => 'Showcase photo not found.'], 404);
        }

        $path = $files->path('completion-photos', $photo->file_name);
        if (! is_file($path)) {
            return response()->json(['error' => 'Showcase photo file is unavailable.'], 404);
        }

        return response()->file($path, [
            'Content-Type' => $photo->content_type,
            'Content-Disposition' => 'inline; filename="'.basename($photo->file_name).'"',
            'X-Content-Type-Options' => 'nosniff',
            'Cache-Control' => 'public, max-age=86400',
        ]);
    }
}
