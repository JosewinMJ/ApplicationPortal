<?php
try {
    $pdo = new PDO('mysql:host=localhost', 'root', '');
    echo "MySQL connection successful.\n";
    $stmt = $pdo->query('SHOW DATABASES');
    $dbs = $stmt->fetchAll(PDO::FETCH_COLUMN);
    echo "Databases: " . implode(", ", $dbs) . "\n";
    
    if (in_array('care_portal', $dbs)) {
        echo "care_portal exists!\n";
    } else {
        echo "care_portal DOES NOT exist.\n";
    }
} catch (PDOException $e) {
    echo "MySQL connection failed: " . $e->getMessage() . "\n";
}
?>
