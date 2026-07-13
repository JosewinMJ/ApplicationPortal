<?php
// api/logout.php
require_once '../auth_helper.php';

session_unset();
session_destroy();

sendJSON(['message' => 'Logged out']);
?>
