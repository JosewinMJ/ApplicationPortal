@extends('layouts.admin')

@section('title', 'Support Queue | Nurses Group')

@section('content')
<header class="top-header">
    <div>
        <h1 class="page-title">Support Queue</h1>
        <p class="subtitle">Respond to candidate inquiries and application support requests.</p>
    </div>
    <div class="header-actions">
        <div class="search-bar">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--text-secondary)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" x2="16.65" y1="21" y2="16.65"/></svg>
            <input type="text" placeholder="Search by name or email..." />
        </div>
    </div>
</header>

<div class="table-container">
    <div class="card-head">
        <h3 style="font-weight: 700">Active Tickets</h3>
    </div>
    <div class="table-responsive">
        <table>
            <thead>
                <tr>
                    <th>Sender</th>
                    <th>Inquiry Details</th>
                    <th>Status</th>
                    <th>Date Received</th>
                    <th>Action</th>
                </tr>
            </thead>
            <tbody>
                @forelse($questions as $q)
                    <tr>
                        <td>
                            <div style="display: flex; align-items: center; gap: 12px">
                                <div class="avatar" style="width: 32px; height: 32px; font-size: 11px">{{ substr($q->name ?: 'G', 0, 1) }}</div>
                                <div>
                                    <div style="font-weight: 600">{{ $q->name ?: 'Guest User' }}</div>
                                    <div style="font-size: 0.75rem; color: var(--text-secondary)">{{ $q->email }}</div>
                                </div>
                            </div>
                        </td>
                        <td style="max-width: 400px">
                            <div style="font-size: 0.9rem; color: var(--text-primary); white-space: nowrap; overflow: hidden; text-overflow: ellipsis" title="{{ $q->message }}">
                                {{ $q->message }}
                            </div>
                        </td>
                        <td>
                            <span class="status-badge {{ $q->status === 'Answered' ? 'accepted' : 'pending' }}">
                                {{ $q->status ?: 'Pending' }}
                            </span>
                        </td>
                        <td style="font-size: 0.9rem; color: var(--text-secondary)">{{ $q->created_at->format('M d, Y') }}</td>
                        <td>
                            <button class="btn-primary-sm reply-btn" data-id="{{ $q->id }}" data-name="{{ $q->name }}" data-message="{{ $q->message }}">
                                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m15 14 5 5-5 5"/><path d="M4 4v7a4 4 0 0 0 4 4h12"/></svg>
                                <span>Reply</span>
                            </button>
                        </td>
                    </tr>
                @empty
                    <tr><td colSpan="5" style="text-align: center; padding: 80px; color: var(--text-secondary)">Support queue is empty. Good job!</td></tr>
                @endforelse
            </tbody>
        </table>
    </div>
</div>

<!-- Reply Modal -->
<div class="modal-backdrop" id="reply-modal" style="display: none">
    <div class="modal" style="max-width: 500px">
        <div class="modal-header">
            <h3>Response to <span id="m-candidate-name"></span></h3>
            <button class="modal-close" onclick="$('#reply-modal').fadeOut(200)">&times;</button>
        </div>
        <div class="modal-body">
            <div style="background: var(--bg-color); padding: 20px; border-radius: var(--radius-md); margin-bottom: 24px; border: 1px solid var(--border-color)">
                <div style="font-size: 0.75rem; font-weight: 700; color: var(--text-secondary); text-transform: uppercase; margin-bottom: 8px">Original Message</div>
                <p id="m-question-text" style="font-size: 0.9rem; line-height: 1.5; color: var(--text-primary)"></p>
            </div>
            <form action="{{ route('admin.questions.update') }}" method="POST" enctype="multipart/form-data">
                @csrf
                <input type="hidden" name="id" id="m-question-id" />
                <input type="hidden" name="status" value="Answered" />
                <div style="margin-bottom: 20px">
                    <label style="display: block; font-size: 0.75rem; font-weight: 700; margin-bottom: 8px; text-transform: uppercase">Your Response</label>
                    <textarea 
                        name="answer"
                        placeholder="Provide assistance or answer the inquiry..."
                        required
                        class="btn-ghost"
                        style="width: 100%; min-height: 150px; background: white; border: 1px solid var(--border-color); resize: none; color: var(--text-primary); font-size: 0.9rem; line-height: 1.5; padding: 16px"
                    ></textarea>
                </div>
                <div style="margin-top:12px">
                    <label style="display:block; font-size:0.75rem; font-weight:700; margin-bottom:6px">Attach File (optional)</label>
                    <input type="file" name="file" accept=".pdf,.jpg,.jpeg,.png" />
                </div>
                <button type="submit" class="btn-brand" style="width: 100%; margin-top:12px">Dispatch Response</button>
            </form>
        </div>
    </div>
</div>
@endsection

@section('scripts')
<script>
$(document).ready(function() {
    $('.reply-btn').click(function() {
        const id = $(this).data('id');
        const name = $(this).data('name') || 'Guest User';
        const msg = $(this).data('message');

        $('#m-question-id').val(id);
        $('#m-candidate-name').text(name);
        $('#m-question-text').text(msg);
        $('#reply-modal').fadeIn(200);
    });
});
</script>
@endsection

