<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Credentials: true');

if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

if (!isset($_SESSION['math_sum'])) {
    $_SESSION['math_x'] = rand(1, 12);
    $_SESSION['math_y'] = rand(1, 12);
    $_SESSION['math_sum'] = $_SESSION['math_x'] + $_SESSION['math_y'];
}

echo json_encode([
    'x' => (int) $_SESSION['math_x'],
    'y' => (int) $_SESSION['math_y'],
]);
