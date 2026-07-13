<x-mail::message>
# Interview Scheduled

Hello **{{ $interview->applicant_name }}**,

Your interview has been scheduled and the details are now available in your dashboard.

**Date & Time:** {{ \Carbon\Carbon::parse($interview->scheduled_date)->format('D, M d, Y @ H:i') }}
**Interviewer:** {{ $interview->interviewer }}

@if($interview->meeting_link)
**Meeting Link:** [Join Interview]({{ $interview->meeting_link }})
@endif

Please arrive at least 5 minutes before the interview and make sure your profile documents are complete.

<x-mail::button :url="config('app.url') . '/dashboard'">
View Interview Details
</x-mail::button>

Best regards,<br>
{{ config('app.name') }} Team
</x-mail::message>
