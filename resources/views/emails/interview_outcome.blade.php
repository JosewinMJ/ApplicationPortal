<x-mail::message>
# Interview {{ $status }}

Hello **{{ $interview->applicant_name }}**,

@if($status === 'Completed')
Thank you for attending your interview today with **{{ $interview->interviewer }}**. 

Your interview has been marked as **Completed**. Our team is currently reviewing your performance and credentials. We will notify you of the final decision shortly.
@elseif($status === 'Passed')
Congratulations! We are pleased to inform you that you have **Passed** your interview.

We are excited to move forward with your application. To proceed to the next stage, please log in to your dashboard and ensure all required documents are uploaded in the **Document Vault**.

<x-mail::button :url="config('app.url') . '/dashboard'">
Go to Document Vault
</x-mail::button>
@elseif($status === 'Failed')
Thank you for your interest in **{{ config('app.name') }}** and for taking the time to interview with us.

We regret to inform you that we will not be moving forward with your application at this time. We appreciate the opportunity to have met you and wish you the best in your future endeavors.
@else
Your interview status has been updated to: **{{ $status }}**.
@endif

<x-mail::button :url="config('app.url') . '/dashboard'">
View Dashboard
</x-mail::button>

Best regards,<br>
{{ config('app.name') }} Team
</x-mail::message>
