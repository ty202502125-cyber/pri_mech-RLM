<x-mail::message>
# Verify your email

Thanks for creating a Spoke & Wrench account. Confirm your address to activate it.

<x-mail::button :url="$verificationUrl">
Verify email
</x-mail::button>

This link expires in {{ $expiryMinutes }} minutes and can be used once.

If you did not create this account, you can ignore this email.

Thanks,<br>
{{ config('app.name') }}
</x-mail::message>
