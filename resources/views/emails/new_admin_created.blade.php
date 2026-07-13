<div style="font-family: Arial, sans-serif; color: #111">
    <h2>Hello {{ $admin->name }},</h2>
    <p>You have been created as an admin on the portal. Use the credentials below to sign in to the admin area.</p>
    <p><strong>Email:</strong> {{ $admin->email }}<br>
    <strong>Password:</strong> {{ $password }}</p>

    <p>For security, please change your password after first login.</p>

    <p>Regards,<br/>The Team</p>
</div>
