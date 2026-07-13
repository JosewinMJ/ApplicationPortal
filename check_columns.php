<?php
try {
    $pdo = new PDO('mysql:host=localhost;dbname=care_portal', 'root', '');
    $stmt = $pdo->query('DESCRIBE applications');
    $columns = $stmt->fetchAll(PDO::FETCH_ASSOC);
    foreach ($columns as $col) {
        echo $col['Field'] . " (" . $col['Type'] . ")\n";
    }
} catch (Exception $e) {
    echo "Error: " . $e->getMessage() . "\n";
}
?>
