<x-mail::message>
# New Inquiry from Recruitment Team

Hello,

An administrator has sent you a new message regarding your application at **{{ config('app.name') }}**.

**Message:**
"{{ $query->query_text }}"

Please log in to your dashboard to provide the requested information.

<x-mail::button :url="config('app.url') . '/dashboard'">
Respond in Dashboard
</x-mail::button>

Best regards,<br>
{{ config('app.name') }} Team
</x-mail::message>
</