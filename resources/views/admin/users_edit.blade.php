@extends('layouts.admin')

@section('content')
<div class="container">
    <h1>Edit Admin User</h1>

    @if($errors->any())
        <div class="alert-danger">
            <ul>
                @foreach($errors->all() as $err)
                    <li>{{ $err }}</li>
                @endforeach
            </ul>
        </div>
    @endif

    <form action="{{ route('admin.users.update', $admin->id) }}" method="POST" style="max-width:600px; margin-top:16px">
        @csrf
        <div style="margin-bottom:12px">
            <label>Name</label>
            <input type="text" name="name" class="form-control" value="{{ $admin->name }}" required />
        </div>

        <div style="margin-bottom:12px">
            <label>Email</label>
            <input type="email" name="email" class="form-control" value="{{ $admin->email }}" required />
        </div>

        <div style="margin-bottom:12px">
            <label>Role</label>
            <select name="role" class="form-control">
                @foreach($roles as $r)
                    <option value="{{ $r }}" @if($admin->role===$r) selected @endif>{{ ucfirst($r) }}</option>
                @endforeach
            </select>
        </div>

        <div style="margin-bottom:12px">
            <label>Active</label>
            <select name="is_active" class="form-control">
                <option value="1" @if($admin->is_active) selected @endif>Yes</option>
                <option value="0" @if(!$admin->is_active) selected @endif>No</option>
            </select>
        </div>

        <div style="margin-bottom:12px">
            <label>Reset Password (optional)</label>
            <input type="password" name="password" class="form-control" />
        </div>

        <button class="btn-brand">Update User</button>
    </form>
</div>
@endsection
