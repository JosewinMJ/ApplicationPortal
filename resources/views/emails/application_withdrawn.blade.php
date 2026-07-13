<x-mail::message>
# Application Withdrawn

Hello,

This is to confirm that your application for the role of **{{ $application->role }}** has been successfully withdrawn as per your request.

If this was a mistake, or if you change your mind in the future, you are welcome to re-apply for any open positions on our portal.

<x-mail::button :url="config('app.url')">
Visit Portal
</x-mail::button>

Best regards,<br>
{{ config('app.name') }} Team
</x-mail::message>
