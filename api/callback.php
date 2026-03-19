<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Credentials: true');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

$langStrings = [
    'ru' => [
        'msg_success' => 'Спасибо! Мы вам перезвоним.',
        'msg_math_wrong' => 'Неверный ответ. Попробуйте снова.',
        'msg_error' => 'Заполните все поля.',
        'msg_duplicate' => 'Заявка уже отправлена. Мы с вами свяжемся.',
        'call_request' => 'Заказан звонок от',
        'call_please' => 'Пожалуйста, перезвоните',
    ],
    'am' => [
        'msg_success' => 'Շնորհակալություն! Մենք ձեզ կզանգենք։',
        'msg_math_wrong' => 'Սխալ պատասխան: Փորձեք կրկին:',
        'msg_error' => 'Լրացրեք բոլոր դաշտերը։',
        'msg_duplicate' => 'Դիմումն արդեն ուղարկված է: Մենք կկապնվենք ձեզ հետ:',
        'call_request' => 'Զանգ պատվիրվել է',
        'call_please' => 'Խնդրում ենք զանգահարել',
    ],
    'en' => [
        'msg_success' => 'Thank you! We will call you back.',
        'msg_math_wrong' => 'Wrong answer. Please try again.',
        'msg_error' => 'Please fill in all fields.',
        'msg_duplicate' => 'Application already sent. We will contact you.',
        'call_request' => 'Callback requested from',
        'call_please' => 'Please call back',
    ],
];

$lang = $_POST['lang'] ?? $_GET['lang'] ?? 'ru';
$lang = in_array($lang, ['ru', 'am', 'en']) ? $lang : 'ru';
$s = $langStrings[$lang] ?? $langStrings['ru'];

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(['ok' => false, 'message' => $s['msg_error']]);
    exit;
}

$name = trim($_POST['name'] ?? '');
$phone = trim($_POST['phone'] ?? '');
$msg = trim($_POST['message'] ?? '');
$userAnswer = (int) ($_POST['math_answer'] ?? -999);
$expectedSum = (int) ($_SESSION['math_sum'] ?? 0);

if ($userAnswer !== $expectedSum) {
    $_SESSION['math_x'] = rand(1, 12);
    $_SESSION['math_y'] = rand(1, 12);
    $_SESSION['math_sum'] = $_SESSION['math_x'] + $_SESSION['math_y'];
    echo json_encode(['ok' => false, 'message' => $s['msg_math_wrong']]);
    exit;
}

if (isset($_SESSION['last_form_hash']) && $_SESSION['last_form_hash'] === md5($name . $phone . floor(time() / 1800))) {
    $_SESSION['math_x'] = rand(1, 12);
    $_SESSION['math_y'] = rand(1, 12);
    $_SESSION['math_sum'] = $_SESSION['math_x'] + $_SESSION['math_y'];
    echo json_encode(['ok' => false, 'message' => $s['msg_duplicate']]);
    exit;
}

if (!$name || !$phone) {
    echo json_encode(['ok' => false, 'message' => $s['msg_error']]);
    exit;
}

$formHash = md5($name . $phone . floor(time() / 1800));
$phoneClean = str_replace(['+', ' ', '(', ')', '-'], '', $phone);

$message = $s['call_request'] . ': ' . $name . ' (' . $phoneClean . '). ' . $s['call_please'] . '!';
if ($msg) {
    $message .= "\nСообщение: " . $msg;
}

$your_number = '37477077001';
$url = 'https://msg.am/Xml_Api/index.php';
$username = 'inf_fleetgo';
$password = 'Te21Ew36$';
$originator = 'Fleet GO';
$sms_id = rand(201, 1000000);

$xmlData = '<?xml version="1.0" encoding="UTF-8"?>
<xml_request name="sms_send">
    <xml_user lgn="' . $username . '" pwd="' . $password . '"/>
    <sms sms_id="' . $sms_id . '" number="' . $your_number . '" source_number="' . $originator . '" ttl="10">' . htmlspecialchars($message) . '</sms>
</xml_request>';

$ch = curl_init($url);
curl_setopt($ch, CURLOPT_POST, true);
curl_setopt($ch, CURLOPT_POSTFIELDS, $xmlData);
curl_setopt($ch, CURLOPT_HTTPHEADER, ['Content-Type: application/xml', 'Content-Charset: UTF-8']);
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_SSL_VERIFYHOST, 0);
curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, 0);
curl_setopt($ch, CURLOPT_TIMEOUT, 30);

$response = curl_exec($ch);
$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);

if ($httpCode === 200) {
    $_SESSION['last_form_hash'] = $formHash;
    $_SESSION['popup_shown'] = true;
    $_SESSION['math_x'] = rand(1, 12);
    $_SESSION['math_y'] = rand(1, 12);
    $_SESSION['math_sum'] = $_SESSION['math_x'] + $_SESSION['math_y'];
    echo json_encode(['ok' => true, 'message' => $s['msg_success']]);
} else {
    echo json_encode(['ok' => false, 'message' => 'Ошибка при отправке. Попробуйте позже.']);
}
