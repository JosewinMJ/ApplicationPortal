@extends('layouts.admin')

@section('title', 'Interview Calendar | Nurses Group')

@section('content')
<header class="top-header">
    <div>
        <h1 class="page-title">Interview Calendar</h1>
        <p class="subtitle">Operational schedule for candidate screening and interviews.</p>
    </div>
    <div class="header-actions">
        <div class="search-bar">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--text-secondary)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" x2="16.65" y1="21" y2="16.65"/></svg>
            <input type="text" placeholder="Filter by candidate name..." />
        </div>
    </div>
</header>

<div class="table-container">
    <div class="card-head">
        <h3 style="font-weight: 700">Scheduled Sessions</h3>
    </div>
    <div class="table-responsive">
        <table>
            <thead>
                <tr>
                    <th>Candidate</th>
                    <th>Interviewer</th>
                    <th>Date & Time</th>
                    <th>Round</th>
                    <th>Platform</th>
                    <th>Status</th>
                    <th>Action</th>
                </tr>
            </thead>
            <tbody>
                @forelse($interviews as $inv)
                    <tr>
                        <td>
                            <div style="display: flex; align-items: center; gap: 12px">
                                <div class="avatar" style="width: 32px; height: 32px; font-size: 11px">{{ substr($inv->applicant_name, 0, 1) }}</div>
                                <span style="font-weight: 600">{{ $inv->applicant_name }}</span>
                            </div>
                        </td>
                        <td style="font-weight: 500">{{ $inv->interviewer }}</td>
                        <td>
                            <div style="font-weight: 600; font-size: 0.9rem">{{ \Carbon\Carbon::parse($inv->scheduled_date)->format('M d, Y') }}</div>
                            <div style="font-size: 0.75rem; color: var(--text-secondary)">{{ \Carbon\Carbon::parse($inv->scheduled_date)->format('H:i A') }}</div>
                        </td>
                        <td><span class="status-badge" style="background: #f1f5f9; color: #475569">Round {{ $inv->round_number }}</span></td>
                        <td>
                            @if($inv->meeting_link)
                                <a href="{{ $inv->meeting_link }}" target="_blank" class="btn-ghost" style="padding: 6px 12px; font-size: 0.8rem">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m22 8-6 4 6 4V8Z"/><rect width="14" height="12" x="2" y="6" rx="2" ry="2"/></svg>
                                    Join Call
                                </a>
                            @else
                                <span style="color: var(--text-secondary); font-size: 0.8rem">In-Person / TBD</span>
                            @endif
                        </td>
                        <td>
                            @php
                                $status = trim($inv->status) ?: 'Scheduled';
                                $s = strtolower($status);
                                $badgeClass = 'pending';
                                if ($s === 'passed') {
                                    $badgeClass = 'accepted';
                                } elseif (in_array($s, ['failed', 'cancelled'])) {
                                    $badgeClass = 'rejected';
                                } elseif ($s === 'completed') {
                                    $badgeClass = 'completed';
                                } elseif (in_array($s, ['scheduled', 'interview scheduled'])) {
                                    $badgeClass = 'pending';
                                }
                            @endphp
                            <span class="status-badge {{ $badgeClass }}">
                                {{ $status }}
                            </span>
                        </td>
                        <td>
                            <div style="display: flex; gap: 8px">
                                @php $s = strtolower(trim($inv->status ?? 'Scheduled')); @endphp
                                @if(in_array($s, ['interview scheduled', 'scheduled']))
                                    <button class="btn-primary-sm status-btn" data-id="{{ $inv->id }}" data-status="Completed" style="background: var(--brand)">Complete</button>
                                    <button class="btn-primary-sm status-btn" data-id="{{ $inv->id }}" data-status="Cancelled" style="background: var(--danger)">Cancel</button>
                                @elseif($s === 'completed')
                                    <button class="btn-primary-sm status-btn" data-id="{{ $inv->id }}" data-status="Passed" style="background: var(--success)">Pass</button>
                                    <button class="btn-primary-sm status-btn" data-id="{{ $inv->id }}" data-status="Failed" style="background: var(--danger)">Fail</button>
                                @else
                                    <button class="btn-primary-sm status-btn" data-id="{{ $inv->id }}" data-status="Scheduled" style="background: var(--text-secondary)">Reset</button>
                                @endif
                            </div>
                        </td>
                    </tr>
                @empty
                    <tr><td colSpan="7" style="text-align: center; padding: 80px; color: var(--text-secondary)">No scheduled interviews for this period.</td></tr>
                @endforelse
            </tbody>
        </table>
    </div>
</div>
@endsection

@section('scripts')
<script>
$(document).ready(function() {
    $('.status-btn').click(function() {
        const id = $(this).data('id');
        const status = $(this).data('status');
        if(!confirm(`Update interview status to "${status}"?`)) return;

        $(this).prop('disabled', true).text('Updating...');

        $.post('{{ route("admin.interviews.update-status") }}', {
            _token: '{{ csrf_token() }}',
            id: id,
            status: status
        }).done(() => {
            location.reload();
        }).fail((err) => {
            alert('Status update failed: ' + (err.responseJSON ? err.responseJSON.message : 'Unknown error'));
            $(this).prop('disabled', false).text(status);
        });
    });
});
</script>
@endsection
