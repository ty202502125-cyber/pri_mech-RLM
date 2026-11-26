<x-mail::message>
# Reset your password

We received a request to reset the password for your Spoke & Wrench account.

<x-mail::button :url="$resetUrl">
Reset password
</x-mail::button>

This link expires in {{ $expiryMinutes }} minutes and can be used once.

If you did not request a password reset, you can ignore this email.

Thanks,<br>
{{ config('app.name') }}
</x-mail::message>
