<?php
// Optional server handler for later hosting with PHP.
// GitHub Pages will not run PHP; this is for a future real server.

$uploadDir = __DIR__ . '/uploads/';

if (!is_dir($uploadDir)) {
    mkdir($uploadDir, 0755, true);
}

$application = [
    'owner_name' => $_POST['owner_name'] ?? '',
    'phone' => $_POST['phone'] ?? '',
    'email' => $_POST['email'] ?? '',
    'location' => $_POST['location'] ?? '',
    'apartment_type' => $_POST['apartment_type'] ?? '',
    'price_range' => $_POST['price_range'] ?? '',
    'availability' => $_POST['availability'] ?? '',
    'notes' => $_POST['notes'] ?? '',
    'created_at' => date('c'),
    'pictures' => [],
];

if (!empty($_FILES['pictures']['name'][0])) {
    foreach ($_FILES['pictures']['name'] as $index => $name) {
        if ($_FILES['pictures']['error'][$index] !== UPLOAD_ERR_OK) {
            continue;
        }

        $safeName = preg_replace('/[^a-zA-Z0-9._-]/', '-', basename($name));
        $target = $uploadDir . time() . '-' . $safeName;

        if (move_uploaded_file($_FILES['pictures']['tmp_name'][$index], $target)) {
            $application['pictures'][] = basename($target);
        }
    }
}

$saved = file_put_contents(
    __DIR__ . '/applications.jsonl',
    json_encode($application, JSON_UNESCAPED_SLASHES) . PHP_EOL,
    FILE_APPEND
);

// --- EMAIL NOTIFICATION SETUP ---
$to = "eisaelannad0@gmail.com"; // 👈 CHANGE THIS TO YOUR ACTUAL EMAIL
$subject = "New Asilah Marina Rental Application!";

$message = "You received a new application:\n\n";
foreach ($application as $key => $value) {
    if ($key !== 'pictures') {
        $message .= ucfirst(str_replace('_', ' ', $key)) . ": " . $value . "\n";
    }
}
$message .= "\nPictures uploaded: " . count($application['pictures']);

$headers = "From: webmaster@localhost\r\n" .
           "Reply-To: " . ($application['email'] ?: 'no-reply@localhost') . "\r\n" .
           "X-Mailer: PHP/" . phpversion();

// Send the mail
mail($to, $subject, $message, $headers);

if ($saved === false) {
    http_response_code(500);
    echo 'Could not save application.';
    exit;
}

echo 'Application received. We will contact you soon.';
