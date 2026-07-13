<x-mail::message>
# Application Status Update

Hello **{{ $application->name }}**,

Your application for **{{ $application->role }}** has been updated.

**Application ID:** #{{ $application->id }}
**Current Status:** {{ $application->status }}
**Workplace:** {{ $application->workplace }}
**Applied On:** {{ $application->applied_date }}

@if($application->status === 'Passed Interview')
**Next Step:** Please make sure your requested documents are uploaded and up to date.
@elseif($application->status === 'Interview Scheduled')
**Next Step:** Check interview details and join the meeting link from your dashboard.
@elseif($application->status === 'Accepted')
**Next Step:** Follow the onboarding instructions on your dashboard.
@elseif($application->status === 'Rejected')
**Next Step:** Visit the dashboard for any candidate feedback or possible next roles.
@endif

You can follow the full progress flow and latest application details in your dashboard.

<x-mail::button :url="config('app.url') . '/dashboard'">
View Dashboard
</x-mail::button>

Best regards,<br>
{{ config('app.name') }} Team
</x-mail::message>
