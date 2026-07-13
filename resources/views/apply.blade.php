@extends('layouts.app')

@section('title', 'Job Application Form | Nurses Group')

@section('styles')
    <link rel="stylesheet" href="{{ asset('css/pages/base.css') }}">
    <style>
        .input-error { border-color: #ef4444 !important; }
        .err { color: #ef4444; font-size: 12px; margin-top: 4px; display: block; }
    </style>
@endsection

@section('content')
<div style="background: linear-gradient(180deg, #eef4ff 0%, #f8fbff 100%); min-height: 100vh">
    <div class="app-wrapper">
        <header class="app-header" style="border-bottom: 1px solid rgba(74, 124, 255, 0.1); padding-bottom: 15px; margin-bottom: 10px">
            <a href="{{ route('dashboard') }}" class="back-link" style="background: none; border: none; cursor: pointer; padding: 8px 12px; borderRadius: 8px; text-decoration: none; display: flex; align-items: center; gap: 8px; color: var(--text-primary)">
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-arrow-left"><line x1="19" x2="5" y1="12" y2="12"/><polyline points="12 19 5 12 12 5"/></svg> <span>Back</span>
            </a>
            <div class="header-logo">
                <img src="{{ asset('/NSG-Logo.png') }}" alt="Logo" style="height: 55px" />
            </div>
            <div style="width: 80px"></div>
        </header>

        <div class="form-container">
            @if(session('success'))
                <div style="text-align: center; padding: 60px 40px; border-radius: 32px; background: #fff">
                    <div style="background: #dcfce7; color: #166534; width: 80px; height: 80px; borderRadius: 50%; display: flex; align-items: center; justifyContent: center; margin: 0 auto 32px">
                        <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-check-circle"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
                    </div>
                    <h1 style="fontSize: 32px; fontWeight: 800; color: #1e293b; marginBottom: 16px">Application Submitted!</h1>
                    <p style="color: #64748b; fontSize: 16px; lineHeight: 1.6; marginBottom: 40px">
                        Thank you for applying to Nurses Group. Your application has been successfully received and is now being reviewed by our recruitment team.
                    </p>
                    
                    <div style="display: grid; gridTemplateColumns: 1fr 1fr; gap: 16px">
                        <a href="{{ route('dashboard') }}" class="btn-brand" style="textDecoration: none; padding: 16px; borderRadius: 16px; display: flex; flexDirection: column; alignItems: center; gap: 8px; background: var(--brand); color: #fff">
                            <span style="fontSize: 18px; fontWeight: 700">Go to Dashboard</span>
                        </a>
                        <a href="{{ route('home') }}" class="btn-secondary" style="textDecoration: none; padding: 16px; borderRadius: 16px; display: flex; flexDirection: column; alignItems: center; gap: 8px; border: 2px solid #e2e8f0; color: #1e293b; background: #fff">
                            <span style="fontSize: 18px; fontWeight: 700">Back to Home</span>
                        </a>
                    </div>
                </div>
            @else
                <div class="form-title-area">
                    <h1>Job Application Form</h1>
                    <div style="display: flex; align-items: center; justify-content: center; gap: 8px; color: var(--brand); margin-bottom: 8px; font-weight: 600; font-size: 14px">
                        <span style="display: inline-block; width: 8px; height: 8px; background: var(--brand); border-radius: 50%"></span>
                        Private & Confidential
                    </div>
                    <p class="form-subtitle">Please fill in your details below. Your personal information will be handled with strict confidentiality.</p>
                </div>

                <form action="{{ route('applications.store') }}" method="POST" enctype="multipart/form-data">
                    @csrf
                    <div class="grid-2">
                        <div class="field">
                            <label>Full Name</label>
                            <input type="text" name="name" value="{{ auth()->user()->name }}" placeholder="Enter your full name" required />
                            @error('name') <span class="err">{{ $message }}</span> @enderror
                        </div>
                        <div class="field">
                            <label>Email Address</label>
                            <input type="text" name="email" value="{{ auth()->user()->email }}" readOnly style="background: #f1f5f9; cursor: not-allowed" />
                            @error('email') <span class="err">{{ $message }}</span> @enderror
                        </div>
                        <div class="field">
                            <label>Phone Number</label>
                            <input type="text" name="phone" placeholder="Enter your phone number" required />
                            @error('phone') <span class="err">{{ $message }}</span> @enderror
                        </div>
                        <div class="field">
                            <label>Current Location</label>
                            <input type="text" name="address" placeholder="e.g. London, UK" required />
                            @error('address') <span class="err">{{ $message }}</span> @enderror
                        </div>

                        <div class="field">
                            <label>Nationality</label>
                            <input type="text" name="nationality" placeholder="Enter your nationality" required />
                            @error('nationality') <span class="err">{{ $message }}</span> @enderror
                        </div>
                        
                        <div class="field">
                            <label>Preferred Work Location</label>
                            <select name="workplace" required>
                                <option value="">-- select option --</option>
                                @foreach(['Yeovil', 'Weymouth', 'Poole', 'Cardiff', 'Bournemouth', 'Salisbury', 'Blandford', 'Birdport', 'Taunton', 'Dorchester', 'Chard', 'Glastonbury'] as $loc)
                                    <option value="{{ $loc }}">{{ $loc }}</option>
                                @endforeach
                            </select>
                            @error('workplace') <span class="err">{{ $message }}</span> @enderror
                        </div>

                        <div class="field">
                            <label>Job Category</label>
                            <select name="role" required>
                                <option value="">-- select option --</option>
                                @foreach(['Registered General Nurse', 'Healthcare Assistant', 'Support Worker', 'Kitchen Assistant'] as $role)
                                    <option value="{{ $role }}">{{ $role }}</option>
                                @endforeach
                            </select>
                            @error('role') <span class="err">{{ $message }}</span> @enderror
                        </div>

                        <div class="field full-width">
                            <label>Resume / CV <span style="color: #94a3b8; font-weight: 400; font-size: 12px">(Optional)</span></label>
                            <div style="position: relative">
                                <input type="file" name="cvData" accept=".pdf" style="opacity: 0; position: absolute; inset: 0; cursor: pointer; z-index: 2" id="cv-upload" />
                                <div style="padding: 12px; border: 1.5px dashed #cbd5e1; border-radius: 8px; text-align: center; background: #f8fafc; color: #64748b; font-size: 14px">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-upload" style="margin-bottom: 4px"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/></svg>
                                    <div id="cv-filename">Click to upload PDF (Max 2MB)</div>
                                </div>
                            </div>
                        </div>

                        <div class="field full-width">
                            <label>Experience / Message</label>
                            <textarea name="experience" rows="5" placeholder="Briefly describe your experience..." required id="experience-text"></textarea>
                            <div style="display: flex; justify-content: space-between; mt: 4px">
                                @error('experience') <span class="err">{{ $message }}</span> @enderror
                                <span style="font-size: 11px; color: #94a3b8; margin-left: auto" id="char-count">
                                    0 / 500
                                </span>
                            </div>
                        </div>
                    </div>

                    <div style="margin: 20px 0; padding: 15px; background: #f0f9ff; border-radius: 12px; border: 1px solid #bae6fd; font-size: 12px; color: #0369a1; line-height: 1.5">
                        <strong>Data Protection Notice:</strong> By submitting this form, you acknowledge that the information provided is <strong>personal</strong> and will be stored securely in our recruitment database. This data will be used solely for the purpose of processing your application at Nurses Group.
                    </div>

                    <div class="form-nav">
                        <button type="submit" class="btn-submit-theme" style="width: 100%; display: flex; align-items: center; justify-content: center; gap: 8px">
                            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-send"><line x1="22" x2="11" y1="2" y2="13"/><polyline points="22 2 15 22 11 13 2 9 22 2"/></svg> <span>Submit Application</span>
                        </button>
                    </div>
                </form>
            @endif
        </div>
    </div>
</div>
@endsection

@section('scripts')
<script>
$(document).ready(function() {
    $('#cv-upload').change(function() {
        const file = this.files[0];
        if (file) {
            $('#cv-filename').text(file.name);
        }
    });

    $('#experience-text').on('input', function() {
        const len = $(this).val().length;
        $('#char-count').text(len + ' / 500');
    });
});
</script>
@endsection
