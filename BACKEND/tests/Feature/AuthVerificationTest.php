<?php

namespace Tests\Feature;

use App\Mail\PasswordResetMail;
use App\Mail\VerifyEmailMail;
use App\Models\User;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

class AuthVerificationTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        Schema::dropIfExists('email_verification_tokens');
        Schema::dropIfExists('password_reset_tokens');
        Schema::dropIfExists('users');

        Schema::create('users', function (Blueprint $table): void {
            $table->id();
            $table->string('full_name', 120);
            $table->string('email', 254)->unique();
            $table->string('password_hash', 100);
            $table->string('role', 20)->default('customer');
            $table->boolean('is_active')->default(true);
            $table->timestamp('email_verified_at')->nullable();
            $table->timestamps();
        });

        Schema::create('password_reset_tokens', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('user_id');
            $table->string('token_hash', 64)->unique();
            $table->timestamp('expires_at');
            $table->timestamp('used_at')->nullable();
            $table->timestamp('created_at')->nullable();
        });

        Schema::create('email_verification_tokens', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('user_id');
            $table->string('token_hash', 64)->unique();
            $table->timestamp('expires_at');
            $table->timestamp('used_at')->nullable();
            $table->timestamp('created_at')->nullable();
        });
    }

    public function test_register_sends_verification_email_without_signing_user_in(): void
    {
        Mail::fake();

        $response = $this->postJson('/api/auth/register', [
            'fullName' => 'New Rider',
            'email' => 'new-rider@example.com',
            'password' => 'password12345',
        ]);

        $response->assertCreated()
            ->assertJsonPath('email', 'new-rider@example.com');

        $this->assertArrayNotHasKey('token', $response->json());
        $this->assertArrayNotHasKey('user', $response->json());
        $this->assertArrayNotHasKey('verificationUrl', $response->json());

        Mail::assertSent(VerifyEmailMail::class, function (VerifyEmailMail $mail): bool {
            return $mail->hasTo('new-rider@example.com')
                && str_starts_with($mail->verificationUrl, config('app.frontend_origin').'/verify-email?token=');
        });

        $this->assertDatabaseHas('users', [
            'email' => 'new-rider@example.com',
            'email_verified_at' => null,
        ]);
        $this->assertDatabaseCount('email_verification_tokens', 1);
    }

    public function test_login_is_blocked_until_email_is_verified(): void
    {
        $user = $this->createUser([
            'email' => 'rider@example.com',
            'email_verified_at' => null,
        ]);

        $this->postJson('/api/auth/login', [
            'email' => 'rider@example.com',
            'password' => 'password12345',
        ])->assertForbidden()
            ->assertJsonPath('verification_required', true);

        $user->forceFill(['email_verified_at' => now()])->save();

        $this->postJson('/api/auth/login', [
            'email' => 'rider@example.com',
            'password' => 'password12345',
        ])->assertOk()
            ->assertJsonPath('user.email', 'rider@example.com');
    }

    public function test_forgot_password_ignores_unverified_users(): void
    {
        Mail::fake();

        $this->createUser([
            'email' => 'unverified@example.com',
            'email_verified_at' => null,
        ]);

        $this->postJson('/api/auth/forgot-password', [
            'email' => 'unverified@example.com',
        ])->assertOk();

        Mail::assertNothingSent();
        $this->assertDatabaseCount('password_reset_tokens', 0);
    }

    public function test_forgot_password_emails_verified_users_without_exposing_token(): void
    {
        Mail::fake();

        $this->createUser(['email' => 'verified@example.com']);

        $response = $this->postJson('/api/auth/forgot-password', [
            'email' => 'verified@example.com',
        ]);

        $response->assertOk();

        $this->assertArrayNotHasKey('token', $response->json());
        $this->assertArrayNotHasKey('resetUrl', $response->json());

        Mail::assertSent(PasswordResetMail::class, function (PasswordResetMail $mail): bool {
            return $mail->hasTo('verified@example.com')
                && str_starts_with($mail->resetUrl, config('app.frontend_origin').'/reset-password?token=');
        });

        $this->assertDatabaseCount('password_reset_tokens', 1);
    }

    public function test_verification_token_can_only_be_used_once(): void
    {
        Mail::fake();

        $this->postJson('/api/auth/register', [
            'fullName' => 'One Time Rider',
            'email' => 'one-time@example.com',
            'password' => 'password12345',
        ])->assertCreated();

        $token = $this->verificationTokenFor('one-time@example.com');

        $this->postJson('/api/auth/verify-email', ['token' => $token])->assertOk();

        $user = User::query()->where('email', 'one-time@example.com')->firstOrFail();
        $this->assertNotNull($user->email_verified_at);

        $this->postJson('/api/auth/verify-email', ['token' => $token])->assertBadRequest();
    }

    public function test_resend_verification_only_targets_active_unverified_users(): void
    {
        Mail::fake();

        $this->createUser([
            'email' => 'unverified@example.com',
            'email_verified_at' => null,
        ]);
        $this->createUser(['email' => 'verified@example.com']);
        $this->createUser([
            'email' => 'inactive@example.com',
            'is_active' => false,
            'email_verified_at' => null,
        ]);

        $this->postJson('/api/auth/resend-verification', ['email' => 'unverified@example.com'])->assertOk();
        $this->postJson('/api/auth/resend-verification', ['email' => 'verified@example.com'])->assertOk();
        $this->postJson('/api/auth/resend-verification', ['email' => 'inactive@example.com'])->assertOk();

        Mail::assertSent(VerifyEmailMail::class, fn (VerifyEmailMail $mail): bool => $mail->hasTo('unverified@example.com'));
        Mail::assertNotSent(VerifyEmailMail::class, fn (VerifyEmailMail $mail): bool => $mail->hasTo('verified@example.com'));
        Mail::assertNotSent(VerifyEmailMail::class, fn (VerifyEmailMail $mail): bool => $mail->hasTo('inactive@example.com'));
    }

    public function test_role_protected_routes_reject_unverified_users(): void
    {
        $user = $this->createUser([
            'email' => 'blocked@example.com',
            'email_verified_at' => null,
        ]);

        $this->actingAs($user)
            ->getJson('/api/customers/me')
            ->assertForbidden()
            ->assertJsonPath('error', 'Verify your email address before continuing.');
    }

    public function test_verification_token_cannot_verify_inactive_user(): void
    {
        $user = $this->createUser([
            'email' => 'inactive-verify@example.com',
            'is_active' => false,
            'email_verified_at' => null,
        ]);
        $token = bin2hex(random_bytes(32));

        DB::table('email_verification_tokens')->insert([
            'user_id' => $user->id,
            'token_hash' => hash('sha256', $token),
            'expires_at' => now('UTC')->addMinutes(60)->format('Y-m-d H:i:s'),
            'created_at' => now('UTC')->format('Y-m-d H:i:s'),
        ]);

        $this->postJson('/api/auth/verify-email', ['token' => $token])->assertBadRequest();

        $this->assertNull($user->fresh()->email_verified_at);
    }

    public function test_reset_token_cannot_reset_inactive_user(): void
    {
        $user = $this->createUser([
            'email' => 'inactive-reset@example.com',
            'is_active' => false,
        ]);
        $token = bin2hex(random_bytes(32));
        $originalHash = $user->password_hash;

        DB::table('password_reset_tokens')->insert([
            'user_id' => $user->id,
            'token_hash' => hash('sha256', $token),
            'expires_at' => now('UTC')->addMinutes(30)->format('Y-m-d H:i:s'),
            'created_at' => now('UTC')->format('Y-m-d H:i:s'),
        ]);

        $this->postJson('/api/auth/reset-password', [
            'token' => $token,
            'password' => 'newpassword12345',
        ])->assertBadRequest();

        $this->assertSame($originalHash, $user->fresh()->password_hash);
    }

    /**
     * @param array<string, mixed> $attributes
     */
    private function createUser(array $attributes = []): User
    {
        return User::create(array_merge([
            'full_name' => 'Test Rider',
            'email' => 'rider@example.com',
            'password_hash' => Hash::make('password12345'),
            'role' => 'customer',
            'is_active' => true,
            'email_verified_at' => now(),
        ], $attributes));
    }

    private function verificationTokenFor(string $email): string
    {
        $token = null;

        Mail::assertSent(VerifyEmailMail::class, function (VerifyEmailMail $mail) use ($email, &$token): bool {
            if (! $mail->hasTo($email)) {
                return false;
            }

            parse_str((string) parse_url($mail->verificationUrl, PHP_URL_QUERY), $query);
            $token = $query['token'] ?? null;

            return is_string($token) && preg_match('/^[a-f0-9]{64}$/', $token) === 1;
        });

        return (string) $token;
    }
}
