@extends('layouts.admin')

@section('content')
<div class="container">
    <div style="display:flex; justify-content:space-between; align-items:center">
        <h1>Admin Users</h1>
        <a href="{{ route('admin.users.create') }}" class="btn-brand">Add User</a>
    </div>

    <div style="margin-top: 20px">
        @if(session('message'))
            <div class="alert-success">{{ session('message') }}</div>
        @endif

        <table class="modern-table" style="width:100%; margin-top:12px">
            <thead>
                <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Active</th>
                    <th>Actions</th>
                </tr>
            </thead>
            <tbody>
                @foreach($admins as $a)
                    <tr>
                        <td>{{ $a->id }}</td>
                        <td>{{ $a->name }}</td>
                        <td>{{ $a->email }}</td>
                        <td>{{ $a->role }}</td>
                        <td>{{ $a->is_active ? 'Yes' : 'No' }}</td>
                        <td>
                            <a href="{{ route('admin.users.edit', $a->id) }}" class="btn-ghost-sm">Edit</a>
                            @if($a->role !== 'super-admin')
                                <form action="{{ route('admin.users.delete', $a->id) }}" method="POST" style="display:inline-block">
                                    @csrf
                                    <button class="btn-ghost-sm" style="color:#ef4444">Delete</button>
                                </form>
                            @endif
                        </td>
                    </tr>
                @endforeach
            </tbody>
        </table>
    </div>
</div>
@endsection
