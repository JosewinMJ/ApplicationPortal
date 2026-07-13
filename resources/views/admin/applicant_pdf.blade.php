<!doctype html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Applicant #{{ $app->id }} - {{ $app->name }}</title>
    <style>
        body { font-family: Arial, Helvetica, sans-serif; color: #111; }
        .header { display:flex; justify-content:space-between; align-items:center; margin-bottom: 18px }
        .section { margin-bottom: 12px; }
        .label { font-weight:700; color:#374151; font-size:12px }
        .value { font-size:14px; margin-top:6px }
        .two { display:flex; gap:20px }
        .box { padding:10px; border:1px solid #e6e9ef; border-radius:6px }
    </style>
</head>
<body>
    <div class="header">
        <div>
            <h2>Applicant: {{ $app->name }}</h2>
            <div style="color:#6b7280">Ref: #{{ $app->id }} • Applied: {{ $app->applied_date ?? $app->created_at }}</div>
        </div>
        <div style="text-align:right">
            <div class="label">Status</div>
            <div class="value">{{ $app->status }}</div>
        </div>
    </div>

    <div class="section box">
        <div class="label">Application Details</div>
        <div class="two" style="margin-top:8px">
            <div><div class="label">Role</div><div class="value">{{ $app->role }}</div></div>
            <div><div class="label">Workplace</div><div class="value">{{ $app->workplace }}</div></div>
        </div>
    </div>

    <div class="section box">
        <div class="label">Personal Information</div>
        <div style="margin-top:8px">
            <div class="label">Email</div>
            <div class="value">{{ $app->email }}</div>
            <div class="label">Phone</div>
            <div class="value">{{ $app->phone }}</div>
            <div class="label">Address</div>
            <div class="value">{{ $app->address }}</div>
        </div>
    </div>

    <div class="section box">
        <div class="label">Documents</div>
        <div style="margin-top:8px">
            @if($app->docRequests && $app->docRequests->count())
                <ul>
                @foreach($app->docRequests as $d)
                    <li>{{ $d->doc_name }} — {{ $d->status }} @if($d->file_data) (File: {{ $d->file_name }}) @endif</li>
                @endforeach
                </ul>
            @else
                <div class="value">No documents</div>
            @endif
        </div>
    </div>

    <div class="section box">
        <div class="label">Admin Notes & History</div>
        <div style="margin-top:8px">
            @if($app->statusHistory && $app->statusHistory->count())
                <ul>
                @foreach($app->statusHistory as $h)
                    <li>{{ $h->old_status }} ➔ {{ $h->new_status }} — {{ $h->changed_by }} ({{ $h->created_at }})</li>
                @endforeach
                </ul>
            @else
                <div class="value">No history recorded.</div>
            @endif
        </div>
    </div>

</body>
</html>
