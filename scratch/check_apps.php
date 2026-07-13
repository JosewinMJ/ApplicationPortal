<?php
require_once 'db.php';
try {
    $stmt = $pdo->query("SELECT COUNT(*) as count FROM APPLICATIONS");
    $res = $stmt->fetch();
    echo "Applications count: " . $res['count'] . "\n";
    
    $stmt = $pdo->query("SELECT * FROM APPLICATIONS LIMIT 5");
    $apps = $stmt->fetchAll();
    print_r($apps);
} catch (Exception $e) {
    echo "Error: " . $e->getMessage() . "\n";
}
?>
