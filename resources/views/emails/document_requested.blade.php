<x-mail::message>
# Action Required: New Document Requested

Hello,

An administrator has requested a new document for your application at **{{ config('app.name') }}**.

**Document Requested:** {{ $docRequest->doc_name }}

Please log in to your dashboard and upload the requested document in the **Document Vault** section. Keeping your documents updated helps us move your application forward faster.

<x-mail::button :url="config('app.url') . '/dashboard'">
Upload Document
</x-mail::button>

If you need help, use the "Ask a Question" section in your dashboard and we will support you.

Thanks,<br>
{{ config('app.name') }} Team
</x-mail::message>
