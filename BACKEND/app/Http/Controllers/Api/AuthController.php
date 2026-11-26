<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Mail\PasswordResetMail;
use App\Mail\VerifyEmailMail;
use App\Models\User;
use Illuminate\Database\QueryException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;
use Throwable;

class AuthController extends Controller
{
    public function register(Request $request): JsonResponse
    {
        $fullName = trim((string) $request->input('fullName', ''));
        $email = Str::lower(trim((string) $request->input('email', '')));
        $password = (string) $request->input('password', '');

        if (mb_strlen($fullName) < 2 || mb_strlen($fullName) > 120) {
            return response()->json(['error' => 'Enter your name (2 to 120 characters).'], 400);
        }

        if (mb_strlen($email) > 254 || ! filter_var($email, FILTER_VALIDATE_EMAIL)) {
            return response()->json(['error' => 'Enter a valid email address.'], 400);
        }

        if (mb_strlen($password) < 10 || strlen($password) > 72) {
            return response()->json(['error' => 'Password must be at least 10 characters and no more than 72 UTF-8 bytes.'], 400);
        }

        try {
            $user = User::create([
                'full_name' => $fullName,
                'email' => $email,
                'password_hash' => Hash::make($password),
                'role' => 'customer',
                'is_active' => true,
                'email_verified_at' => null,
            ]);
        } catch (QueryException $exception) {
            if (($exception->errorInfo[1] ?? null) === 1062) {
                return response()->json(['error' => 'An account with this email already exists.'], 409);
            }

            throw $exception;
        }

        $this->sendVerificationEmail($user);

        return response()->json([
            'message' => 'We sent a verification link to your email. Check your inbox to activate your account.',
            'email' => $user->email,
        ], 201);
    }

    public function login(Request $request): JsonResponse
    {
        $email = Str::lower(trim((string) $request->input('email', '')));
        $password = (string) $request->input('password', '');

        if ($email === '' || mb_strlen($email) > 254 || $password === '' || strlen($password) > 72
            || ! Auth::attempt(['email' => $email, 'password' => $password, 'is_active' => 1])) {
            return response()->json(['error' => 'Email or password is incorrect.'], 401);
        }

        if ($request->user()->email_verified_at === null) {
            Auth::guard('web')->logout();
            $request->session()->invalidate();
            $request->session()->regenerateToken();

            return response()->json([
                'error' => 'Verify your email address before signing in.',
                'verification_required' => true,
            ], 403);
        }

        $request->session()->regenerate();

        return response()->json(['user' => $this->userPayload($request->user())]);
    }

    public function me(Request $request): JsonResponse
    {
        if ($request->user()->email_verified_at === null) {
            return response()->json(['error' => 'Verify your email address before continuing.'], 403);
        }

        return response()->json(['user' => $this->userPayload($request->user())]);
    }

    public function logout(Request $request): JsonResponse
    {
        Auth::guard('web')->logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return response()->json([], 204);
    }

    public function forgotPassword(Request $request): JsonResponse
    {
        $email = Str::lower(trim((string) $request->input('email', '')));

        if ($email === '' || mb_strlen($email) > 254 || ! filter_var($email, FILTER_VALIDATE_EMAIL)) {
            return response()->json(['error' => 'Enter a valid email address.'], 400);
        }

        $user = User::query()
            ->where('email', $email)
            ->where('is_active', true)
            ->whereNotNull('email_verified_at')
            ->first();

        if ($user) {
            $expiryMinutes = 30;
            $token = bin2hex(random_bytes(32));

            DB::table('password_reset_tokens')->where('user_id', $user->id)->delete();
            DB::table('password_reset_tokens')->insert([
                'user_id' => $user->id,
                'token_hash' => hash('sha256', $token),
                'expires_at' => now('UTC')->addMinutes($expiryMinutes)->format('Y-m-d H:i:s'),
                'created_at' => now('UTC')->format('Y-m-d H:i:s'),
            ]);

            $origin = rtrim((string) config('app.frontend_origin'), '/');
            $resetUrl = $origin.'/reset-password?token='.$token;

            try {
                Mail::to($user->email)->send(new PasswordResetMail($resetUrl, $expiryMinutes));
            } catch (Throwable $exception) {
                logger()->error('Password reset email could not be delivered.', [
                    'user_id' => $user->id,
                    'error' => $exception::class,
                ]);
            }
        }

        return response()->json([
            'message' => 'If an active account uses that email, a password reset link has been sent.',
        ]);
    }

    public function verifyEmail(Request $request): JsonResponse
    {
        $token = (string) $request->input('token', '');

        if (! preg_match('/^[a-f0-9]{64}$/', $token)) {
            return response()->json(['error' => 'This verification link is invalid.'], 400);
        }

        $userId = DB::transaction(function () use ($token): ?int {
            $verification = DB::table('email_verification_tokens')
                ->join('users', 'users.id', '=', 'email_verification_tokens.user_id')
                ->where('email_verification_tokens.token_hash', hash('sha256', $token))
                ->whereNull('email_verification_tokens.used_at')
                ->where('email_verification_tokens.expires_at', '>', now('UTC')->format('Y-m-d H:i:s'))
                ->where('users.is_active', true)
                ->select('email_verification_tokens.user_id')
                ->lockForUpdate()
                ->first();

            if (! $verification) {
                return null;
            }

            DB::table('users')->where('id', $verification->user_id)->where('is_active', true)->update([
                'email_verified_at' => now('UTC')->format('Y-m-d H:i:s'),
                'updated_at' => now('UTC')->format('Y-m-d H:i:s'),
            ]);
            DB::table('email_verification_tokens')->where('user_id', $verification->user_id)->update([
                'used_at' => now('UTC')->format('Y-m-d H:i:s'),
            ]);

            return (int) $verification->user_id;
        });

        if (! $userId) {
            return response()->json(['error' => 'This verification link is invalid or expired. Request a new one.'], 400);
        }

        return response()->json(['message' => 'Email verified. You can sign in now.']);
    }

    public function resendVerification(Request $request): JsonResponse
    {
        $email = Str::lower(trim((string) $request->input('email', '')));

        if ($email === '' || mb_strlen($email) > 254 || ! filter_var($email, FILTER_VALIDATE_EMAIL)) {
            return response()->json(['error' => 'Enter a valid email address.'], 400);
        }

        $user = User::query()
            ->where('email', $email)
            ->where('is_active', true)
            ->whereNull('email_verified_at')
            ->first();

        if ($user) {
            $this->sendVerificationEmail($user);
        }

        return response()->json([
            'message' => 'If an unverified account uses that email, a new verification link has been sent.',
        ]);
    }

    private function sendVerificationEmail(User $user): void
    {
        $expiryMinutes = 60;
        $token = bin2hex(random_bytes(32));

        DB::table('email_verification_tokens')->where('user_id', $user->id)->delete();
        DB::table('email_verification_tokens')->insert([
            'user_id' => $user->id,
            'token_hash' => hash('sha256', $token),
            'expires_at' => now('UTC')->addMinutes($expiryMinutes)->format('Y-m-d H:i:s'),
            'created_at' => now('UTC')->format('Y-m-d H:i:s'),
        ]);

        $origin = rtrim((string) config('app.frontend_origin'), '/');
        $verificationUrl = $origin.'/verify-email?token='.$token;

        try {
            Mail::to($user->email)->send(new VerifyEmailMail($verificationUrl, $expiryMinutes));
        } catch (Throwable $exception) {
            logger()->error('Email verification message could not be delivered.', [
                'user_id' => $user->id,
                'error' => $exception::class,
            ]);
        }
    }

    public function resetPassword(Request $request): JsonResponse
    {
        $token = (string) $request->input('token', '');
        $password = (string) $request->input('password', '');

        if (! preg_match('/^[a-f0-9]{64}$/', $token)) {
            return response()->json(['error' => 'Reset link is invalid or expired.'], 400);
        }

        if (mb_strlen($password) < 10 || strlen($password) > 72) {
            return response()->json(['error' => 'Password must be at least 10 characters and no more than 72 UTF-8 bytes.'], 400);
        }

        $userId = DB::transaction(function () use ($token, $password): ?int {
            $reset = DB::table('password_reset_tokens')
                ->join('users', 'users.id', '=', 'password_reset_tokens.user_id')
                ->where('password_reset_tokens.token_hash', hash('sha256', $token))
                ->whereNull('password_reset_tokens.used_at')
                ->where('password_reset_tokens.expires_at', '>', now('UTC')->format('Y-m-d H:i:s'))
                ->where('users.is_active', true)
                ->select('password_reset_tokens.user_id')
                ->lockForUpdate()
                ->first();

            if (! $reset) {
                return null;
            }

            DB::table('users')->where('id', $reset->user_id)->where('is_active', true)->update(['password_hash' => Hash::make($password)]);
            DB::table('password_reset_tokens')
                ->where('user_id', $reset->user_id)
                ->whereNull('used_at')
                ->update(['used_at' => now('UTC')->format('Y-m-d H:i:s')]);

            return (int) $reset->user_id;
        });

        if (! $userId) {
            return response()->json(['error' => 'Reset link is invalid or expired. Request a new one.'], 400);
        }

        return response()->json(['message' => 'Your password has been updated. Please sign in again.']);
    }

    private function userPayload(?User $user): array
    {
        return [
            'id' => $user?->id,
            'fullName' => $user?->full_name,
            'email' => $user?->email,
            'role' => $user?->role,
        ];
    }
}
