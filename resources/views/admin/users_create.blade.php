@extends('layouts.admin')

@section('content')
<div class="container">
    <h1>Create Admin User</h1>

    @if($errors->any())
        <div class="alert-danger">
            <ul>
                @foreach($errors->all() as $err)
                    <li>{{ $err }}</li>
                @endforeach
            </ul>
        </div>
    @endif

    <form action="{{ route('admin.users.store') }}" method="POST" style="max-width:600px; margin-top:16px">
        @csrf
        <div style="margin-bottom:12px">
            <label>Name</label>
            <input type="text" name="name" class="form-control" required />
        </div>

        <div style="margin-bottom:12px">
            <label>Email</label>
            <input type="email" name="email" class="form-control" required />
        </div>

        <div style="margin-bottom:12px">
            <label>Role</label>
            <select name="role" class="form-control">
                @foreach($roles as $r)
                    <option value="{{ $r }}">{{ ucfirst($r) }}</option>
                @endforeach
            </select>
        </div>

        <div style="margin-bottom:12px">
            <label>Password (optional — will auto-generate if empty)</label>
            <input type="password" name="password" class="form-control" />
        </div>

        <button class="btn-brand">Create User</button>
    </form>
</div>
@endsection
