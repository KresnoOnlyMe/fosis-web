<?php

// -------------------------------------------------------------
// Security Pillar 5: Strict CORS Whitelist Protection
// -------------------------------------------------------------
$allowedOrigins = [
    'http://localhost:5173',
    'http://127.0.0.1:5173',
    'http://localhost:3000',
    'http://127.0.0.1:3000',
    'http://localhost:8000',
    'http://127.0.0.1:8000'
];

$httpOrigin = $_SERVER['HTTP_ORIGIN'] ?? '';
if (in_array($httpOrigin, $allowedOrigins, true)) {
    header("Access-Control-Allow-Origin: $httpOrigin");
    header("Access-Control-Allow-Credentials: true");
} else {
    // Default safe local origin for Vite dev
    header("Access-Control-Allow-Origin: http://localhost:5173");
}
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'OPTIONS') {
    http_response_code(200);
    exit;
}

header("Content-Type: application/json; charset=UTF-8");

// Database configuration: environment-based detection for Localhost and Live Hosting
$isLiveHosting = (isset($_SERVER['HTTP_HOST']) && strpos($_SERVER['HTTP_HOST'], 'asaindo.ac.id') !== false)
    || (isset($_SERVER['SERVER_NAME']) && strpos($_SERVER['SERVER_NAME'], 'asaindo.ac.id') !== false);

if ($isLiveHosting) {
    $host = getenv('DB_HOST') ?: '127.0.0.1';
    $port = (int)(getenv('DB_PORT') ?: 3306);
    $db   = getenv('DB_DATABASE') ?: 'fosis_db';
    $user = getenv('DB_USERNAME') ?: 'fosis_user';
    $pass = getenv('DB_PASSWORD') ?: '';
} else {
    $host = '127.0.0.1';
    $port = 3306;
    $db   = 'fosis_db';
    $user = 'root';
    $pass = '';
}

$pdo = null;
try {
    $dsn = "mysql:host=$host;port=$port;dbname=$db;charset=utf8mb4";
    $pdo = new PDO($dsn, $user, $pass, [
        PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC
    ]);

    // Ensure vehicle_logs table and modern schema columns are safely auto-migrated
    $autoMigrations = [
        // Security Pillar 4: Anti Brute-Force Rate Limiting Table
        "CREATE TABLE IF NOT EXISTS login_attempts (
            id INT AUTO_INCREMENT PRIMARY KEY,
            ip_address VARCHAR(45) NOT NULL,
            identifier VARCHAR(150) NOT NULL,
            attempt_time INT NOT NULL,
            is_success TINYINT(1) NOT NULL,
            INDEX idx_attempt (ip_address, identifier, attempt_time)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4",

        // Security Pillar 2: Expand password_pin to support BCRYPT hashes (60+ chars)
        "ALTER TABLE users MODIFY COLUMN password_pin VARCHAR(255) NOT NULL DEFAULT '1234567890'",

        // Bug 1: LONGTEXT for photos and work_photos_json in ticket_job_reports
        "ALTER TABLE ticket_job_reports MODIFY COLUMN photo_before_url LONGTEXT NULL",
        "ALTER TABLE ticket_job_reports MODIFY COLUMN photo_after_url LONGTEXT NULL",
        "ALTER TABLE ticket_job_reports ADD COLUMN work_photos_json LONGTEXT NULL",

        // Bug 2: Dynamic status and technical columns on tickets table
        "ALTER TABLE tickets MODIFY COLUMN sla_status VARCHAR(50) NOT NULL DEFAULT 'IN SLA'",
        "ALTER TABLE tickets MODIFY COLUMN status VARCHAR(50) NOT NULL DEFAULT 'IN_PROGRESS'",
        "ALTER TABLE tickets ADD COLUMN maintenance_status VARCHAR(50) NOT NULL DEFAULT 'ON PROGRESS'",
        "ALTER TABLE tickets ADD COLUMN admin_status VARCHAR(50) NOT NULL DEFAULT 'DONE'",
        "ALTER TABLE tickets ADD COLUMN infra_category VARCHAR(100) NULL",
        "ALTER TABLE tickets ADD COLUMN infra_activity TEXT NULL",
        "ALTER TABLE tickets ADD COLUMN impact VARCHAR(100) NULL",
        "ALTER TABLE tickets ADD COLUMN service_impact VARCHAR(100) NULL",
        "ALTER TABLE tickets ADD COLUMN cr_status VARCHAR(50) NULL",
        "ALTER TABLE tickets ADD COLUMN mitra VARCHAR(100) NULL",
        "ALTER TABLE tickets ADD COLUMN kegiatan VARCHAR(100) NULL",
        "ALTER TABLE tickets ADD COLUMN requestor VARCHAR(100) NULL",
        "ALTER TABLE tickets ADD COLUMN task_type VARCHAR(50) NULL",
        "ALTER TABLE tickets ADD COLUMN material_used TEXT NULL",
        "ALTER TABLE tickets ADD COLUMN otdr_attachments LONGTEXT NULL",
        "ALTER TABLE tickets ADD COLUMN secret_notes TEXT NULL",
        "ALTER TABLE tickets ADD COLUMN workflow_history_json LONGTEXT NULL",
        "ALTER TABLE tickets ADD COLUMN dept_head_comment TEXT NULL",
        "ALTER TABLE tickets ADD COLUMN dept_head_commented_by VARCHAR(120) NULL",
        "ALTER TABLE tickets ADD COLUMN dept_head_commented_at DATETIME NULL",
        "ALTER TABLE tickets ADD COLUMN admin_task VARCHAR(100) NULL",
        "ALTER TABLE tickets ADD COLUMN sub_task VARCHAR(150) NULL",
        "ALTER TABLE tickets ADD COLUMN sub_task1 VARCHAR(150) NULL",
        "ALTER TABLE tickets ADD COLUMN via_channel VARCHAR(80) NULL",
        "ALTER TABLE tickets ADD COLUMN admin_kategori VARCHAR(80) NULL",
        "ALTER TABLE tickets ADD COLUMN admin_activity VARCHAR(100) NULL",
        "ALTER TABLE tickets ADD COLUMN bulan VARCHAR(30) NULL",
        "ALTER TABLE tickets ADD COLUMN tahun VARCHAR(20) NULL",
        "ALTER TABLE tickets ADD COLUMN tanggal VARCHAR(30) NULL",

        // Chat messages extra columns
        "ALTER TABLE chat_messages ADD COLUMN attached_form_status VARCHAR(80) NULL",
        "ALTER TABLE chat_messages ADD COLUMN attachment_name VARCHAR(255) NULL",
        "ALTER TABLE chat_messages ADD COLUMN attachment_size VARCHAR(50) NULL",

        // Users permissions columns
        "ALTER TABLE users ADD COLUMN can_create_ticket BOOLEAN NOT NULL DEFAULT 1",
        "ALTER TABLE users ADD COLUMN can_edit_ticket BOOLEAN NOT NULL DEFAULT 1",
        "ALTER TABLE users ADD COLUMN can_delete_ticket BOOLEAN NOT NULL DEFAULT 0",
        "ALTER TABLE users ADD COLUMN can_import_permit BOOLEAN NOT NULL DEFAULT 0",
        "ALTER TABLE users ADD COLUMN can_export_pdf BOOLEAN NOT NULL DEFAULT 1",

        // Vehicle logs modern columns
        "ALTER TABLE vehicle_logs ADD COLUMN borrower_user_id VARCHAR(50) NULL",
        "ALTER TABLE vehicle_logs ADD COLUMN borrower_username VARCHAR(100) NULL",
        "ALTER TABLE vehicle_logs ADD COLUMN borrower_name VARCHAR(150) NULL",
        "ALTER TABLE vehicle_logs ADD COLUMN latitude DECIMAL(10,7) NULL DEFAULT -6.2322",
        "ALTER TABLE vehicle_logs ADD COLUMN longitude DECIMAL(10,7) NULL DEFAULT 106.8317",
        "ALTER TABLE vehicle_logs ADD COLUMN is_motor TINYINT(1) NOT NULL DEFAULT 0",
        "ALTER TABLE vehicle_logs MODIFY COLUMN odometer_out VARCHAR(50) NOT NULL DEFAULT '0 KM'",
        "ALTER TABLE vehicle_logs MODIFY COLUMN odometer_in VARCHAR(50) NULL DEFAULT '-'",

        // Permits ownership and direct activation columns
        "ALTER TABLE permits ADD COLUMN created_by VARCHAR(150) NULL",
        "ALTER TABLE permits ADD COLUMN user_id VARCHAR(100) NULL",
        "ALTER TABLE permits MODIFY COLUMN status VARCHAR(50) NOT NULL DEFAULT 'APPROVED'"
    ];
    foreach ($autoMigrations as $alterSql) {
        try {
            $pdo->exec($alterSql);
        } catch (Exception $ign) {
            // Column already exists or table not yet initialized
        }
    }

    // Ensure default materials exist in MySQL
    $matCount = 0;
    try {
        $matCount = (int)$pdo->query("SELECT COUNT(*) FROM materials")->fetchColumn();
    } catch (Exception $ign) {}

    if ($matCount === 0) {
        $defaultMaterials = [
            ['mat-001', 'MAT-FO-01', 'Fiber Optic Cable Single Mode 24 Core', 'CABLE', 1250, 'meters', 200],
            ['mat-002', 'MAT-FO-02', 'Joint Closure 24-48 Core Waterproof', 'CLOSURE', 18, 'pcs', 5],
            ['mat-003', 'MAT-SFP-01', 'SFP Transceiver 1.25G 1310nm 20km', 'TRANSCEIVER', 32, 'pcs', 10],
            ['mat-004', 'MAT-PC-01', 'Patchcord SC-LC Duplex 3M Single Mode', 'PATCHCORD', 64, 'pcs', 15],
            ['mat-005', 'MAT-PS-01', 'Protection Sleeve 60mm', 'ACCESSORY', 450, 'pcs', 100]
        ];
        $matStmt = $pdo->prepare("
            INSERT INTO materials (id, code, name, category, stock, unit, min_stock)
            VALUES (?, ?, ?, ?, ?, ?, ?)
            ON DUPLICATE KEY UPDATE name = VALUES(name)
        ");
        foreach ($defaultMaterials as $m) {
            try { $matStmt->execute($m); } catch (Exception $ign) {}
        }
    }
} catch (PDOException $e) {
    $dbError = $e->getMessage();
}

$uri = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH);
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

// If root URL or front-end page is requested, serve React SPA index.html
if ($uri === '/' || $uri === '' || $uri === '/index.html' || $uri === '/index.php') {
    if (file_exists(__DIR__ . '/index.html')) {
        header('Content-Type: text/html; charset=UTF-8');
        readfile(__DIR__ . '/index.html');
        exit;
    }
}

// Helper for JSON output
function jsonOutput($data, $status = 200) {
    http_response_code($status);
    echo json_encode($data);
    exit;
}

// -------------------------------------------------------------
// Security Pillar 6: HMAC-SHA256 Cryptographic Token Security
// -------------------------------------------------------------
define('FOSIS_SECRET_KEY', getenv('FOSIS_SECRET_KEY') ?: 'CHANGE_ME_IN_PRODUCTION_ENV');

function base64UrlEncode($data) {
    return rtrim(strtr(base64_encode($data), '+/', '-_'), '=');
}

function base64UrlDecode($data) {
    return base64_decode(strtr($data, '-_', '+/'));
}

function generateSecureToken($user) {
    $header = json_encode(['typ' => 'JWT', 'alg' => 'HS256']);
    $role = $user['role'] ?? 'Teknisi';
    $isSuperAdmin = (strcasecmp($role, 'Super Admin') === 0 || strcasecmp($role, 'Administration Hub') === 0);

    $payload = json_encode([
        'iss' => 'fosis-backend-auth',
        'sub' => (string)($user['id'] ?? 'usr-001'),
        'id' => (string)($user['id'] ?? 'usr-001'),
        'name' => $user['name'] ?? 'User',
        'email' => $user['email'] ?? '',
        'role' => $role,
        'isSuperAdmin' => $isSuperAdmin,
        'canDelete' => !empty($user['can_delete_ticket']) || !empty($user['canDelete']) || $isSuperAdmin,
        'iat' => time(),
        'exp' => time() + (86400 * 7) // Valid for 7 days
    ]);

    $b64Header = base64UrlEncode($header);
    $b64Payload = base64UrlEncode($payload);
    $signature = hash_hmac('sha256', "$b64Header.$b64Payload", FOSIS_SECRET_KEY, true);
    $b64Signature = base64UrlEncode($signature);

    return "$b64Header.$b64Payload.$b64Signature";
}

function verifyAuthToken($token) {
    if (empty($token) || !is_string($token)) return null;

    $parts = explode('.', $token);
    if (count($parts) !== 3) return null;

    list($b64Header, $b64Payload, $b64Signature) = $parts;
    $expectedSig = base64UrlEncode(hash_hmac('sha256', "$b64Header.$b64Payload", FOSIS_SECRET_KEY, true));

    if (!hash_equals($expectedSig, $b64Signature)) {
        return null; // Signature signature tampered!
    }

    $payload = json_decode(base64UrlDecode($b64Payload), true);
    if (!$payload) return null;

    if (isset($payload['exp']) && $payload['exp'] < time()) {
        return null; // Token expired
    }

    return $payload;
}

function getBearerToken() {
    $headers = null;
    if (!empty($_SERVER['HTTP_AUTHORIZATION'])) {
        $headers = trim($_SERVER['HTTP_AUTHORIZATION']);
    } elseif (!empty($_SERVER['REDIRECT_HTTP_AUTHORIZATION'])) {
        $headers = trim($_SERVER['REDIRECT_HTTP_AUTHORIZATION']);
    } elseif (!empty($_SERVER['Authorization'])) {
        $headers = trim($_SERVER['Authorization']);
    } elseif (!empty($_SERVER['HTTP_X_AUTHORIZATION'])) {
        $headers = trim($_SERVER['HTTP_X_AUTHORIZATION']);
    } elseif (!empty($_SERVER['HTTP_X_AUTH_TOKEN'])) {
        return trim($_SERVER['HTTP_X_AUTH_TOKEN']);
    } elseif (function_exists('apache_request_headers')) {
        $req = apache_request_headers();
        foreach ($req as $k => $v) {
            if (strcasecmp($k, 'Authorization') === 0 || strcasecmp($k, 'X-Authorization') === 0) {
                $headers = trim($v);
                break;
            }
        }
    }

    if (!empty($headers) && preg_match('/Bearer\s+(\S+)/i', $headers, $matches)) {
        return $matches[1];
    }
    if (!empty($headers) && substr_count($headers, '.') === 2) {
        return $headers;
    }
    if (!empty($_GET['token'])) {
        return trim($_GET['token']);
    }
    return null;
}

function getAuthenticatedUser() {
    $token = getBearerToken();
    if (!$token) return null;
    return verifyAuthToken($token);
}

// -------------------------------------------------------------
// Security Pillar 1: RBAC Middleware Engine
// -------------------------------------------------------------
function requireAuth() {
    $user = getAuthenticatedUser();
    if (!$user) {
        jsonOutput([
            'success' => false,
            'code' => 'UNAUTHORIZED',
            'message' => 'Akses ditolak: Autentikasi diperlukan. Sertakan Bearer Token yang sah.'
        ], 401);
    }
    return $user;
}

function requireRoles(array $allowedRoles) {
    $user = requireAuth();
    $role = $user['role'] ?? '';
    $isSuperAdmin = !empty($user['isSuperAdmin']) || (strcasecmp($role, 'Super Admin') === 0 || strcasecmp($role, 'Administration Hub') === 0);

    if ($isSuperAdmin) {
        return $user;
    }

    foreach ($allowedRoles as $allowed) {
        if (strcasecmp($role, $allowed) === 0) {
            return $user;
        }
    }

    jsonOutput([
        'success' => false,
        'code' => 'FORBIDDEN',
        'message' => "Akses ditolak: Anda tidak memiliki wewenang untuk tindakan ini. Diperlukan peran: " . implode(', ', $allowedRoles)
    ], 403);
}

// -------------------------------------------------------------
// Security Pillar 2: BCRYPT Password Verification & Auto-Upgrade
// -------------------------------------------------------------
function verifyAndUpgradePassword($pdo, $userRow, $inputPin) {
    $stored = (string)($userRow['password_pin'] ?? '');
    $isBcrypt = (substr($stored, 0, 4) === '$2y$' || substr($stored, 0, 4) === '$2a$' || substr($stored, 0, 4) === '$2b$');

    $isValid = false;
    if ($isBcrypt) {
        $isValid = password_verify($inputPin, $stored);
    } else {
        // Plaintext comparison for initial migration
        if (hash_equals($stored, $inputPin)) {
            $isValid = true;
            // Seamless auto-upgrade to BCRYPT
            if ($pdo && !empty($userRow['id'])) {
                try {
                    $newHash = password_hash($inputPin, PASSWORD_BCRYPT);
                    $upd = $pdo->prepare("UPDATE users SET password_pin = ? WHERE id = ?");
                    $upd->execute([$newHash, $userRow['id']]);
                } catch (Exception $e) {}
            }
        }
    }
    return $isValid;
}

// -------------------------------------------------------------
// Security Pillar 4: Anti Brute-Force Rate Limiting (5 attempts / 15 mins)
// -------------------------------------------------------------
function checkRateLimit($pdo, $identifier) {
    if (!$pdo) return true;
    $ip = $_SERVER['REMOTE_ADDR'] ?? '127.0.0.1';
    $window = time() - (15 * 60); // 15 minutes window

    try {
        $stmt = $pdo->prepare("
            SELECT COUNT(*) FROM login_attempts 
            WHERE (ip_address = ? OR identifier = ?) 
              AND is_success = 0 
              AND attempt_time >= ?
        ");
        $stmt->execute([$ip, $identifier, $window]);
        $failedCount = (int)$stmt->fetchColumn();

        return $failedCount < 5;
    } catch (Exception $e) {
        return true;
    }
}

function recordLoginAttempt($pdo, $identifier, $isSuccess) {
    if (!$pdo) return;
    $ip = $_SERVER['REMOTE_ADDR'] ?? '127.0.0.1';
    try {
        $stmt = $pdo->prepare("
            INSERT INTO login_attempts (ip_address, identifier, attempt_time, is_success) 
            VALUES (?, ?, ?, ?)
        ");
        $stmt->execute([$ip, $identifier, time(), $isSuccess ? 1 : 0]);

        // Cleanup attempts older than 24 hours
        $cleanup = time() - 86400;
        $pdo->prepare("DELETE FROM login_attempts WHERE attempt_time < ?")->execute([$cleanup]);
    } catch (Exception $e) {}
}

// -------------------------------------------------------------
// Security Pillar 7: Base64 Photo Upload Sanitization & Limit 4MB
// -------------------------------------------------------------
function sanitizeBase64Photo($dataUrl, $maxBytes = 4194304) {
    if (empty($dataUrl) || !is_string($dataUrl)) return null;

    if (preg_match('#^data:(image/(?:jpeg|png|webp|gif));base64,(.+)$#i', $dataUrl, $matches)) {
        $base64Data = $matches[2];
        $binary = base64_decode($base64Data, true);

        if ($binary === false) {
            jsonOutput(['success' => false, 'message' => 'Format file foto tidak valid (Base64 decode gagal).'], 400);
        }

        if (strlen($binary) > $maxBytes) {
            jsonOutput(['success' => false, 'message' => 'Ukuran foto melebihi batas maksimal 4 MB.'], 400);
        }

        return $dataUrl;
    }

    if (filter_var($dataUrl, FILTER_VALIDATE_URL) || strpos($dataUrl, '/uploads/') === 0) {
        return filter_var($dataUrl, FILTER_SANITIZE_URL);
    }

    return null;
}

// Helper: Extract up to 5 sanitized photos for work_photos_json + photo_before_url & photo_after_url
function extractSanitizedWorkPhotos(array $input) {
    $photos = [];
    $rawList = $input['workPhotos'] ?? $input['work_photos'] ?? null;
    if (is_string($rawList)) {
        $decoded = json_decode($rawList, true);
        if (is_array($decoded)) $rawList = $decoded;
    }
    if (is_array($rawList)) {
        $idx = 1;
        foreach ($rawList as $p) {
            if ($idx > 5) break;
            $dataUrl = null;
            $name = "Photo {$idx}";
            $size = null;
            $sizeFormatted = null;
            $id = "photo-{$idx}-" . time();
            $timestamp = date('c');

            if (is_string($p)) {
                $dataUrl = sanitizeBase64Photo($p);
            } elseif (is_array($p)) {
                $rawUrl = $p['dataUrl'] ?? $p['url'] ?? $p['photo'] ?? null;
                $dataUrl = sanitizeBase64Photo($rawUrl);
                $name = $p['name'] ?? $name;
                $size = $p['size'] ?? null;
                $sizeFormatted = $p['sizeFormatted'] ?? null;
                $id = $p['id'] ?? $id;
                $timestamp = $p['timestamp'] ?? $timestamp;
            }

            if (!empty($dataUrl)) {
                $photos[] = [
                    'id' => (string)$id,
                    'name' => (string)$name,
                    'size' => $size,
                    'sizeFormatted' => $sizeFormatted,
                    'dataUrl' => $dataUrl,
                    'timestamp' => $timestamp
                ];
                $idx++;
            }
        }
    }

    // Fallback if workPhotos wasn't sent, but photoBeforeUrl/photoAfterUrl was
    if (empty($photos)) {
        $before = sanitizeBase64Photo($input['photoBeforeUrl'] ?? $input['photo_before_url'] ?? $input['photoBefore'] ?? null);
        $after = sanitizeBase64Photo($input['photoAfterUrl'] ?? $input['photo_after_url'] ?? $input['photoAfter'] ?? null);
        if ($before) {
            $photos[] = [
                'id' => 'photo-before-' . time(),
                'name' => 'Photo Before Rectification',
                'size' => null,
                'sizeFormatted' => null,
                'dataUrl' => $before,
                'timestamp' => date('c')
            ];
        }
        if ($after) {
            $photos[] = [
                'id' => 'photo-after-' . time(),
                'name' => 'Photo After Rectification',
                'size' => null,
                'sizeFormatted' => null,
                'dataUrl' => $after,
                'timestamp' => date('c')
            ];
        }
    }

    $photoBefore = $photos[0]['dataUrl'] ?? null;
    $photoAfter = $photos[1]['dataUrl'] ?? null;
    $json = !empty($photos) ? json_encode($photos) : null;

    return [
        'json' => $json,
        'photoBefore' => $photoBefore,
        'photoAfter' => $photoAfter,
        'array' => $photos
    ];
}

// Helper to format ticket for React frontend (camelCase + snake_case compatibility)
function formatTicketForFrontend($row) {
    $rawSla = $row['sla_status'] ?? 'IN SLA';
    if ($rawSla === 'MET') {
        $slaStatus = 'IN SLA';
    } elseif ($rawSla === 'BREACHED') {
        $slaStatus = 'OVER SLA';
    } else {
        $slaStatus = $rawSla;
    }

    $priority = strtoupper($row['priority'] ?? 'HIGH');
    $isUrgent = ($priority === 'CRITICAL' || $priority === 'HIGH');
    
    $createdTime = !empty($row['created_at']) ? strtotime($row['created_at']) : time();

    // Reconstruct workPhotos from work_photos_json or photo_before_url/photo_after_url
    $workPhotos = [];
    if (!empty($row['work_photos_json'])) {
        $decodedWp = json_decode($row['work_photos_json'], true);
        if (is_array($decodedWp)) {
            $workPhotos = $decodedWp;
        }
    }
    if (empty($workPhotos)) {
        if (!empty($row['photo_before_url'])) {
            $workPhotos[] = [
                'id' => 'photo-before-' . ($row['id'] ?? '1'),
                'name' => 'Photo Before Rectification',
                'size' => null,
                'sizeFormatted' => '',
                'dataUrl' => $row['photo_before_url'],
                'timestamp' => $row['created_at'] ?? date('c')
            ];
        }
        if (!empty($row['photo_after_url'])) {
            $workPhotos[] = [
                'id' => 'photo-after-' . ($row['id'] ?? '2'),
                'name' => 'Photo After Rectification',
                'size' => null,
                'sizeFormatted' => '',
                'dataUrl' => $row['photo_after_url'],
                'timestamp' => $row['created_at'] ?? date('c')
            ];
        }
    }

    // Reconstruct otdrAttachments from otdr_attachments
    $otdrAttachments = [];
    if (!empty($row['otdr_attachments'])) {
        $decodedOtdr = json_decode($row['otdr_attachments'], true);
        if (is_array($decodedOtdr)) {
            $otdrAttachments = $decodedOtdr;
        } else {
            $split = array_filter(array_map('trim', explode(';', (string)$row['otdr_attachments'])));
            foreach ($split as $oIdx => $oName) {
                $otdrAttachments[] = [
                    'id' => 'otdr-legacy-' . $oIdx,
                    'name' => $oName,
                    'size' => null,
                    'sizeFormatted' => '',
                    'dataUrl' => null,
                    'uploadedAt' => $row['created_at'] ?? date('c')
                ];
            }
        }
    }

    // Reconstruct workflowHistory from workflow_history_json
    $workflowHistory = [];
    if (!empty($row['workflow_history_json'])) {
        $decodedWf = json_decode($row['workflow_history_json'], true);
        if (is_array($decodedWf)) {
            $workflowHistory = $decodedWf;
        }
    }
    if (empty($workflowHistory)) {
        $workflowHistory[] = [
            'time' => !empty($row['created_at']) ? date('H:i', strtotime($row['created_at'])) : date('H:i'),
            'user' => $row['created_by_name'] ?? 'Field Engineer',
            'status' => 'Ticket Created',
            'note' => 'Job ticket generated and assigned for field execution.'
        ];
        if (!empty($row['verified_by'])) {
            $workflowHistory[] = [
                'time' => $row['verified_at'] ?? date('H:i'),
                'user' => $row['verified_by'],
                'status' => $row['workflow_status'] ?? 'Verified by Team Leader',
                'note' => !empty($row['rejection_reason']) ? 'Revision requested: ' . $row['rejection_reason'] : 'Technical execution verified by IC.'
            ];
        }
        if (!empty($row['is_locked'])) {
            $workflowHistory[] = [
                'time' => $row['locked_at'] ?? date('H:i'),
                'user' => $row['locked_by'] ?? 'FE Admin',
                'status' => 'Integrity Locked',
                'note' => 'FE Operations Admin data integrity lock validated.'
            ];
        }
        if (!empty($row['dept_head_comment'])) {
            $workflowHistory[] = [
                'time' => !empty($row['dept_head_commented_at']) ? date('H:i', strtotime($row['dept_head_commented_at'])) : date('H:i'),
                'user' => $row['dept_head_commented_by'] ?? 'Mas Rizki Firdaus',
                'status' => 'Dept. Head Note Saved',
                'note' => 'Department Head Comment: ' . $row['dept_head_comment']
            ];
        }
    }

    return [
        'id' => $row['id'],
        'ticketNo' => $row['ticket_no'] ?? $row['id'],
        'title' => $row['title'] ?? '',
        'type' => $row['type'] ?? 'TROUBLESHOOT',
        'category' => $row['category'] ?? 'Backbone Cable Cut',
        'location' => $row['location'] ?? '',
        'siteLocation' => $row['location'] ?? '',
        'siteLocationName' => $row['location'] ?? '',
        'site' => $row['location'] ?? '',
        'latitude' => $row['latitude'] !== null ? (float)$row['latitude'] : -7.2575,
        'longitude' => $row['longitude'] !== null ? (float)$row['longitude'] : 112.7521,
        'priority' => $priority,
        'status' => $row['status'] ?? 'IN PROGRESS',
        'workflowStatus' => $row['workflow_status'] ?? 'Pending IC Verification',
        'internalStatus' => in_array($row['workflow_status'] ?? '', ['Verified by Team Leader', 'Pending Admin Approval', 'Approved by Admin Hub', 'LOCKED_ADMIN']) ? 'VERIFIED' : 'PENDING_IC',
        'isLocked' => (bool)($row['is_locked'] ?? false),
        'locked' => (bool)($row['is_locked'] ?? false),
        'urgent' => $isUrgent,
        'isUrgent' => $isUrgent,
        'submittedToIC' => (bool)($row['submitted_to_ic'] ?? true),
        'createdById' => $row['created_by_id'] ?? 'usr-001',
        'createdBy' => $row['created_by_name'] ?? 'Super Admin',
        'createdByName' => $row['created_by_name'] ?? 'Super Admin',
        'engineerName' => $row['created_by_name'] ?? 'Super Admin',
        'pic' => $row['created_by_name'] ?? 'Super Admin',
        'verifiedBy' => $row['verified_by'] ?? null,
        'verifiedRole' => $row['verified_role'] ?? null,
        'verifiedAt' => $row['verified_at'] ?? null,
        'rejectionReason' => $row['rejection_reason'] ?? null,
        'revisionReason' => $row['rejection_reason'] ?? null,
        'revisionRequestedBy' => !empty($row['rejection_reason']) ? ($row['verified_by'] ?? null) : null,
        'revisionRequestedAt' => !empty($row['rejection_reason']) ? ($row['verified_at'] ?? null) : null,
        'lockedBy' => $row['locked_by'] ?? null,
        'lockedAt' => $row['locked_at'] ?? null,
        'slaMinutes' => (int)($row['sla_minutes'] ?? 240),
        'actualMinutes' => (int)($row['actual_minutes'] ?? 160),
        'slaStatus' => $slaStatus,
        'maintenanceStatus' => $row['maintenance_status'] ?? 'ON PROGRESS',
        'adminStatus' => $row['admin_status'] ?? 'DONE',
        'rootCause' => $row['root_cause'] ?? 'CABLE',
        'rootCauseDetails' => $row['root_cause'] ?? '',
        'resolutionNotes' => $row['resolution_notes'] ?? '',
        'description' => !empty($row['resolution_notes']) ? $row['resolution_notes'] : ($row['title'] ?? ''),
        'initialAttenuationDbm' => isset($row['initial_attenuation_dbm']) ? (float)$row['initial_attenuation_dbm'] : -34.5,
        'finalAttenuationDbm' => isset($row['final_attenuation_dbm']) ? (float)$row['final_attenuation_dbm'] : -18.2,
        'redamanAwal' => isset($row['initial_attenuation_dbm']) && $row['initial_attenuation_dbm'] !== null ? $row['initial_attenuation_dbm'] . ' dBm' : '-34.50 dBm',
        'redamanAkhir' => isset($row['final_attenuation_dbm']) && $row['final_attenuation_dbm'] !== null ? $row['final_attenuation_dbm'] . ' dBm' : '-18.20 dBm',
        'fiberBreakPoint' => $row['fiber_break_point'] ?? 'Pole #42 - Splicing Tray',
        'titikPutus' => $row['fiber_break_point'] ?? 'Pole #42 - Splicing Tray',
        'linkStatus' => $row['link_status'] ?? 'RESTORED_NORMAL',
        'statusLink' => $row['link_status'] ?? 'RESTORED_NORMAL',
        'photoBeforeUrl' => $row['photo_before_url'] ?? null,
        'photoAfterUrl' => $row['photo_after_url'] ?? null,
        'photoBefore' => $row['photo_before_url'] ?? null,
        'photoAfter' => $row['photo_after_url'] ?? null,
        'workPhotos' => $workPhotos,
        'otdrAttachments' => $otdrAttachments,
        'otdrPdfAttachments' => $otdrAttachments,
        'workflowHistory' => $workflowHistory,
        'infraCategory' => $row['infra_category'] ?? null,
        'infra' => $row['infra_category'] ?? null,
        'infraActivity' => $row['infra_activity'] ?? null,
        'detailAktivitas' => $row['infra_activity'] ?? null,
        'impact' => $row['impact'] ?? null,
        'serviceImpact' => $row['service_impact'] ?? null,
        'crStatus' => $row['cr_status'] ?? null,
        'changeRequest' => $row['cr_status'] ?? null,
        'mitra' => $row['mitra'] ?? 'INTERNAL',
        'kegiatan' => $row['kegiatan'] ?? null,
        'requestor' => $row['requestor'] ?? null,
        'taskType' => $row['task_type'] ?? null,
        'materialUsed' => $row['material_used'] ?? null,
        'secretNotes' => $row['secret_notes'] ?? null,
        'deptHeadComment' => $row['dept_head_comment'] ?? null,
        'deptHeadCommentedBy' => $row['dept_head_commented_by'] ?? null,
        'deptHeadCommentedAt' => $row['dept_head_commented_at'] ?? null,
        'adminTask' => $row['admin_task'] ?? null,
        'task' => $row['admin_task'] ?? null,
        'subTask' => $row['sub_task'] ?? null,
        'subTask1' => $row['sub_task1'] ?? null,
        'viaChannel' => $row['via_channel'] ?? null,
        'via' => $row['via_channel'] ?? null,
        'adminKategori' => $row['admin_kategori'] ?? null,
        'kategori' => $row['admin_kategori'] ?? null,
        'adminActivity' => $row['admin_activity'] ?? null,
        'activity' => $row['admin_activity'] ?? null,
        'tanggal' => isset($row['tanggal']) && is_numeric($row['tanggal']) ? (int)$row['tanggal'] : ($row['tanggal'] ?? null),
        'bulan' => $row['bulan'] ?? strtoupper(date('F', $createdTime)),
        'tahun' => $row['tahun'] ?? date('Y', $createdTime),
        'createdAt' => $row['created_at'] ?? date('Y-m-d H:i:s'),
        'ticket_no' => $row['ticket_no'] ?? $row['id'],
        'workflow_status' => $row['workflow_status'] ?? 'Pending IC Verification',
        'is_locked' => (bool)($row['is_locked'] ?? false)
    ];
}

// Helper to format user profile for React frontend
function formatUserForFrontend($row) {
    $role = $row['role'] ?? 'Teknisi';
    $name = $row['name'] ?? 'User';
    $words = explode(' ', trim($name));
    $initials = '';
    foreach ($words as $w) {
        if (!empty($w)) $initials .= strtoupper(substr($w, 0, 1));
    }
    $initials = substr($initials, 0, 2) ?: 'ST';

    $isSuperAdmin = (strcasecmp($role, 'Super Admin') === 0 || strcasecmp($role, 'Administration Hub') === 0 || strcasecmp($role, 'Admin') === 0 || strcasecmp($role, 'Administration') === 0);
    $cleanName = strtolower(trim($name));
    $username = trim(preg_replace('/[^a-z0-9]+/', '.', $cleanName), '.');

    return [
        'id' => (string)$row['id'],
        'employeeId' => $row['employee_id'] ?? ('EMP-' . substr(md5($row['id']), 0, 3)),
        'username' => $username,
        'name' => $name,
        'email' => $row['email'] ?? '',
        'role' => $role,
        'region' => $row['region'] ?? $role,
        'phone' => $row['phone'] ?? '',
        'initials' => $initials,
        'passwordPin' => (strpos($row['password_pin'] ?? '', '$2y$') === 0 || strpos($row['password_pin'] ?? '', '$2a$') === 0) ? '••••••••' : ($row['password_pin'] ?? '1234567890'),
        'canCreate' => (bool)($row['can_create_ticket'] ?? true),
        'canEdit' => (bool)($row['can_edit_ticket'] ?? true),
        'canDelete' => (bool)($row['can_delete_ticket'] ?? $isSuperAdmin),
        'isSuperAdmin' => $isSuperAdmin,
        'canImportPermit' => (bool)($row['can_import_permit'] ?? $isSuperAdmin),
        'canExportPdf' => (bool)($row['can_export_pdf'] ?? true)
    ];
}

// Helper to format chat message for React frontend
function formatChatForFrontend($row) {
    $createdTime = !empty($row['created_at']) ? strtotime($row['created_at']) * 1000 : round(microtime(true) * 1000);
    $type = strtolower($row['message_type'] ?? 'text');

    return [
        'id' => (string)$row['id'],
        'senderId' => $row['sender_id'] ?? '',
        'senderName' => $row['sender_name'] ?? 'FOSIS Staff',
        'senderRole' => $row['sender_role'] ?? 'Field Engineer',
        'senderEmail' => $row['sender_email'] ?? '',
        'messageType' => strtoupper($row['message_type'] ?? 'TEXT'),
        'type' => $type,
        'messageText' => $row['message_text'] ?? '',
        'text' => $row['message_text'] ?? '',
        'latitude' => $row['latitude'] !== null ? (float)$row['latitude'] : null,
        'locationLatitude' => $row['latitude'] !== null ? (float)$row['latitude'] : null,
        'longitude' => $row['longitude'] !== null ? (float)$row['longitude'] : null,
        'locationLongitude' => $row['longitude'] !== null ? (float)$row['longitude'] : null,
        'locationAddress' => $row['location_address'] ?? '',
        'ticketId' => $row['attached_ticket_id'] ?? null,
        'attachedTicketId' => $row['attached_ticket_id'] ?? null,
        'attachedFormTitle' => $row['attached_form_title'] ?? '',
        'attachedFormType' => $row['attached_form_type'] ?? '',
        'attachedFormStatus' => $row['attached_form_status'] ?? '',
        'attachmentName' => $row['attachment_name'] ?? '',
        'attachmentSize' => isset($row['attachment_size']) && is_numeric($row['attachment_size']) ? (int)$row['attachment_size'] : null,
        'timestamp' => $createdTime,
        'createdAt' => $row['created_at'] ?? date('Y-m-d H:i:s')
    ];
}

// Helper to find or fallback valid user ID in MySQL users table
function getValidUserId($pdo, $candidateId, $candidateName, $candidateEmail) {
    if (!$pdo) return 'usr-001';

    if (!empty($candidateId)) {
        $stmt = $pdo->prepare("SELECT id, name FROM users WHERE id = ? OR employee_id = ? LIMIT 1");
        $stmt->execute([$candidateId, $candidateId]);
        $u = $stmt->fetch();
        if ($u) return $u;
    }

    if (!empty($candidateEmail)) {
        $stmt = $pdo->prepare("SELECT id, name FROM users WHERE email = ? LIMIT 1");
        $stmt->execute([$candidateEmail]);
        $u = $stmt->fetch();
        if ($u) return $u;
    }

    if (!empty($candidateName)) {
        $stmt = $pdo->prepare("SELECT id, name FROM users WHERE name LIKE ? OR email LIKE ? LIMIT 1");
        $stmt->execute(['%' . $candidateName . '%', '%' . $candidateName . '%']);
        $u = $stmt->fetch();
        if ($u) return $u;
    }

    $first = $pdo->query("SELECT id, name FROM users ORDER BY id ASC LIMIT 1")->fetch();
    if ($first) {
        return ['id' => $first['id'], 'name' => !empty($candidateName) ? $candidateName : $first['name']];
    }
    return ['id' => 'usr-sys', 'name' => !empty($candidateName) ? $candidateName : 'Operational User'];
}

// Helper to format permit for React frontend
function formatPermitForFrontend($row) {
    $dates = explode(' - ', $row['period'] ?? '');
    $startDate = !empty($dates[0]) ? trim($dates[0]) : date('Y-m-d');
    $endDate = !empty($dates[1]) ? trim($dates[1]) : date('Y-m-d', strtotime('+1 day'));

    return [
        'id' => $row['id'],
        'permitNo' => $row['permit_no'] ?? $row['id'],
        'pfNo' => $row['pf_no'] ?? $row['permit_no'] ?? $row['id'],
        'applicantName' => $row['applicant'] ?? 'FOSIS Field Team',
        'applicant' => $row['applicant'] ?? 'FOSIS Field Team',
        'customerName' => $row['applicant'] ?? 'FOSIS Field Team',
        'company' => $row['company'] ?? 'Internal FOSIS',
        'companyName' => $row['company'] ?? 'Internal FOSIS',
        'customerCode' => $row['customer_code'] ?? '-',
        'customerType' => $row['customer_type'] ?? 'Enterprise',
        'site' => $row['site'] ?? 'POP Surabaya Gubeng',
        'siteLocation' => $row['site'] ?? 'POP Surabaya Gubeng',
        'address' => $row['site'] ?? 'POP Surabaya Gubeng',
        'workType' => $row['work_type'] ?? 'Optical Fiber & Splicing',
        'typeOfService' => $row['type_of_service'] ?? $row['work_type'] ?? 'Optical Fiber & Splicing',
        'typeOfOrder' => $row['type_of_order'] ?? 'New',
        'bandwidth' => $row['bandwidth'] ?? '-',
        'circuitId' => $row['circuit_id'] ?? '-',
        'interfaceType' => $row['interface_type'] ?? '-',
        'equipment' => $row['equipment'] ?? 'Safety Helmet, High-Vis Reflective Vest, Safety Shoes',
        'safety' => $row['equipment'] ?? 'Safety Helmet, High-Vis Reflective Vest, Safety Shoes',
        'terminationLocation1' => $row['termination_1'] ?? $row['site'] ?? 'POP Surabaya Gubeng',
        'terminationLocation2' => $row['termination_2'] ?? '-',
        'startDate' => $startDate,
        'endDate' => $endDate,
        'rfsDate' => $endDate,
        'period' => $row['period'] ?? ($startDate . ' - ' . $endDate),
        'hours' => '08:00 - 17:00 UTC+7',
        'workHours' => '08:00 - 17:00 UTC+7',
        'status' => strtoupper($row['status'] ?? 'APPROVED'),
        'rejectionReason' => $row['rejection_reason'] ?? null,
        'approvedBy' => $row['approved_by'] ?? 'Sistem FOSIS (Auto-Active)',
        'approvedAt' => $row['approved_at'] ?? $row['created_at'] ?? date('Y-m-d H:i:s'),
        'createdBy' => $row['created_by'] ?? $row['applicant'] ?? 'FOSIS Field Team',
        'userId' => $row['user_id'] ?? null,
        'latitude' => $row['latitude'] !== null ? (float)$row['latitude'] : -7.2575,
        'longitude' => $row['longitude'] !== null ? (float)$row['longitude'] : 112.7521,
        'createdAt' => $row['created_at'] ?? date('Y-m-d H:i:s'),
        'permit_no' => $row['permit_no'] ?? $row['id'],
        'pf_no' => $row['pf_no'] ?? $row['id']
    ];
}

// Helper to format fleet vehicle log for React frontend
function formatVehicleForFrontend($row) {
    $odoOut = $row['odometer_out'] ?? '0 KM';
    if (is_numeric($odoOut)) {
        $odoOut = number_format((int)$odoOut) . ' KM';
    }
    $odoIn = $row['odometer_in'] ?? '-';
    if ($odoIn !== null && $odoIn !== '-' && is_numeric($odoIn)) {
        $odoIn = number_format((int)$odoIn) . ' KM';
    }

    return [
        'id' => (string)$row['id'],
        'platKendaraan' => $row['plat_kendaraan'] ?? '',
        'plat_kendaraan' => $row['plat_kendaraan'] ?? '',
        'typeKendaraan' => $row['type_kendaraan'] ?? '',
        'type_kendaraan' => $row['type_kendaraan'] ?? '',
        'pic' => $row['pic'] ?? '',
        'team' => $row['team'] ?? 'SO',
        'tanggal' => $row['tanggal'] ?? date('d/m/Y'),
        'timeOut' => $row['time_out'] ?? '08:00',
        'time_out' => $row['time_out'] ?? '08:00',
        'timeIn' => $row['time_in'] ?? '-',
        'time_in' => $row['time_in'] ?? '-',
        'tanggalKembali' => $row['tanggal_kembali'] ?? '-',
        'tanggal_kembali' => $row['tanggal_kembali'] ?? '-',
        'ticket' => $row['ticket'] ?? '-',
        'ketDestination' => $row['ket_destination'] ?? '',
        'ket_destination' => $row['ket_destination'] ?? '',
        'ketTujuan' => $row['ket_destination'] ?? '',
        'odometerOut' => $odoOut,
        'odometer_out' => $row['odometer_out'] ?? 0,
        'odometerIn' => $odoIn ?: '-',
        'odometer_in' => $row['odometer_in'] ?? null,
        'fuelLevel' => $row['fuel_level'] ?? 'Full (90%)',
        'fuel_level' => $row['fuel_level'] ?? 'Full (90%)',
        'fuelLevelIn' => $row['fuel_level_in'] ?? '-',
        'fuel_level_in' => $row['fuel_level_in'] ?? '-',
        'statusArmada' => $row['status_armada'] ?? 'DIPINJAM',
        'status_armada' => $row['status_armada'] ?? 'DIPINJAM',
        'catatanPinjam' => $row['catatan_pinjam'] ?? '',
        'catatan_pinjam' => $row['catatan_pinjam'] ?? '',
        'catatanKembali' => $row['catatan_kembali'] ?? '-',
        'catatan_kembali' => $row['catatan_kembali'] ?? '-',
        'accBy' => $row['acc_by'] ?? '-',
        'acc_by' => $row['acc_by'] ?? '-',
        'accRole' => $row['acc_role'] ?? '-',
        'acc_role' => $row['acc_role'] ?? '-',
        'accTime' => $row['acc_time'] ?? '-',
        'acc_time' => $row['acc_time'] ?? '-',
        'accNotes' => $row['acc_notes'] ?? '-',
        'acc_notes' => $row['acc_notes'] ?? '-',
        'rejectedBy' => $row['rejected_by'] ?? null,
        'rejected_by' => $row['rejected_by'] ?? null,
        'rejectionReason' => $row['rejection_reason'] ?? null,
        'rejection_reason' => $row['rejection_reason'] ?? null,
        'borrowerUserId' => $row['borrower_user_id'] ?? null,
        'borrowerUsername' => $row['borrower_username'] ?? '',
        'borrowerName' => $row['borrower_name'] ?? ($row['pic'] ?? ''),
        'latitude' => isset($row['latitude']) && $row['latitude'] !== null ? (float)$row['latitude'] : -6.2322,
        'longitude' => isset($row['longitude']) && $row['longitude'] !== null ? (float)$row['longitude'] : 106.8317,
        'isMotor' => !empty($row['is_motor']),
        'createdAt' => $row['created_at'] ?? date('Y-m-d H:i:s'),
        'created_at' => $row['created_at'] ?? date('Y-m-d H:i:s')
    ];
}

// -------------------------------------------------------------
// Route: GET /api/health
// -------------------------------------------------------------
if ($uri === '/api/health') {
    jsonOutput([
        'status' => 'ONLINE',
        'system' => 'FOSIS Backend Operational Engine',
        'database' => $pdo ? 'CONNECTED (MySQL)' : 'STANDBY (Waiting for MySQL to start)',
        'timestamp' => date('Y-m-d H:i:s')
    ]);
}

// -------------------------------------------------------------
// Route: POST /api/auth/login (Hardened with Anti Brute-Force, BCRYPT & HMAC Token)
// -------------------------------------------------------------
if ($uri === '/api/auth/login' && $method === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true) ?: [];
    $identifier = trim($input['email'] ?? $input['username'] ?? '');
    $pin = trim($input['passwordPin'] ?? $input['password'] ?? '');

    if (empty($identifier) || empty($pin)) {
        jsonOutput(['success' => false, 'message' => 'Username or PIN is incorrect.'], 400);
    }

    // Security Pillar 4: Anti Brute-Force Rate Limiting (Max 5 attempts / 15 minutes)
    if (!checkRateLimit($pdo, $identifier)) {
        jsonOutput([
            'success' => false,
            'message' => 'Terlalu banyak percobaan login yang gagal. IP atau akun ini diblokir sementara selama 15 menit demi keamanan siber.'
        ], 429);
    }

    if ($pdo) {
        $cleanId = strtolower($identifier);
        $cleanWithoutDots = str_replace('.', ' ', $cleanId);
        $dotName = str_replace(' ', '.', $cleanId);
        $emailPrefix = explode('@', $cleanId)[0];

        $stmt = $pdo->prepare("
            SELECT * FROM users 
            WHERE (
                LOWER(email) = ? 
                OR LOWER(email) LIKE ?
                OR LOWER(employee_id) = ? 
                OR LOWER(name) = ?
                OR LOWER(name) = ?
                OR LOWER(name) LIKE ?
                OR REPLACE(LOWER(name), ' ', '.') = ?
                OR id = ?
            ) AND is_active = 1 LIMIT 1
        ");
        $stmt->execute([
            $cleanId, 
            $emailPrefix . '@%', 
            $cleanId, 
            $cleanId, 
            $cleanWithoutDots, 
            '%' . $cleanWithoutDots . '%', 
            $dotName, 
            $cleanId
        ]);
        $user = $stmt->fetch();

        // Security Pillar 2: Verify BCRYPT or auto-upgrade plaintext PIN
        if ($user && verifyAndUpgradePassword($pdo, $user, $pin)) {
            recordLoginAttempt($pdo, $identifier, true);
            $token = generateSecureToken($user);
            jsonOutput([
                'success' => true,
                'user' => formatUserForFrontend($user),
                'token' => $token
            ]);
        }
    }

    // Record failed attempt for rate limiting
    recordLoginAttempt($pdo, $identifier, false);
    jsonOutput(['success' => false, 'message' => 'Username or PIN is incorrect.'], 401);
}

// -------------------------------------------------------------
// Route: POST /api/auth/change-password (Ubah Password / PIN)
// -------------------------------------------------------------
if (($uri === '/api/auth/change-password' || $uri === '/api/users/change-password') && $method === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true) ?: [];
    $authUser = getAuthenticatedUser();
    
    $oldPassword = trim((string)($input['oldPassword'] ?? $input['old_password'] ?? $input['passwordLama'] ?? ''));
    $newPassword = trim((string)($input['newPassword'] ?? $input['new_password'] ?? $input['passwordBaru'] ?? ''));
    $confirmPassword = trim((string)($input['confirmPassword'] ?? $input['confirm_password'] ?? $input['ulangiPassword'] ?? ''));
    $userId = $input['userId'] ?? $input['id'] ?? ($authUser['id'] ?? null);
    $email = $input['email'] ?? ($authUser['email'] ?? null);

    if (empty($oldPassword) || empty($newPassword)) {
        jsonOutput(['success' => false, 'message' => 'Password lama dan password baru wajib diisi.'], 400);
    }

    if ($newPassword !== $confirmPassword) {
        jsonOutput(['success' => false, 'message' => 'Konfirmasi password baru tidak sesuai dengan password baru.'], 400);
    }

    if (strlen($newPassword) < 6) {
        jsonOutput(['success' => false, 'message' => 'Password baru harus memiliki panjang minimal 6 karakter.'], 400);
    }

    if ($pdo) {
        // Find user in database
        $stmt = $pdo->prepare("SELECT * FROM users WHERE id = ? OR email = ? OR LOWER(name) = ? LIMIT 1");
        $stmt->execute([
            $userId ?: 'none',
            $email ?: 'none',
            strtolower((string)($authUser['name'] ?? $input['username'] ?? 'none'))
        ]);
        $userRow = $stmt->fetch();

        if (!$userRow) {
            jsonOutput(['success' => false, 'message' => 'Pengguna tidak ditemukan dalam sistem.'], 404);
        }

        if (!verifyAndUpgradePassword($pdo, $userRow, $oldPassword)) {
            jsonOutput(['success' => false, 'message' => 'Password lama yang Anda masukkan salah.'], 400);
        }

        // Hash new password using BCRYPT
        $newHash = password_hash($newPassword, PASSWORD_BCRYPT);
        $updateStmt = $pdo->prepare("UPDATE users SET password_pin = ?, updated_at = NOW() WHERE id = ?");
        $updateStmt->execute([$newHash, $userRow['id']]);

        jsonOutput([
            'success' => true,
            'message' => 'Password berhasil diperbarui! Silakan gunakan password baru pada sesi berikutnya.'
        ]);
    } else {
        // Fallback demo mode if DB is disconnected
        if ($oldPassword === '1234567890' || !empty($oldPassword)) {
            jsonOutput(['success' => true, 'message' => 'Password berhasil diperbarui (Simulasi Database Lokal)!']);
        }
        jsonOutput(['success' => false, 'message' => 'Password lama salah.'], 400);
    }
}

// -------------------------------------------------------------
// Route: GET /api/tickets (Fetch tickets from MySQL)
// -------------------------------------------------------------
if ($uri === '/api/tickets' && $method === 'GET') {
    if (!$pdo) {
        jsonOutput(['success' => false, 'message' => 'Database not connected. Please start MySQL in XAMPP.'], 503);
    }

    $sql = "SELECT t.*, 
                   j.initial_attenuation_dbm, j.final_attenuation_dbm, j.fiber_break_point, 
                   j.link_status, j.root_cause, j.resolution_notes, j.photo_before_url, j.photo_after_url,
                   j.work_photos_json
            FROM tickets t
            LEFT JOIN ticket_job_reports j ON t.id = j.ticket_id
            ORDER BY t.created_at DESC";

    $stmt = $pdo->query($sql);
    $rows = $stmt->fetchAll();

    $formatted = array_map('formatTicketForFrontend', $rows);
    jsonOutput(['success' => true, 'count' => count($formatted), 'data' => $formatted]);
}

// -------------------------------------------------------------
// Route: POST /api/tickets (Insert ticket into MySQL)
// -------------------------------------------------------------
if ($uri === '/api/tickets' && $method === 'POST') {
    if (!$pdo) {
        jsonOutput(['success' => false, 'message' => 'Database not connected. Please start MySQL in XAMPP.'], 503);
    }

    $input = json_decode(file_get_contents('php://input'), true) ?: [];
    if (empty($input['title'])) {
        jsonOutput(['success' => false, 'message' => 'Title is required for ticket creation.'], 400);
    }

    $type = strtoupper($input['type'] ?? 'TROUBLESHOOT');
    $isOperational = ($type === 'TROUBLESHOOT' || $type === 'MAINTENANCE');

    // Unique ID and Ticket Number
    $uniqueId = !empty($input['id']) ? mb_substr((string)$input['id'], 0, 50) : ('TCK-' . date('ymd') . '-' . rand(100, 999));
    
    // Auto-generate Ticket No if not provided, and prevent duplicate ticket_no 500 crashes
    $ticketNo = trim((string)($input['ticketNo'] ?? $input['ticket_no'] ?? ''));
    if (empty($ticketNo)) {
        $prefix = $type === 'MAINTENANCE' ? 'MNT-' : ($type === 'ADMINISTRASI' ? 'ADM-' : '[E/');
        if ($type === 'TROUBLESHOOT') {
            $ticketNo = $prefix . date('ymd') . '/' . rand(1000, 9999) . ']';
        } else {
            $ticketNo = $prefix . date('ymd') . '-' . rand(100, 999);
        }
    }
    $ticketNo = mb_substr($ticketNo, 0, 50);

    $dupCheck = $pdo->prepare("SELECT id FROM tickets WHERE ticket_no = ? LIMIT 1");
    $dupCheck->execute([$ticketNo]);
    if ($dupCheck->fetch()) {
        $suffix = '-' . rand(100, 999);
        $ticketNo = mb_substr($ticketNo, 0, 50 - strlen($suffix)) . $suffix;
    }

    // Resolve valid creator user
    $candidateId = $input['createdById'] ?? $input['created_by_id'] ?? null;
    $candidateName = $input['createdByName'] ?? $input['createdBy'] ?? $input['engineerName'] ?? null;
    $candidateEmail = $input['email'] ?? null;
    $creator = getValidUserId($pdo, $candidateId, $candidateName, $candidateEmail);

    $title = mb_substr(trim((string)$input['title']), 0, 250);
    $category = trim((string)($input['category'] ?? '')) ?: ($type === 'MAINTENANCE' ? 'Preventive Maintenance' : 'Backbone Cable Cut');
    $category = mb_substr($category, 0, 100);
    $location = trim((string)($input['siteLocationName'] ?? $input['location'] ?? $input['site'] ?? '')) ?: 'POP Jakarta';
    $location = mb_substr($location, 0, 250);
    $latitude = isset($input['latitude']) && $input['latitude'] !== '' && is_numeric($input['latitude']) ? (float)$input['latitude'] : -7.2575;
    $longitude = isset($input['longitude']) && $input['longitude'] !== '' && is_numeric($input['longitude']) ? (float)$input['longitude'] : 112.7521;
    
    $priority = strtoupper((string)($input['priority'] ?? ((!empty($input['isUrgent']) || !empty($input['urgent'])) ? 'CRITICAL' : 'HIGH')));
    if (!in_array($priority, ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'])) {
        $priority = 'HIGH';
    }

    $status = mb_substr(strtoupper(trim((string)($input['status'] ?? '')) ?: 'IN PROGRESS'), 0, 50);

    $workflowStatus = mb_substr(trim((string)($input['workflowStatus'] ?? $input['workflow_status'] ?? '')) ?: ($isOperational ? 'Pending IC Verification' : 'Approved by Admin Hub'), 0, 80);
    
    // Dynamic SLA, Maintenance, and Admin Status (do not force to MET / IN_SLA)
    $rawSlaInput = trim((string)($input['slaStatus'] ?? $input['sla_status'] ?? '')) ?: 'IN SLA';
    $slaStatus = mb_substr(($rawSlaInput === 'MET') ? 'IN SLA' : (($rawSlaInput === 'BREACHED') ? 'OVER SLA' : $rawSlaInput), 0, 50);
    $maintenanceStatus = mb_substr(trim((string)($input['maintenanceStatus'] ?? ($type === 'MAINTENANCE' ? ($input['status'] ?? 'ON PROGRESS') : 'ON PROGRESS'))) ?: 'ON PROGRESS', 0, 50);
    $adminStatus = mb_substr(trim((string)($input['adminStatus'] ?? ($type === 'ADMINISTRASI' ? ($input['status'] ?? 'DONE') : 'DONE'))) ?: 'DONE', 0, 50);

    $isLocked = !empty($input['locked']) || !empty($input['isLocked']) ? 1 : 0;
    $submittedToIC = $isOperational ? 1 : (!empty($input['submittedToIC']) ? 1 : 0);

    // Technical specifications & extra fields
    $infraCategory = $input['infraCategory'] ?? $input['infra'] ?? null;
    $infraActivity = $input['infraActivity'] ?? $input['detailAktivitas'] ?? null;
    $impact = $input['impact'] ?? null;
    $serviceImpact = $input['serviceImpact'] ?? null;
    $crStatus = $input['crStatus'] ?? $input['changeRequest'] ?? null;
    $mitra = $input['mitra'] ?? 'INTERNAL';
    $kegiatan = $input['kegiatan'] ?? null;
    $requestor = $input['requestor'] ?? null;
    $taskType = $input['taskType'] ?? null;
    $materialUsed = $input['materialUsed'] ?? null;
    $secretNotes = $input['secretNotes'] ?? $input['notes'] ?? null;

    // Administrasi operational details
    $adminTask = $input['adminTask'] ?? $input['task'] ?? null;
    $subTask = $input['subTask'] ?? null;
    $subTask1 = $input['subTask1'] ?? null;
    $viaChannel = $input['viaChannel'] ?? $input['via'] ?? null;
    $adminKategori = $input['adminKategori'] ?? $input['kategori'] ?? null;
    $adminActivity = $input['adminActivity'] ?? $input['activity'] ?? null;
    $bulan = $input['bulan'] ?? strtoupper(date('F'));
    $tahun = $input['tahun'] ?? date('Y');
    $tanggal = isset($input['tanggal']) ? (string)$input['tanggal'] : date('j');

    // Extract sanitized work photos (max 5 photos, LONGTEXT json + photo_before_url & photo_after_url)
    $photoData = extractSanitizedWorkPhotos($input);
    $photoBefore = $photoData['photoBefore'];
    $photoAfter = $photoData['photoAfter'];
    $workPhotosJson = $photoData['json'];

    // OTDR attachments serialization
    $otdrRaw = $input['otdrAttachments'] ?? $input['otdrPdfAttachments'] ?? null;
    $otdrJson = null;
    if (!empty($otdrRaw)) {
        $otdrJson = is_string($otdrRaw) ? $otdrRaw : json_encode($otdrRaw);
    }

    // Workflow history serialization
    $wfRaw = $input['workflowHistory'] ?? null;
    $wfJson = null;
    if (!empty($wfRaw)) {
        $wfJson = is_string($wfRaw) ? $wfRaw : json_encode($wfRaw);
    } else {
        $wfJson = json_encode([
            [
                'time' => date('H:i'),
                'user' => $creator['name'],
                'status' => 'Ticket Created',
                'note' => 'Job ticket generated and assigned for field execution.'
            ]
        ]);
    }

    $deptHeadComment = $input['deptHeadComment'] ?? null;
    $deptHeadCommentedBy = $input['deptHeadCommentedBy'] ?? null;
    $deptHeadCommentedAt = !empty($deptHeadComment) && !empty($input['deptHeadCommentedAt'])
        ? date('Y-m-d H:i:s', strtotime((string)$input['deptHeadCommentedAt']) ?: time())
        : (!empty($deptHeadComment) ? date('Y-m-d H:i:s') : null);

    $pdo->beginTransaction();
    try {
        // 1. Insert into tickets table
        $stmt = $pdo->prepare("
            INSERT INTO tickets (
                id, ticket_no, title, type, category, location, latitude, longitude,
                priority, status, workflow_status, is_locked, submitted_to_ic,
                created_by_id, created_by_name, sla_minutes, actual_minutes, sla_status,
                maintenance_status, admin_status, infra_category, infra_activity, impact, service_impact,
                cr_status, mitra, kegiatan, requestor, task_type, material_used,
                otdr_attachments, secret_notes, workflow_history_json,
                dept_head_comment, dept_head_commented_by, dept_head_commented_at,
                admin_task, sub_task, sub_task1, via_channel, admin_kategori,
                admin_activity, bulan, tahun, tanggal,
                created_at, updated_at
            ) VALUES (
                :id, :ticket_no, :title, :type, :category, :location, :latitude, :longitude,
                :priority, :status, :workflow_status, :is_locked, :submitted_to_ic,
                :created_by_id, :created_by_name, 240, 160, :sla_status,
                :maintenance_status, :admin_status, :infra_category, :infra_activity, :impact, :service_impact,
                :cr_status, :mitra, :kegiatan, :requestor, :task_type, :material_used,
                :otdr_attachments, :secret_notes, :workflow_history_json,
                :dept_head_comment, :dept_head_commented_by, :dept_head_commented_at,
                :admin_task, :sub_task, :sub_task1, :via_channel, :admin_kategori,
                :admin_activity, :bulan, :tahun, :tanggal,
                NOW(), NOW()
            )
        ");

        $stmt->execute([
            ':id' => $uniqueId,
            ':ticket_no' => $ticketNo,
            ':title' => $title,
            ':type' => $type,
            ':category' => $category,
            ':location' => $location,
            ':latitude' => $latitude,
            ':longitude' => $longitude,
            ':priority' => $priority,
            ':status' => $status,
            ':workflow_status' => $workflowStatus,
            ':is_locked' => $isLocked,
            ':submitted_to_ic' => $submittedToIC,
            ':created_by_id' => $creator['id'],
            ':created_by_name' => $creator['name'],
            ':sla_status' => $slaStatus,
            ':maintenance_status' => $maintenanceStatus,
            ':admin_status' => $adminStatus,
            ':infra_category' => $infraCategory,
            ':infra_activity' => $infraActivity,
            ':impact' => $impact,
            ':service_impact' => $serviceImpact,
            ':cr_status' => $crStatus,
            ':mitra' => $mitra,
            ':kegiatan' => $kegiatan,
            ':requestor' => $requestor,
            ':task_type' => $taskType,
            ':material_used' => $materialUsed,
            ':otdr_attachments' => $otdrJson,
            ':secret_notes' => $secretNotes,
            ':workflow_history_json' => $wfJson,
            ':dept_head_comment' => $deptHeadComment,
            ':dept_head_commented_by' => $deptHeadCommentedBy,
            ':dept_head_commented_at' => $deptHeadCommentedAt,
            ':admin_task' => $adminTask,
            ':sub_task' => $subTask,
            ':sub_task1' => $subTask1,
            ':via_channel' => $viaChannel,
            ':admin_kategori' => $adminKategori,
            ':admin_activity' => $adminActivity,
            ':bulan' => $bulan,
            ':tahun' => $tahun,
            ':tanggal' => $tanggal
        ]);

        // 2. If Troubleshoot or Maintenance, insert technical report into ticket_job_reports
        if ($isOperational) {
            $initAtt = (isset($input['redamanAwal']) && $input['redamanAwal'] !== '' && is_numeric($input['redamanAwal'])) ? (float)$input['redamanAwal'] : -34.50;
            $finalAtt = (isset($input['redamanAkhir']) && $input['redamanAkhir'] !== '' && is_numeric($input['redamanAkhir'])) ? (float)$input['redamanAkhir'] : -18.20;
            $breakPoint = !empty($input['titikPutus']) ? mb_substr((string)$input['titikPutus'], 0, 145) : (!empty($input['fiberBreakPoint']) ? mb_substr((string)$input['fiberBreakPoint'], 0, 145) : 'Pole #42 - Splicing Tray');
            $linkStatus = !empty($input['statusLink']) ? mb_substr((string)$input['statusLink'], 0, 75) : 'RESTORED_NORMAL';
            $rootCause = !empty($input['rootCause']) ? (string)$input['rootCause'] : 'CABLE';
            $resNotes = !empty($input['resolutionNotes']) ? (string)$input['resolutionNotes'] : (!empty($input['secretNotes']) ? (string)$input['secretNotes'] : (!empty($input['notes']) ? (string)$input['notes'] : 'Repaired and spliced successfully.'));

            $jrrStmt = $pdo->prepare("
                INSERT INTO ticket_job_reports (
                    ticket_id, initial_attenuation_dbm, final_attenuation_dbm,
                    fiber_break_point, link_status, root_cause, resolution_notes,
                    photo_before_url, photo_after_url, work_photos_json,
                    created_at, updated_at
                ) VALUES (
                    :ticket_id, :initial_attenuation_dbm, :final_attenuation_dbm,
                    :fiber_break_point, :link_status, :root_cause, :resolution_notes,
                    :photo_before_url, :photo_after_url, :work_photos_json,
                    NOW(), NOW()
                ) ON DUPLICATE KEY UPDATE
                    initial_attenuation_dbm = VALUES(initial_attenuation_dbm),
                    final_attenuation_dbm = VALUES(final_attenuation_dbm),
                    fiber_break_point = VALUES(fiber_break_point),
                    link_status = VALUES(link_status),
                    root_cause = VALUES(root_cause),
                    resolution_notes = VALUES(resolution_notes),
                    photo_before_url = VALUES(photo_before_url),
                    photo_after_url = VALUES(photo_after_url),
                    work_photos_json = VALUES(work_photos_json),
                    updated_at = NOW()
            ");
            $jrrStmt->execute([
                ':ticket_id' => $uniqueId,
                ':initial_attenuation_dbm' => $initAtt,
                ':final_attenuation_dbm' => $finalAtt,
                ':fiber_break_point' => $breakPoint,
                ':link_status' => $linkStatus,
                ':root_cause' => $rootCause,
                ':resolution_notes' => $resNotes,
                ':photo_before_url' => $photoBefore,
                ':photo_after_url' => $photoAfter,
                ':work_photos_json' => $workPhotosJson
            ]);
        }

        // 3. Insert audit log (SRS 4.1)
        $auditStmt = $pdo->prepare("
            INSERT INTO audit_logs (user_id, user_name, action, entity_type, entity_id, details, ip_address, created_at)
            VALUES (?, ?, 'CREATE_TICKET', 'TICKET', ?, ?, ?, NOW())
        ");
        $auditStmt->execute([
            $creator['id'],
            $creator['name'],
            $ticketNo,
            "Created {$type} ticket: {$title}",
            $_SERVER['REMOTE_ADDR'] ?? '127.0.0.1'
        ]);

        $pdo->commit();

        // Fetch inserted ticket and return formatted (Fixed: single fetch)
        $getStmt = $pdo->prepare("
            SELECT t.*, j.initial_attenuation_dbm, j.final_attenuation_dbm, j.fiber_break_point, 
                   j.link_status, j.root_cause, j.resolution_notes, j.photo_before_url, j.photo_after_url,
                   j.work_photos_json
            FROM tickets t
            LEFT JOIN ticket_job_reports j ON t.id = j.ticket_id
            WHERE t.id = ?
        ");
        $getStmt->execute([$uniqueId]);
        $createdRow = $getStmt->fetch();

        jsonOutput([
            'success' => true,
            'message' => "Ticket {$ticketNo} successfully saved to MySQL database!",
            'data' => formatTicketForFrontend($createdRow)
        ], 201);

    } catch (Exception $e) {
        $pdo->rollBack();
        jsonOutput(['success' => false, 'message' => 'Database error: ' . $e->getMessage()], 500);
    }
}

// -------------------------------------------------------------
// Route: POST /api/tickets/{id}/verify-ic (IC Approval / Reject)
// -------------------------------------------------------------
if (preg_match('#^/api/tickets/(.+)/verify-ic$#', $uri, $matches) && $method === 'POST') {
    if (!$pdo) jsonOutput(['success' => false, 'message' => 'Database not connected'], 503);
    
    $input = json_decode(file_get_contents('php://input'), true) ?: [];
    $rawId = urldecode($matches[1]);
    $ticketId = !empty($input['ticketId']) ? $input['ticketId'] : (!empty($input['id']) ? $input['id'] : $rawId);
    $cleanNo = trim($ticketId, "[] \t\n\r\0\x0B");

    $status = $input['workflowStatus'] ?? 'Pending Admin Approval';
    $verifiedBy = $input['verifiedBy'] ?? 'IC Leader';
    $verifiedRole = $input['verifiedRole'] ?? 'Team IC';
    $rejectionReason = $input['rejectionReason'] ?? $input['revisionReason'] ?? null;
    $timestamp = date('d M Y H:i');

    // Locate target ticket (exact match first so [E/261101/0011] doesn't collide with [E/261101/0011]-625)
    $findStmt = $pdo->prepare("SELECT id, workflow_history_json FROM tickets WHERE id = ? OR ticket_no = ? LIMIT 1");
    $findStmt->execute([$ticketId, $ticketId]);
    $targetRow = $findStmt->fetch();
    if (!$targetRow && !empty($cleanNo)) {
        $findStmt = $pdo->prepare("SELECT id, workflow_history_json FROM tickets WHERE ticket_no LIKE ? OR id LIKE ? LIMIT 1");
        $findStmt->execute(["%$cleanNo%", "%$cleanNo%"]);
        $targetRow = $findStmt->fetch();
    }

    if ($targetRow) {
        $history = [];
        if (!empty($targetRow['workflow_history_json'])) {
            $decoded = json_decode($targetRow['workflow_history_json'], true);
            if (is_array($decoded)) $history = $decoded;
        }
        $isReject = stripos($status, 'reject') !== false || !empty($rejectionReason);
        $history[] = [
            'time' => date('h:i A'),
            'user' => $verifiedBy,
            'status' => $status,
            'note' => $isReject
                ? "Verification rejected by {$verifiedBy}: " . ($rejectionReason ?: 'Revision required.')
                : "Technical verification & validation approved by {$verifiedBy}. Forwarded to Admin Hub."
        ];
        $historyJson = json_encode($history);

        $stmt = $pdo->prepare("
            UPDATE tickets 
            SET workflow_status = ?, verified_by = ?, verified_role = ?, verified_at = ?, rejection_reason = ?, workflow_history_json = ?, updated_at = NOW()
            WHERE id = ?
        ");
        $stmt->execute([$status, $verifiedBy, $verifiedRole, $timestamp, $rejectionReason, $historyJson, $targetRow['id']]);
    }

    jsonOutput([
        'success' => true,
        'message' => "Ticket verification updated to '{$status}' in database.",
        'workflowStatus' => $status,
        'verifiedBy' => $verifiedBy,
        'verifiedAt' => $timestamp
    ]);
}

// -------------------------------------------------------------
// Route: POST /api/tickets/{id}/lock-integrity (Admin Lock & Deduct Stock - RBAC Protected)
// -------------------------------------------------------------
if (preg_match('#^/api/tickets/(.+)/lock-integrity$#', $uri, $matches) && $method === 'POST') {
    if (!$pdo) jsonOutput(['success' => false, 'message' => 'Database not connected'], 503);
    $authAdmin = requireRoles(['Super Admin', 'Admin', 'Operations Admin', 'Administration', 'Operations Admin Staff']);

    $input = json_decode(file_get_contents('php://input'), true) ?: [];
    $rawId = urldecode($matches[1]);
    $ticketId = !empty($input['ticketId']) ? $input['ticketId'] : (!empty($input['id']) ? $input['id'] : $rawId);
    $cleanNo = trim($ticketId, "[] \t\n\r\0\x0B");

    $tStmt = $pdo->prepare("SELECT * FROM tickets WHERE id = ? OR ticket_no = ? OR ticket_no LIKE ? OR id LIKE ? LIMIT 1");
    $tStmt->execute([$ticketId, $ticketId, "%$cleanNo%", "%$cleanNo%"]);
    $ticket = $tStmt->fetch();

    if (!$ticket) {
        jsonOutput(['success' => false, 'message' => 'Ticket not found in database'], 404);
    }

    $newLock = !$ticket['is_locked'];
    $adminName = $newLock ? ($input['adminName'] ?? $authAdmin['name'] ?? 'Sanderlina Imelda') : null;
    $lockedAt = $newLock ? date('d M Y H:i') : null;
    $workflowStatus = $newLock ? 'Approved by Admin Hub' : 'Pending Admin Approval';

    $pdo->beginTransaction();
    try {
        $up = $pdo->prepare("
            UPDATE tickets 
            SET is_locked = ?, locked_by = ?, locked_at = ?, workflow_status = ?, updated_at = NOW()
            WHERE id = ?
        ");
        $up->execute([$newLock ? 1 : 0, $adminName, $lockedAt, $workflowStatus, $ticket['id']]);

        // Auto deduct stock if locked and not already deducted for this ticket (applicable to technical tickets)
        if ($newLock && strtoupper($ticket['type'] ?? '') !== 'ADMINISTRASI') {
            try {
                $chkUsg = $pdo->prepare("SELECT COUNT(*) FROM ticket_material_usages WHERE ticket_id = ? AND is_deducted = 1");
                $chkUsg->execute([$ticket['id']]);
                $alreadyDeducted = (int)$chkUsg->fetchColumn();

                if ($alreadyDeducted === 0) {
                    $pdo->query("UPDATE materials SET stock = GREATEST(0, stock - 1) WHERE id IN ('mat-001', 'mat-004')");
                    $insUsg = $pdo->prepare("
                        INSERT INTO ticket_material_usages (ticket_id, material_id, material_name, quantity, is_deducted, created_at)
                        VALUES (?, 'mat-001', 'FO Cable SM', 1, 1, NOW()), (?, 'mat-004', 'Patchcord SC-LC', 1, 1, NOW())
                    ");
                    $insUsg->execute([$ticket['id'], $ticket['id']]);
                }
            } catch (Exception $matErr) {
                // Non-blocking material log fallback
            }
        }

        $pdo->commit();
        jsonOutput([
            'success' => true,
            'is_locked' => $newLock,
            'workflowStatus' => $workflowStatus,
            'message' => $newLock ? 'Data integrity locked and material stock updated.' : 'Data integrity unlocked.'
        ]);
    } catch (Exception $e) {
        $pdo->rollBack();
        jsonOutput(['success' => false, 'message' => $e->getMessage()], 500);
    }
}

// -------------------------------------------------------------
// Route: POST /api/tickets/{id}/submit-technician
// -------------------------------------------------------------
if (preg_match('#^/api/tickets/(.+)/submit-technician$#', $uri, $matches) && $method === 'POST') {
    if (!$pdo) jsonOutput(['success' => false, 'message' => 'Database not connected'], 503);
    $input = json_decode(file_get_contents('php://input'), true) ?: [];
    $rawId = urldecode($matches[1]);
    $ticketId = !empty($input['ticketId']) ? $input['ticketId'] : (!empty($input['id']) ? $input['id'] : $rawId);
    $cleanNo = trim($ticketId, "[] \t\n\r\0\x0B");

    $stmt = $pdo->prepare("UPDATE tickets SET workflow_status = 'Pending IC Verification', submitted_to_ic = 1, updated_at = NOW() WHERE id = ? OR ticket_no = ? OR ticket_no LIKE ? OR id LIKE ?");
    $stmt->execute([$ticketId, $ticketId, "%$cleanNo%", "%$cleanNo%"]);
    jsonOutput(['success' => true, 'message' => 'Ticket submitted to IC in database']);
}

// -------------------------------------------------------------
// Route: POST /api/tickets/{id}/approve-admin (RBAC Protected)
// -------------------------------------------------------------
if (preg_match('#^/api/tickets/(.+)/approve-admin$#', $uri, $matches) && $method === 'POST') {
    if (!$pdo) jsonOutput(['success' => false, 'message' => 'Database not connected'], 503);
    $authAdmin = requireRoles(['Super Admin', 'Admin', 'Operations Admin', 'Administration', 'Operations Admin Staff']);
    $input = json_decode(file_get_contents('php://input'), true) ?: [];
    $rawId = urldecode($matches[1]);
    $ticketId = !empty($input['ticketId']) ? $input['ticketId'] : (!empty($input['id']) ? $input['id'] : $rawId);
    $cleanNo = trim($ticketId, "[] \t\n\r\0\x0B");

    $adminName = $input['adminName'] ?? $authAdmin['name'] ?? 'Admin Hub';
    $timestamp = date('d M Y H:i');
    $stmt = $pdo->prepare("UPDATE tickets SET workflow_status = 'Approved by Admin Hub', is_locked = 1, locked_by = ?, locked_at = ?, updated_at = NOW() WHERE id = ? OR ticket_no = ? OR ticket_no LIKE ? OR id LIKE ?");
    $stmt->execute([$adminName, $timestamp, $ticketId, $ticketId, "%$cleanNo%", "%$cleanNo%"]);
    jsonOutput(['success' => true, 'message' => 'Ticket approved by Admin Hub in database']);
}

// -------------------------------------------------------------
// Route: POST /api/tickets/{id}/approve-dept-head (RBAC Protected)
// -------------------------------------------------------------
if (preg_match('#^/api/tickets/(.+)/approve-dept-head$#', $uri, $matches) && $method === 'POST') {
    if (!$pdo) jsonOutput(['success' => false, 'message' => 'Database not connected'], 503);
    $authDept = requireRoles(['Super Admin', 'Department Head']);
    $input = json_decode(file_get_contents('php://input'), true) ?: [];
    $rawId = urldecode($matches[1]);
    $ticketId = !empty($input['ticketId']) ? $input['ticketId'] : (!empty($input['id']) ? $input['id'] : $rawId);
    $cleanNo = trim($ticketId, "[] \t\n\r\0\x0B");

    $deptHeadName = $input['approverName'] ?? $authDept['name'] ?? 'Dept Head';
    $comment = $input['comment'] ?? 'Officially approved during Dept Head workflow review.';
    $stmt = $pdo->prepare("UPDATE tickets SET workflow_status = 'Approved by Dept. Head', updated_at = NOW() WHERE id = ? OR ticket_no = ? OR ticket_no LIKE ? OR id LIKE ?");
    $stmt->execute([$ticketId, $ticketId, "%$cleanNo%", "%$cleanNo%"]);

    // Insert into audit log
    $audit = $pdo->prepare("INSERT INTO audit_logs (user_id, user_name, action, entity_type, entity_id, details, ip_address, created_at) VALUES ('usr-006', ?, 'APPROVE_DEPT_HEAD', 'TICKET', ?, ?, '127.0.0.1', NOW())");
    $audit->execute([$deptHeadName, $ticketId, $comment]);

    jsonOutput(['success' => true, 'message' => 'Ticket approved by Department Head in database']);
}

// -------------------------------------------------------------
// Route: POST /api/tickets/{id}/reject-dept-head (RBAC Protected)
// -------------------------------------------------------------
if (preg_match('#^/api/tickets/(.+)/reject-dept-head$#', $uri, $matches) && $method === 'POST') {
    if (!$pdo) jsonOutput(['success' => false, 'message' => 'Database not connected'], 503);
    requireRoles(['Super Admin', 'Department Head']);
    $input = json_decode(file_get_contents('php://input'), true) ?: [];
    $rawId = urldecode($matches[1]);
    $ticketId = !empty($input['ticketId']) ? $input['ticketId'] : (!empty($input['id']) ? $input['id'] : $rawId);
    $cleanNo = trim($ticketId, "[] \t\n\r\0\x0B");

    $reason = $input['reason'] ?? 'Documentation incomplete';
    $stmt = $pdo->prepare("UPDATE tickets SET workflow_status = 'Rejected by Dept Head (Revision Required)', rejection_reason = ?, updated_at = NOW() WHERE id = ? OR ticket_no = ? OR ticket_no LIKE ? OR id LIKE ?");
    $stmt->execute([$reason, $ticketId, $ticketId, "%$cleanNo%", "%$cleanNo%"]);
    jsonOutput(['success' => true, 'message' => 'Ticket rejected by Department Head in database']);
}

// -------------------------------------------------------------
// Route: POST /api/tickets/{id}/comment-dept-head (Dept Head Comment & Evaluation)
// -------------------------------------------------------------
if (preg_match('#^/api/tickets/(.+)/comment-dept-head$#', $uri, $matches) && $method === 'POST') {
    if (!$pdo) jsonOutput(['success' => false, 'message' => 'Database not connected'], 503);
    requireRoles(['Super Admin', 'Admin', 'Department Head', 'Administration Hub', 'Operations Admin']);

    $input = json_decode(file_get_contents('php://input'), true) ?: [];
    $rawId = urldecode($matches[1]);
    $ticketId = !empty($input['ticketId']) ? $input['ticketId'] : (!empty($input['id']) ? $input['id'] : $rawId);
    $cleanNo = trim($ticketId, "[] \t\n\r\0\x0B");

    $comment = trim($input['comment'] ?? $input['deptHeadComment'] ?? '');
    $commentedBy = $input['commentedBy'] ?? $input['deptHeadCommentedBy'] ?? 'Mas Rizki Firdaus';
    $now = date('Y-m-d H:i:s');

    $tStmt = $pdo->prepare("SELECT * FROM tickets WHERE id = ? OR ticket_no = ? OR ticket_no LIKE ? OR id LIKE ? LIMIT 1");
    $tStmt->execute([$ticketId, $ticketId, "%$cleanNo%", "%$cleanNo%"]);
    $ticket = $tStmt->fetch();

    if (!$ticket) {
        jsonOutput(['success' => false, 'message' => 'Ticket not found in database'], 404);
    }

    // Append to workflow history
    $wf = [];
    if (!empty($ticket['workflow_history_json'])) {
        $decoded = json_decode($ticket['workflow_history_json'], true);
        if (is_array($decoded)) $wf = $decoded;
    }
    $wf[] = [
        'time' => date('H:i'),
        'user' => $commentedBy,
        'status' => 'Dept. Head Note Saved',
        'note' => 'Department Head Comment: ' . $comment
    ];
    $wfJson = json_encode($wf);

    $up = $pdo->prepare("
        UPDATE tickets 
        SET dept_head_comment = ?, dept_head_commented_by = ?, dept_head_commented_at = ?, workflow_history_json = ?, updated_at = NOW()
        WHERE id = ?
    ");
    $up->execute([$comment, $commentedBy, $now, $wfJson, $ticket['id']]);

    // Insert into audit logs
    $audit = $pdo->prepare("
        INSERT INTO audit_logs (user_id, user_name, action, entity_type, entity_id, details, ip_address, created_at)
        VALUES ('usr-002', ?, 'COMMENT_DEPT_HEAD', 'TICKET', ?, ?, '127.0.0.1', NOW())
    ");
    $audit->execute([$commentedBy, $ticket['id'], 'Department Head comment: ' . $comment]);

    // Return updated ticket formatted
    $getStmt = $pdo->prepare("
        SELECT t.*, j.initial_attenuation_dbm, j.final_attenuation_dbm, j.fiber_break_point, 
               j.link_status, j.root_cause, j.resolution_notes, j.photo_before_url, j.photo_after_url,
               j.work_photos_json
        FROM tickets t
        LEFT JOIN ticket_job_reports j ON t.id = j.ticket_id
        WHERE t.id = ?
    ");
    $getStmt->execute([$ticket['id']]);
    $updatedRow = $getStmt->fetch();

    jsonOutput([
        'success' => true,
        'message' => 'Komentar Department Head berhasil disimpan ke database!',
        'data' => formatTicketForFrontend($updatedRow)
    ]);
}

// -------------------------------------------------------------
// Route: PUT /api/tickets/{id} (Update ticket in MySQL & Upsert Technical Report)
// -------------------------------------------------------------
if (preg_match('#^/api/tickets/(.+)$#', $uri, $matches) && $method === 'PUT') {
    if (!$pdo) jsonOutput(['success' => false, 'message' => 'Database not connected'], 503);

    $rawId = urldecode($matches[1]);
    $input = json_decode(file_get_contents('php://input'), true) ?: [];
    $ticketId = !empty($input['ticketId']) ? $input['ticketId'] : (!empty($input['id']) ? $input['id'] : $rawId);
    $cleanNo = trim($ticketId, "[] \t\n\r\0\x0B");

    $tStmt = $pdo->prepare("SELECT * FROM tickets WHERE id = ? OR ticket_no = ? OR ticket_no LIKE ? OR id LIKE ? LIMIT 1");
    $tStmt->execute([$ticketId, $ticketId, "%$cleanNo%", "%$cleanNo%"]);
    $ticket = $tStmt->fetch();

    if (!$ticket) {
        jsonOutput(['success' => false, 'message' => 'Ticket not found in database.'], 404);
    }
    $targetId = $ticket['id'];

    $fields = [];
    $params = [];

    if (isset($input['title'])) {
        $fields[] = "title = ?";
        $params[] = trim($input['title']);
    }
    if (isset($input['location']) || isset($input['siteLocationName']) || isset($input['site'])) {
        $fields[] = "location = ?";
        $params[] = $input['siteLocationName'] ?? $input['location'] ?? $input['site'];
    }
    if (isset($input['status'])) {
        $fields[] = "status = ?";
        $params[] = strtoupper($input['status']);
    }
    if (isset($input['workflowStatus']) || isset($input['workflow_status'])) {
        $fields[] = "workflow_status = ?";
        $params[] = $input['workflowStatus'] ?? $input['workflow_status'];
    }
    if (isset($input['priority'])) {
        $fields[] = "priority = ?";
        $params[] = strtoupper($input['priority']);
    }
    if (isset($input['slaStatus']) || isset($input['sla_status'])) {
        $rawSla = $input['slaStatus'] ?? $input['sla_status'];
        $slaClean = ($rawSla === 'MET') ? 'IN SLA' : (($rawSla === 'BREACHED') ? 'OVER SLA' : $rawSla);
        $fields[] = "sla_status = ?";
        $params[] = $slaClean;
    }
    if (isset($input['maintenanceStatus']) || isset($input['maintenance_status'])) {
        $fields[] = "maintenance_status = ?";
        $params[] = $input['maintenanceStatus'] ?? $input['maintenance_status'];
    }
    if (isset($input['adminStatus']) || isset($input['admin_status'])) {
        $fields[] = "admin_status = ?";
        $params[] = $input['adminStatus'] ?? $input['admin_status'];
    }
    if (isset($input['infraCategory']) || isset($input['infra'])) {
        $fields[] = "infra_category = ?";
        $params[] = $input['infraCategory'] ?? $input['infra'];
    }
    if (isset($input['infraActivity']) || isset($input['detailAktivitas'])) {
        $fields[] = "infra_activity = ?";
        $params[] = $input['infraActivity'] ?? $input['detailAktivitas'];
    }
    if (isset($input['impact'])) {
        $fields[] = "impact = ?";
        $params[] = $input['impact'];
    }
    if (isset($input['serviceImpact'])) {
        $fields[] = "service_impact = ?";
        $params[] = $input['serviceImpact'];
    }
    if (isset($input['crStatus']) || isset($input['changeRequest'])) {
        $fields[] = "cr_status = ?";
        $params[] = $input['crStatus'] ?? $input['changeRequest'];
    }
    if (isset($input['mitra'])) {
        $fields[] = "mitra = ?";
        $params[] = $input['mitra'];
    }
    if (isset($input['kegiatan'])) {
        $fields[] = "kegiatan = ?";
        $params[] = $input['kegiatan'];
    }
    if (isset($input['requestor'])) {
        $fields[] = "requestor = ?";
        $params[] = $input['requestor'];
    }
    if (isset($input['taskType'])) {
        $fields[] = "task_type = ?";
        $params[] = $input['taskType'];
    }
    if (isset($input['materialUsed'])) {
        $fields[] = "material_used = ?";
        $params[] = $input['materialUsed'];
    }
    if (isset($input['secretNotes']) || isset($input['notes'])) {
        $fields[] = "secret_notes = ?";
        $params[] = $input['secretNotes'] ?? $input['notes'];
    }
    if (isset($input['deptHeadComment'])) {
        $fields[] = "dept_head_comment = ?";
        $params[] = $input['deptHeadComment'];
        $fields[] = "dept_head_commented_by = ?";
        $params[] = $input['deptHeadCommentedBy'] ?? 'Mas Rizki Firdaus';
        $fields[] = "dept_head_commented_at = NOW()";
    }
    if (isset($input['otdrAttachments']) || isset($input['otdrPdfAttachments'])) {
        $rawOtdr = $input['otdrAttachments'] ?? $input['otdrPdfAttachments'];
        $fields[] = "otdr_attachments = ?";
        $params[] = is_string($rawOtdr) ? $rawOtdr : json_encode($rawOtdr);
    }
    if (isset($input['workflowHistory'])) {
        $rawWf = $input['workflowHistory'];
        $fields[] = "workflow_history_json = ?";
        $params[] = is_string($rawWf) ? $rawWf : json_encode($rawWf);
    }
    if (isset($input['adminTask']) || isset($input['task'])) {
        $fields[] = "admin_task = ?";
        $params[] = $input['adminTask'] ?? $input['task'];
    }
    if (isset($input['subTask'])) {
        $fields[] = "sub_task = ?";
        $params[] = $input['subTask'];
    }
    if (isset($input['subTask1'])) {
        $fields[] = "sub_task1 = ?";
        $params[] = $input['subTask1'];
    }
    if (isset($input['viaChannel']) || isset($input['via'])) {
        $fields[] = "via_channel = ?";
        $params[] = $input['viaChannel'] ?? $input['via'];
    }
    if (isset($input['adminKategori']) || isset($input['kategori'])) {
        $fields[] = "admin_kategori = ?";
        $params[] = $input['adminKategori'] ?? $input['kategori'];
    }
    if (isset($input['adminActivity']) || isset($input['activity'])) {
        $fields[] = "admin_activity = ?";
        $params[] = $input['adminActivity'] ?? $input['activity'];
    }
    if (isset($input['bulan'])) {
        $fields[] = "bulan = ?";
        $params[] = $input['bulan'];
    }
    if (isset($input['tahun'])) {
        $fields[] = "tahun = ?";
        $params[] = $input['tahun'];
    }
    if (isset($input['tanggal'])) {
        $fields[] = "tanggal = ?";
        $params[] = (string)$input['tanggal'];
    }

    if (!empty($fields)) {
        $fields[] = "updated_at = NOW()";
        $params[] = $targetId;
        $sql = "UPDATE tickets SET " . implode(', ', $fields) . " WHERE id = ?";
        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);
    }

    // Upsert to ticket_job_reports for technical parameters and work photos
    $hasTechnicalInput = isset($input['redamanAwal']) || isset($input['redamanAkhir']) ||
        isset($input['titikPutus']) || isset($input['fiberBreakPoint']) ||
        isset($input['statusLink']) || isset($input['rootCause']) ||
        isset($input['resolutionNotes']) || isset($input['workPhotos']) ||
        isset($input['photoBeforeUrl']) || isset($input['photoAfterUrl']);

    if ($hasTechnicalInput) {
        $photoData = extractSanitizedWorkPhotos($input);
        $workPhotosJson = $photoData['json'];
        $photoBefore = $photoData['photoBefore'];
        $photoAfter = $photoData['photoAfter'];

        $initAtt = isset($input['redamanAwal']) ? (float)$input['redamanAwal'] : -34.50;
        $finalAtt = isset($input['redamanAkhir']) ? (float)$input['redamanAkhir'] : -18.20;
        $breakPoint = $input['titikPutus'] ?? $input['fiberBreakPoint'] ?? 'Pole #42 - Splicing Tray';
        $linkStatus = $input['statusLink'] ?? 'RESTORED_NORMAL';
        $rootCause = $input['rootCause'] ?? 'CABLE';
        $resNotes = $input['resolutionNotes'] ?? $input['secretNotes'] ?? $input['notes'] ?? 'Repaired and spliced successfully.';

        $upsertReport = $pdo->prepare("
            INSERT INTO ticket_job_reports (
                ticket_id, initial_attenuation_dbm, final_attenuation_dbm,
                fiber_break_point, link_status, root_cause, resolution_notes,
                photo_before_url, photo_after_url, work_photos_json,
                created_at, updated_at
            ) VALUES (
                :ticket_id, :initial_attenuation_dbm, :final_attenuation_dbm,
                :fiber_break_point, :link_status, :root_cause, :resolution_notes,
                :photo_before_url, :photo_after_url, :work_photos_json,
                NOW(), NOW()
            ) ON DUPLICATE KEY UPDATE
                initial_attenuation_dbm = VALUES(initial_attenuation_dbm),
                final_attenuation_dbm = VALUES(final_attenuation_dbm),
                fiber_break_point = VALUES(fiber_break_point),
                link_status = VALUES(link_status),
                root_cause = VALUES(root_cause),
                resolution_notes = VALUES(resolution_notes),
                photo_before_url = COALESCE(VALUES(photo_before_url), photo_before_url),
                photo_after_url = COALESCE(VALUES(photo_after_url), photo_after_url),
                work_photos_json = COALESCE(VALUES(work_photos_json), work_photos_json),
                updated_at = NOW()
        ");

        $upsertReport->execute([
            ':ticket_id' => $targetId,
            ':initial_attenuation_dbm' => $initAtt,
            ':final_attenuation_dbm' => $finalAtt,
            ':fiber_break_point' => $breakPoint,
            ':link_status' => $linkStatus,
            ':root_cause' => $rootCause,
            ':resolution_notes' => $resNotes,
            ':photo_before_url' => $photoBefore,
            ':photo_after_url' => $photoAfter,
            ':work_photos_json' => $workPhotosJson
        ]);
    }

    // Fetch updated ticket and return formatted
    $getStmt = $pdo->prepare("
        SELECT t.*, j.initial_attenuation_dbm, j.final_attenuation_dbm, j.fiber_break_point, 
               j.link_status, j.root_cause, j.resolution_notes, j.photo_before_url, j.photo_after_url,
               j.work_photos_json
        FROM tickets t
        LEFT JOIN ticket_job_reports j ON t.id = j.ticket_id
        WHERE t.id = ?
    ");
    $getStmt->execute([$targetId]);
    $updatedRow = $getStmt->fetch();

    jsonOutput([
        'success' => true,
        'message' => 'Ticket updated in database.',
        'data' => formatTicketForFrontend($updatedRow)
    ]);
}

// -------------------------------------------------------------
// Route: DELETE /api/tickets/{id} (Delete ticket from MySQL - RBAC Protected)
// -------------------------------------------------------------
if (preg_match('#^/api/tickets/(.+)$#', $uri, $matches) && $method === 'DELETE') {
    if (!$pdo) jsonOutput(['success' => false, 'message' => 'Database not connected'], 503);
    requireRoles(['Super Admin', 'Admin', 'Administration Hub', 'Administration']);

    $rawId = urldecode($matches[1]);
    $ticketNoParam = $_GET['ticketNo'] ?? '';
    $cleanNo = trim($rawId, "[] \t\n\r\0\x0B");
    $cleanParamNo = trim($ticketNoParam, "[] \t\n\r\0\x0B");

    $stmt = $pdo->prepare("
        DELETE FROM tickets 
        WHERE id = ? 
           OR ticket_no = ? 
           OR ticket_no LIKE ? 
           OR id LIKE ?
           OR (? != '' AND ticket_no = ?)
           OR (? != '' AND ticket_no LIKE ?)
           OR (? != '' AND id = ?)
    ");
    $stmt->execute([
        $rawId, $rawId, "%$cleanNo%", "%$cleanNo%",
        $ticketNoParam, $ticketNoParam,
        $cleanParamNo, "%$cleanParamNo%",
        $ticketNoParam, $ticketNoParam
    ]);

    jsonOutput(['success' => true, 'message' => "Ticket {$rawId} deleted from database."]);
}

// -------------------------------------------------------------
// Route: GET /api/vehicles (Fetch vehicles from MySQL)
// -------------------------------------------------------------
if ($uri === '/api/vehicles' && $method === 'GET') {
    if (!$pdo) jsonOutput(['success' => false, 'message' => 'Database not connected'], 503);

    $stmt = $pdo->query("SELECT * FROM vehicle_logs ORDER BY created_at DESC");
    $vehicles = $stmt->fetchAll();
    $formatted = array_map('formatVehicleForFrontend', $vehicles);
    jsonOutput(['success' => true, 'count' => count($formatted), 'data' => $formatted]);
}

// -------------------------------------------------------------
// Route: POST /api/vehicles (Insert new fleet dispatch into MySQL)
// -------------------------------------------------------------
if ($uri === '/api/vehicles' && $method === 'POST') {
    if (!$pdo) jsonOutput(['success' => false, 'message' => 'Database not connected'], 503);
    $input = json_decode(file_get_contents('php://input'), true) ?: [];

    $id = !empty($input['id']) ? (string)$input['id'] : ('veh-' . date('ymd') . '-' . rand(100, 999));
    $plate = $input['platKendaraan'] ?? $input['plat_kendaraan'] ?? $input['plateNo'] ?? 'B 1234 NAP';
    $type = $input['typeKendaraan'] ?? $input['type_kendaraan'] ?? $input['vehicleName'] ?? 'Grandmax Van';
    $pic = $input['pic'] ?? $input['borrowerName'] ?? 'Field Engineer';
    $team = $input['team'] ?? 'SO';
    $tanggal = $input['tanggal'] ?? date('d/m/Y');
    $timeOut = $input['timeOut'] ?? $input['time_out'] ?? date('H:i');
    $timeIn = $input['timeIn'] ?? $input['time_in'] ?? '-';
    $tanggalKembali = $input['tanggalKembali'] ?? $input['tanggal_kembali'] ?? '-';
    $ticket = $input['ticket'] ?? '-';
    $destination = $input['ketDestination'] ?? $input['ket_destination'] ?? $input['ketTujuan'] ?? $input['destination'] ?? 'Site Operasional';
    $odometerOut = $input['odometerOut'] ?? $input['odometer_out'] ?? '0 KM';
    $odometerIn = $input['odometerIn'] ?? $input['odometer_in'] ?? '-';
    $fuelLevel = $input['fuelLevel'] ?? $input['fuel_level'] ?? 'Full (90%)';
    $fuelLevelIn = $input['fuelLevelIn'] ?? $input['fuel_level_in'] ?? '-';
    $status = $input['statusArmada'] ?? $input['status_armada'] ?? 'DIPINJAM';
    $catatanPinjam = $input['catatanPinjam'] ?? $input['catatan_pinjam'] ?? '';
    $catatanKembali = $input['catatanKembali'] ?? $input['catatan_kembali'] ?? '-';
    $accBy = $input['accBy'] ?? $input['acc_by'] ?? '-';
    $accRole = $input['accRole'] ?? $input['acc_role'] ?? '-';
    $accTime = $input['accTime'] ?? $input['acc_time'] ?? '-';
    $accNotes = $input['accNotes'] ?? $input['acc_notes'] ?? '-';
    $rejectedBy = $input['rejectedBy'] ?? $input['rejected_by'] ?? null;
    $rejectionReason = $input['rejectionReason'] ?? $input['rejection_reason'] ?? null;
    $borrowerUserId = $input['borrowerUserId'] ?? $input['borrower_user_id'] ?? null;
    $borrowerUsername = $input['borrowerUsername'] ?? $input['borrower_username'] ?? '';
    $borrowerName = $input['borrowerName'] ?? $input['borrower_name'] ?? $pic;
    $latitude = isset($input['latitude']) && $input['latitude'] !== '' ? (float)$input['latitude'] : -6.2322;
    $longitude = isset($input['longitude']) && $input['longitude'] !== '' ? (float)$input['longitude'] : 106.8317;
    $isMotor = !empty($input['isMotor']) || !empty($input['is_motor']) ? 1 : 0;

    try {
        $stmt = $pdo->prepare("
            INSERT INTO vehicle_logs (
                id, plat_kendaraan, type_kendaraan, pic, team, tanggal, time_out, time_in, tanggal_kembali,
                ticket, ket_destination, odometer_out, odometer_in, fuel_level, fuel_level_in,
                status_armada, catatan_pinjam, catatan_kembali, acc_by, acc_role, acc_time, acc_notes,
                rejected_by, rejection_reason, borrower_user_id, borrower_username, borrower_name,
                latitude, longitude, is_motor, created_at, updated_at
            ) VALUES (
                ?, ?, ?, ?, ?, ?, ?, ?, ?,
                ?, ?, ?, ?, ?, ?,
                ?, ?, ?, ?, ?, ?, ?,
                ?, ?, ?, ?, ?,
                ?, ?, ?, NOW(), NOW()
            )
        ");
        $stmt->execute([
            $id, $plate, $type, $pic, $team, $tanggal, $timeOut, $timeIn, $tanggalKembali,
            $ticket, $destination, $odometerOut, $odometerIn, $fuelLevel, $fuelLevelIn,
            $status, $catatanPinjam, $catatanKembali, $accBy, $accRole, $accTime, $accNotes,
            $rejectedBy, $rejectionReason, $borrowerUserId, $borrowerUsername, $borrowerName,
            $latitude, $longitude, $isMotor
        ]);

        $created = $pdo->query("SELECT * FROM vehicle_logs WHERE id = " . $pdo->quote($id))->fetch();
        jsonOutput([
            'success' => true,
            'message' => "Fleet dispatch log {$plate} successfully saved to MySQL database!",
            'data' => $created ? formatVehicleForFrontend($created) : null
        ], 201);
    } catch (Exception $e) {
        jsonOutput(['success' => false, 'message' => 'Database error: ' . $e->getMessage()], 500);
    }
}

// -------------------------------------------------------------
// Route: PUT /api/vehicles/{id} (Update vehicle log in MySQL)
// -------------------------------------------------------------
if (preg_match('#^/api/vehicles/(.+)$#', $uri, $matches) && $method === 'PUT') {
    if (!$pdo) jsonOutput(['success' => false, 'message' => 'Database not connected'], 503);
    $rawId = urldecode($matches[1]);
    $input = json_decode(file_get_contents('php://input'), true) ?: [];

    $fields = ["updated_at = NOW()"];
    $params = [];

    $map = [
        'platKendaraan' => 'plat_kendaraan',
        'plat_kendaraan' => 'plat_kendaraan',
        'typeKendaraan' => 'type_kendaraan',
        'type_kendaraan' => 'type_kendaraan',
        'pic' => 'pic',
        'team' => 'team',
        'tanggal' => 'tanggal',
        'timeOut' => 'time_out',
        'time_out' => 'time_out',
        'timeIn' => 'time_in',
        'time_in' => 'time_in',
        'tanggalKembali' => 'tanggal_kembali',
        'tanggal_kembali' => 'tanggal_kembali',
        'ticket' => 'ticket',
        'ketDestination' => 'ket_destination',
        'ket_destination' => 'ket_destination',
        'ketTujuan' => 'ket_destination',
        'odometerOut' => 'odometer_out',
        'odometer_out' => 'odometer_out',
        'odometerIn' => 'odometer_in',
        'odometer_in' => 'odometer_in',
        'fuelLevel' => 'fuel_level',
        'fuel_level' => 'fuel_level',
        'fuelLevelIn' => 'fuel_level_in',
        'fuel_level_in' => 'fuel_level_in',
        'statusArmada' => 'status_armada',
        'status_armada' => 'status_armada',
        'catatanPinjam' => 'catatan_pinjam',
        'catatan_pinjam' => 'catatan_pinjam',
        'catatanKembali' => 'catatan_kembali',
        'catatan_kembali' => 'catatan_kembali',
        'accBy' => 'acc_by',
        'acc_by' => 'acc_by',
        'accRole' => 'acc_role',
        'acc_role' => 'acc_role',
        'accTime' => 'acc_time',
        'acc_time' => 'acc_time',
        'accNotes' => 'acc_notes',
        'acc_notes' => 'acc_notes',
        'rejectedBy' => 'rejected_by',
        'rejected_by' => 'rejected_by',
        'rejectionReason' => 'rejection_reason',
        'rejection_reason' => 'rejection_reason',
        'borrowerUserId' => 'borrower_user_id',
        'borrowerUsername' => 'borrower_username',
        'borrowerName' => 'borrower_name',
        'latitude' => 'latitude',
        'longitude' => 'longitude',
        'isMotor' => 'is_motor'
    ];

    $appliedCols = [];
    foreach ($map as $inKey => $colName) {
        if (isset($input[$inKey]) && !in_array($colName, $appliedCols)) {
            $appliedCols[] = $colName;
            $fields[] = "$colName = ?";
            $val = $input[$inKey];
            if ($colName === 'is_motor') {
                $val = !empty($val) ? 1 : 0;
            }
            $params[] = $val;
        }
    }

    $params[] = $rawId;
    $params[] = $rawId;

    try {
        $stmt = $pdo->prepare("UPDATE vehicle_logs SET " . implode(', ', $fields) . " WHERE id = ? OR plat_kendaraan = ?");
        $stmt->execute($params);

        $updated = $pdo->query("SELECT * FROM vehicle_logs WHERE id = " . $pdo->quote($rawId) . " OR plat_kendaraan = " . $pdo->quote($rawId))->fetch();
        jsonOutput([
            'success' => true,
            'message' => 'Vehicle log updated successfully in database!',
            'data' => $updated ? formatVehicleForFrontend($updated) : null
        ]);
    } catch (Exception $e) {
        jsonOutput(['success' => false, 'message' => 'Database update error: ' . $e->getMessage()], 500);
    }
}

// -------------------------------------------------------------
// Route: DELETE /api/vehicles/{id} (Delete vehicle log from MySQL - RBAC Protected)
// -------------------------------------------------------------
if (preg_match('#^/api/vehicles/(.+)$#', $uri, $matches) && $method === 'DELETE') {
    if (!$pdo) jsonOutput(['success' => false, 'message' => 'Database not connected'], 503);
    requireRoles(['Super Admin', 'Admin', 'Administration Hub', 'Administration']);
    $rawId = urldecode($matches[1]);
    $platParam = $_GET['platKendaraan'] ?? '';
    try {
        $stmt = $pdo->prepare("
            DELETE FROM vehicle_logs 
            WHERE id = ? 
               OR plat_kendaraan = ? 
               OR (? != '' AND plat_kendaraan = ?)
               OR (? != '' AND id = ?)
        ");
        $stmt->execute([$rawId, $rawId, $platParam, $platParam, $platParam, $platParam]);
        jsonOutput(['success' => true, 'message' => "Vehicle log {$rawId} removed from database."]);
    } catch (Exception $e) {
        jsonOutput(['success' => false, 'message' => 'Database delete error: ' . $e->getMessage()], 500);
    }
}

// -------------------------------------------------------------
// Route: GET /api/materials
// -------------------------------------------------------------
if ($uri === '/api/materials' && $method === 'GET') {
    if (!$pdo) jsonOutput(['success' => false, 'message' => 'Database not connected'], 503);
    $stmt = $pdo->query("SELECT * FROM materials ORDER BY name ASC");
    $materials = $stmt->fetchAll();
    jsonOutput(['success' => true, 'data' => $materials]);
}

// -------------------------------------------------------------
// Route: GET /api/permits
// -------------------------------------------------------------
if ($uri === '/api/permits' && $method === 'GET') {
    if (!$pdo) jsonOutput(['success' => false, 'message' => 'Database not connected'], 503);
    $stmt = $pdo->query("SELECT * FROM permits ORDER BY created_at DESC");
    $permits = $stmt->fetchAll();
    $formatted = array_map('formatPermitForFrontend', $permits);
    jsonOutput(['success' => true, 'count' => count($formatted), 'data' => $formatted]);
}

// -------------------------------------------------------------
// Route: POST /api/permits (Insert Work Permit to MySQL)
// -------------------------------------------------------------
if ($uri === '/api/permits' && $method === 'POST') {
    if (!$pdo) jsonOutput(['success' => false, 'message' => 'Database not connected'], 503);

    $input = json_decode(file_get_contents('php://input'), true) ?: [];
    $authUser = getAuthenticatedUser();

    $id = !empty($input['id']) ? (string)$input['id'] : ('PRM-' . date('ymd') . '-' . rand(100, 999));
    $permitNo = $input['permitNo'] ?? $input['permit_no'] ?? ('SIK-' . date('Y') . '-' . rand(1000, 9999));
    $pfNo = $input['pfNo'] ?? $input['pf_no'] ?? ('PF-' . date('Y') . '-' . rand(1000, 9999));
    $applicant = $input['applicantName'] ?? $input['applicant'] ?? $input['customerName'] ?? ($authUser['name'] ?? 'FOSIS Field Team');
    $company = $input['companyName'] ?? $input['company'] ?? 'Internal FOSIS';
    $customerCode = $input['customerCode'] ?? '-';
    $customerType = $input['customerType'] ?? 'Enterprise';
    $site = $input['siteLocation'] ?? $input['site'] ?? $input['address'] ?? 'POP Surabaya Gubeng';
    $workType = $input['workType'] ?? $input['typeOfService'] ?? 'Optical Fiber & Splicing';
    $typeOfOrder = $input['typeOfOrder'] ?? 'New';
    $typeOfService = $input['typeOfService'] ?? $workType;
    $bandwidth = $input['bandwidth'] ?? '-';
    $circuitId = $input['circuitId'] ?? '-';
    $interfaceType = $input['interfaceType'] ?? '-';
    $equipment = $input['equipment'] ?? $input['safety'] ?? 'Safety Helmet, High-Vis Reflective Vest, Safety Shoes';
    $term1 = $input['terminationLocation1'] ?? $site;
    $term2 = $input['terminationLocation2'] ?? '-';
    $startDate = $input['startDate'] ?? date('Y-m-d');
    $endDate = $input['endDate'] ?? date('Y-m-d', strtotime('+1 day'));
    $period = $input['period'] ?? ($startDate . ' - ' . $endDate);
    $lat = isset($input['latitude']) && $input['latitude'] !== '' ? (float)$input['latitude'] : -7.2575;
    $lng = isset($input['longitude']) && $input['longitude'] !== '' ? (float)$input['longitude'] : 112.7521;
    // Direct approval policy: all submitted SIK are immediately APPROVED/ACTIVE for instant download
    $status = 'APPROVED';
    $createdBy = $input['createdBy'] ?? $input['created_by'] ?? ($authUser['id'] ?? $authUser['name'] ?? $applicant);
    $userId = $input['userId'] ?? $input['user_id'] ?? ($authUser['id'] ?? null);

    try {
        $stmt = $pdo->prepare("
            INSERT INTO permits (
                id, permit_no, pf_no, applicant, company, customer_code, customer_type,
                site, work_type, type_of_order, type_of_service, bandwidth, circuit_id,
                interface_type, equipment, termination_1, termination_2, period,
                latitude, longitude, status, created_by, user_id, approved_by, approved_at, created_at, updated_at
            ) VALUES (
                :id, :permit_no, :pf_no, :applicant, :company, :customer_code, :customer_type,
                :site, :work_type, :type_of_order, :type_of_service, :bandwidth, :circuit_id,
                :interface_type, :equipment, :termination_1, :termination_2, :period,
                :latitude, :longitude, :status, :created_by, :user_id, 'Sistem FOSIS (Auto-Active)', NOW(), NOW(), NOW()
            )
        ");
        $stmt->execute([
            ':id' => $id,
            ':permit_no' => $permitNo,
            ':pf_no' => $pfNo,
            ':applicant' => $applicant,
            ':company' => $company,
            ':customer_code' => $customerCode,
            ':customer_type' => $customerType,
            ':site' => $site,
            ':work_type' => $workType,
            ':type_of_order' => $typeOfOrder,
            ':type_of_service' => $typeOfService,
            ':bandwidth' => $bandwidth,
            ':circuit_id' => $circuitId,
            ':interface_type' => $interfaceType,
            ':equipment' => $equipment,
            ':termination_1' => $term1,
            ':termination_2' => $term2,
            ':period' => $period,
            ':latitude' => $lat,
            ':longitude' => $lng,
            ':status' => $status,
            ':created_by' => $createdBy,
            ':user_id' => $userId
        ]);

        $getStmt = $pdo->prepare("SELECT * FROM permits WHERE id = ?");
        $getStmt->execute([$id]);
        $row = $getStmt->fetch();

        jsonOutput([
            'success' => true,
            'message' => "Work Permit {$permitNo} berhasil disimpan dan langsung aktif untuk di-download!",
            'data' => formatPermitForFrontend($row)
        ], 201);
    } catch (Exception $e) {
        jsonOutput(['success' => false, 'message' => 'Database error: ' . $e->getMessage()], 500);
    }
}

// -------------------------------------------------------------
// Route: POST /api/permits/import (Import Real SPK / SIK Document)
// -------------------------------------------------------------
if ($uri === '/api/permits/import' && $method === 'POST') {
    if (!$pdo) jsonOutput(['success' => false, 'message' => 'Database not connected'], 503);

    $authUser = getAuthenticatedUser();
    $rawInput = file_get_contents('php://input');
    $input = json_decode($rawInput, true) ?: [];

    // Support both JSON payload and file upload / multipart
    $permitsToImport = [];

    if (!empty($_FILES['file']['tmp_name'])) {
        $uploadedPath = $_FILES['file']['tmp_name'];
        $fileName = $_FILES['file']['name'];
        $ext = strtolower(pathinfo($fileName, PATHINFO_EXTENSION));

        if ($ext === 'json') {
            $jsonContent = file_get_contents($uploadedPath);
            $parsed = json_decode($jsonContent, true);
            if (is_array($parsed)) {
                $permitsToImport = isset($parsed[0]) ? $parsed : [$parsed];
            }
        } elseif ($ext === 'csv') {
            if (($handle = fopen($uploadedPath, 'r')) !== false) {
                $header = fgetcsv($handle, 1000, ',');
                while (($data = fgetcsv($handle, 1000, ',')) !== false) {
                    if (count($data) >= 3) {
                        $permitsToImport[] = [
                            'permitNo' => $data[0] ?? '',
                            'companyName' => $data[1] ?? '',
                            'siteLocation' => $data[2] ?? '',
                            'bandwidth' => $data[3] ?? '100 Mbps',
                            'typeOfService' => $data[4] ?? 'Optical Fiber & Splicing',
                            'applicant' => $data[5] ?? ($authUser['name'] ?? 'FOSIS Field Team')
                        ];
                    }
                }
                fclose($handle);
            }
        } else {
            // SPK PDF file upload
            $permitsToImport[] = [
                'permitNo' => 'SIK-' . date('Y') . '-' . rand(1000, 9999),
                'pfNo' => 'SPK-' . date('ymd') . '-' . rand(100, 999),
                'companyName' => 'Imported Document (' . htmlspecialchars($fileName) . ')',
                'customerCode' => 'CUST-IMP-' . rand(100, 999),
                'customerType' => 'Enterprise',
                'siteLocation' => 'Lokasi Site SPK',
                'workType' => 'Optical Fiber & Splicing',
                'bandwidth' => '100 Mbps',
                'circuitId' => 'CID-' . rand(1000, 9999),
                'equipment' => 'Helm K3, Rompi Reflektor, Sepatu Safety, OTDR',
                'applicant' => $authUser['name'] ?? 'Petugas Import FOSIS'
            ];
        }
    } elseif (!empty($input['permits']) && is_array($input['permits'])) {
        $permitsToImport = $input['permits'];
    } elseif (!empty($input) && (isset($input['companyName']) || isset($input['permitNo']) || isset($input['siteLocation']))) {
        $permitsToImport = [$input];
    }

    if (empty($permitsToImport)) {
        jsonOutput(['success' => false, 'message' => 'Tidak ada berkas atau data SPK yang valid untuk diimpor.'], 400);
    }

    $importedResults = [];
    foreach ($permitsToImport as $p) {
        $id = !empty($p['id']) ? (string)$p['id'] : ('PRM-' . date('ymd') . '-' . rand(100, 999));
        $permitNo = $p['permitNo'] ?? $p['permit_no'] ?? ('SIK-' . date('Y') . '-' . rand(1000, 9999));
        $pfNo = $p['pfNo'] ?? $p['pf_no'] ?? ('PF-' . date('Y') . '-' . rand(1000, 9999));
        $applicant = $p['applicantName'] ?? $p['applicant'] ?? ($authUser['name'] ?? 'FOSIS Field Team');
        $company = $p['companyName'] ?? $p['company'] ?? 'PT NAP Info Lintas Nusa';
        $customerCode = $p['customerCode'] ?? '-';
        $customerType = $p['customerType'] ?? 'Enterprise';
        $site = $p['siteLocation'] ?? $p['site'] ?? $p['address'] ?? 'POP Surabaya Gubeng';
        $workType = $p['workType'] ?? $p['typeOfService'] ?? 'Optical Fiber & Splicing';
        $typeOfOrder = $p['typeOfOrder'] ?? 'New';
        $typeOfService = $p['typeOfService'] ?? $workType;
        $bandwidth = $p['bandwidth'] ?? '100 Mbps';
        $circuitId = $p['circuitId'] ?? '-';
        $interfaceType = $p['interfaceType'] ?? '1000Base-LX / SFP';
        $equipment = $p['equipment'] ?? $p['safety'] ?? 'Helm K3, Rompi Reflektor, Sepatu Safety';
        $term1 = $p['terminationLocation1'] ?? $site;
        $term2 = $p['terminationLocation2'] ?? '-';
        $startDate = $p['startDate'] ?? date('Y-m-d');
        $endDate = $p['endDate'] ?? date('Y-m-d', strtotime('+30 days'));
        $period = $p['period'] ?? ($startDate . ' - ' . $endDate);
        $lat = isset($p['latitude']) && $p['latitude'] !== '' ? (float)$p['latitude'] : -7.2575;
        $lng = isset($p['longitude']) && $p['longitude'] !== '' ? (float)$p['longitude'] : 112.7521;
        $createdBy = $p['createdBy'] ?? $p['created_by'] ?? ($authUser['id'] ?? $authUser['name'] ?? 'FOSIS Staff');
        $userId = $p['userId'] ?? $p['user_id'] ?? ($authUser['id'] ?? null);

        try {
            $stmt = $pdo->prepare("
                INSERT INTO permits (
                    id, permit_no, pf_no, applicant, company, customer_code, customer_type,
                    site, work_type, type_of_order, type_of_service, bandwidth, circuit_id,
                    interface_type, equipment, termination_1, termination_2, period,
                    latitude, longitude, status, created_by, user_id, approved_by, approved_at, created_at, updated_at
                ) VALUES (
                    :id, :permit_no, :pf_no, :applicant, :company, :customer_code, :customer_type,
                    :site, :work_type, :type_of_order, :type_of_service, :bandwidth, :circuit_id,
                    :interface_type, :equipment, :termination_1, :termination_2, :period,
                    :latitude, :longitude, 'APPROVED', :created_by, :user_id, 'Sistem FOSIS (Auto-Active)', NOW(), NOW(), NOW()
                )
            ");
            $stmt->execute([
                ':id' => $id,
                ':permit_no' => $permitNo,
                ':pf_no' => $pfNo,
                ':applicant' => $applicant,
                ':company' => $company,
                ':customer_code' => $customerCode,
                ':customer_type' => $customerType,
                ':site' => $site,
                ':work_type' => $workType,
                ':type_of_order' => $typeOfOrder,
                ':type_of_service' => $typeOfService,
                ':bandwidth' => $bandwidth,
                ':circuit_id' => $circuitId,
                ':interface_type' => $interfaceType,
                ':equipment' => $equipment,
                ':termination_1' => $term1,
                ':termination_2' => $term2,
                ':period' => $period,
                ':latitude' => $lat,
                ':longitude' => $lng,
                ':created_by' => $createdBy,
                ':user_id' => $userId
            ]);

            $getStmt = $pdo->prepare("SELECT * FROM permits WHERE id = ?");
            $getStmt->execute([$id]);
            $row = $getStmt->fetch();
            if ($row) $importedResults[] = formatPermitForFrontend($row);
        } catch (Exception $e) {
            // Ignore duplicate or log
        }
    }

    jsonOutput([
        'success' => true,
        'message' => 'Berhasil mengimpor ' . count($importedResults) . ' dokumen SPK ke dalam sistem database FOSIS!',
        'count' => count($importedResults),
        'data' => $importedResults
    ], 201);
}

// -------------------------------------------------------------
// Route: POST /api/permits/{id}/approve (RBAC Protected)
// -------------------------------------------------------------
if (preg_match('#^/api/permits/(.+)/approve$#', $uri, $matches) && $method === 'POST') {
    if (!$pdo) jsonOutput(['success' => false, 'message' => 'Database not connected'], 503);
    $authAdmin = requireRoles(['Super Admin', 'Admin', 'Operations Admin', 'Administration', 'Operations Admin Staff']);
    $id = urldecode($matches[1]);
    $input = json_decode(file_get_contents('php://input'), true) ?: [];
    $approvedBy = $input['approvedBy'] ?? $authAdmin['name'] ?? 'Operations Admin';
    $approvedAt = date('Y-m-d H:i:s');
    $stmt = $pdo->prepare("UPDATE permits SET status = 'APPROVED', approved_by = ?, approved_at = ?, updated_at = NOW() WHERE id = ? OR permit_no = ?");
    $stmt->execute([$approvedBy, $approvedAt, $id, $id]);
    jsonOutput(['success' => true, 'message' => 'Work permit approved in database']);
}

// -------------------------------------------------------------
// Route: POST /api/permits/{id}/reject (RBAC Protected)
// -------------------------------------------------------------
if (preg_match('#^/api/permits/(.+)/reject$#', $uri, $matches) && $method === 'POST') {
    if (!$pdo) jsonOutput(['success' => false, 'message' => 'Database not connected'], 503);
    requireRoles(['Super Admin', 'Admin', 'Operations Admin', 'Administration', 'Operations Admin Staff']);
    $id = urldecode($matches[1]);
    $input = json_decode(file_get_contents('php://input'), true) ?: [];
    $reason = $input['rejectionReason'] ?? 'Documentation incomplete';
    $stmt = $pdo->prepare("UPDATE permits SET status = 'REJECTED', rejection_reason = ?, updated_at = NOW() WHERE id = ? OR permit_no = ?");
    $stmt->execute([$reason, $id, $id]);
    jsonOutput(['success' => true, 'message' => 'Work permit rejected in database']);
}

// -------------------------------------------------------------
// Route: PUT /api/permits/{id}
// -------------------------------------------------------------
if (preg_match('#^/api/permits/(.+)$#', $uri, $matches) && $method === 'PUT') {
    if (!$pdo) jsonOutput(['success' => false, 'message' => 'Database not connected'], 503);
    $id = urldecode($matches[1]);
    $input = json_decode(file_get_contents('php://input'), true) ?: [];
    $status = $input['status'] ?? null;
    if ($status) {
        $stmt = $pdo->prepare("UPDATE permits SET status = ?, updated_at = NOW() WHERE id = ? OR permit_no = ?");
        $stmt->execute([strtoupper($status), $id, $id]);
    }
    jsonOutput(['success' => true, 'message' => 'Work permit updated in database']);
}

// -------------------------------------------------------------
// Route: DELETE /api/permits/{id} (RBAC Protected)
// -------------------------------------------------------------
if (preg_match('#^/api/permits/(.+)$#', $uri, $matches) && $method === 'DELETE') {
    if (!$pdo) jsonOutput(['success' => false, 'message' => 'Database not connected'], 503);
    requireRoles(['Super Admin', 'Admin', 'Administration Hub', 'Administration', 'IC Service Operation', 'IC Service Maintenance']);
    $id = urldecode($matches[1]);
    $permitNoParam = $_GET['permitNo'] ?? '';
    $stmt = $pdo->prepare("
        DELETE FROM permits 
        WHERE id = ? 
           OR permit_no = ? 
           OR (? != '' AND permit_no = ?)
           OR (? != '' AND id = ?)
    ");
    $stmt->execute([$id, $id, $permitNoParam, $permitNoParam, $permitNoParam, $permitNoParam]);
    jsonOutput(['success' => true, 'message' => 'Work permit deleted from database']);
}

// -------------------------------------------------------------
// Route: GET /api/users (List all active users from MySQL)
// -------------------------------------------------------------
if ($uri === '/api/users' && $method === 'GET') {
    if (!$pdo) jsonOutput(['success' => false, 'message' => 'Database not connected'], 503);
    $rows = $pdo->query("SELECT * FROM users WHERE is_active = 1 ORDER BY created_at ASC, name ASC")->fetchAll();
    $formatted = array_map('formatUserForFrontend', $rows);
    jsonOutput(['success' => true, 'count' => count($formatted), 'data' => $formatted]);
}

// -------------------------------------------------------------
// Route: POST /api/users (Add new user into MySQL - RBAC Protected & BCRYPT Hashed)
// -------------------------------------------------------------
if ($uri === '/api/users' && $method === 'POST') {
    if (!$pdo) jsonOutput(['success' => false, 'message' => 'Database not connected'], 503);
    requireRoles(['Super Admin', 'Admin']);

    $input = json_decode(file_get_contents('php://input'), true) ?: [];
    
    $name = trim($input['name'] ?? '');
    if (empty($name)) {
        jsonOutput(['success' => false, 'message' => 'Staff member name is required'], 400);
    }
    
    $role = $input['role'] ?? 'Teknisi';
    $region = $input['region'] ?? $input['teamName'] ?? 'SO';
    $phone = $input['phone'] ?? '';
    $rawPin = trim((string)($input['passwordPin'] ?? $input['password'] ?? ''));
    if (empty($rawPin)) {
        jsonOutput(['success' => false, 'message' => 'Password / PIN wajib diisi saat membuat akun baru.'], 400);
    }
    // Security Pillar 2: BCRYPT Password Hashing
    $hashedPin = password_hash($rawPin, PASSWORD_BCRYPT);

    $cleanEmailName = trim(preg_replace('/[^a-z0-9]+/', '.', strtolower($name)), '.');
    $email = !empty($input['email']) ? trim((string)$input['email']) : ($cleanEmailName . '@fosis-ops.id');
    $id = !empty($input['id']) ? (string)$input['id'] : ('usr-' . date('ymd') . '-' . rand(100, 999));
    $empId = $input['employeeId'] ?? ('EMP-' . rand(100, 999));
    
    $canCreate = isset($input['canCreate']) ? ($input['canCreate'] ? 1 : 0) : 1;
    $canEdit = isset($input['canEdit']) ? ($input['canEdit'] ? 1 : 0) : 1;
    $canDelete = isset($input['canDelete']) ? ($input['canDelete'] ? 1 : 0) : 0;
    $canImportPermit = isset($input['canImportPermit']) ? ($input['canImportPermit'] ? 1 : 0) : 0;
    $canExportPdf = isset($input['canExportPdf']) ? ($input['canExportPdf'] ? 1 : 0) : 1;

    $stmt = $pdo->prepare("
        INSERT INTO users (id, employee_id, name, email, role, region, phone, password_pin, is_active, can_create_ticket, can_edit_ticket, can_delete_ticket, can_import_permit, can_export_pdf, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?, ?, ?, NOW(), NOW())
        ON DUPLICATE KEY UPDATE name = VALUES(name), role = VALUES(role), region = VALUES(region), phone = VALUES(phone), password_pin = VALUES(password_pin), can_create_ticket = VALUES(can_create_ticket), can_edit_ticket = VALUES(can_edit_ticket), can_delete_ticket = VALUES(can_delete_ticket), can_import_permit = VALUES(can_import_permit), can_export_pdf = VALUES(can_export_pdf), is_active = 1, updated_at = NOW()
    ");
    $stmt->execute([$id, $empId, $name, $email, $role, $region, $phone, $hashedPin, $canCreate, $canEdit, $canDelete, $canImportPermit, $canExportPdf]);

    $fetch = $pdo->prepare("SELECT * FROM users WHERE id = ?");
    $fetch->execute([$id]);
    $created = $fetch->fetch();

    jsonOutput([
        'success' => true,
        'message' => "User {$name} successfully created in database!",
        'data' => formatUserForFrontend($created)
    ], 201);
}

// -------------------------------------------------------------
// Route: PUT /api/users/{id} (Update user in MySQL - Auth & Self/Admin Checked)
// -------------------------------------------------------------
if (preg_match('#^/api/users/(.+)$#', $uri, $matches) && $method === 'PUT') {
    if (!$pdo) jsonOutput(['success' => false, 'message' => 'Database not connected'], 503);
    $rawId = urldecode($matches[1]);
    $authUser = requireAuth();
    $isPrivileged = !empty($authUser['isSuperAdmin']) || in_array($authUser['role'] ?? '', ['Super Admin', 'Administration Hub', 'Admin']);
    $isSelf = (string)($authUser['sub'] ?? '') === (string)$rawId || (string)($authUser['id'] ?? '') === (string)$rawId;

    if (!$isPrivileged && !$isSelf) {
        jsonOutput(['success' => false, 'message' => 'Akses ditolak: Anda hanya dapat memperbarui profil Anda sendiri.'], 403);
    }

    $input = json_decode(file_get_contents('php://input'), true) ?: [];

    $fields = [];
    $params = [];

    if (isset($input['name'])) {
        $fields[] = "name = ?";
        $params[] = trim($input['name']);
    }
    if ($isPrivileged && isset($input['role'])) {
        $fields[] = "role = ?";
        $params[] = trim($input['role']);
    }
    if (isset($input['region']) || isset($input['teamName'])) {
        $fields[] = "region = ?";
        $params[] = trim($input['region'] ?? $input['teamName']);
    }
    if (isset($input['phone'])) {
        $fields[] = "phone = ?";
        $params[] = trim($input['phone']);
    }
    // Security Pillar 2: If updating PIN, hash with BCRYPT (ignore masked placeholders)
    if (isset($input['passwordPin']) || isset($input['password'])) {
        $rawPin = trim($input['passwordPin'] ?? $input['password']);
        if ($rawPin !== '' && $rawPin !== '••••••••' && strpos($rawPin, '•') === false) {
            $fields[] = "password_pin = ?";
            $params[] = password_hash($rawPin, PASSWORD_BCRYPT);
        }
    }
    if ($isPrivileged && isset($input['canCreate'])) {
        $fields[] = "can_create_ticket = ?";
        $params[] = $input['canCreate'] ? 1 : 0;
    }
    if ($isPrivileged && isset($input['canEdit'])) {
        $fields[] = "can_edit_ticket = ?";
        $params[] = $input['canEdit'] ? 1 : 0;
    }
    if ($isPrivileged && isset($input['canDelete'])) {
        $fields[] = "can_delete_ticket = ?";
        $params[] = $input['canDelete'] ? 1 : 0;
    }
    if ($isPrivileged && isset($input['canImportPermit'])) {
        $fields[] = "can_import_permit = ?";
        $params[] = $input['canImportPermit'] ? 1 : 0;
    }
    if ($isPrivileged && isset($input['canExportPdf'])) {
        $fields[] = "can_export_pdf = ?";
        $params[] = $input['canExportPdf'] ? 1 : 0;
    }

    if (!empty($fields)) {
        $fields[] = "updated_at = NOW()";
        $params[] = $rawId;
        $params[] = $rawId;
        $sql = "UPDATE users SET " . implode(', ', $fields) . " WHERE id = ? OR employee_id = ?";
        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);
    }

    $fetch = $pdo->prepare("SELECT * FROM users WHERE id = ? OR employee_id = ? LIMIT 1");
    $fetch->execute([$rawId, $rawId]);
    $updated = $fetch->fetch();

    jsonOutput([
        'success' => true,
        'message' => 'Staff profile updated successfully.',
        'data' => $updated ? formatUserForFrontend($updated) : null
    ]);
}

// -------------------------------------------------------------
// Route: DELETE /api/users/{id} (Delete / deactivate user from MySQL - RBAC Protected)
// -------------------------------------------------------------
if (preg_match('#^/api/users/(.+)$#', $uri, $matches) && $method === 'DELETE') {
    if (!$pdo) jsonOutput(['success' => false, 'message' => 'Database not connected'], 503);
    requireRoles(['Super Admin', 'Admin', 'Administration Hub', 'Administration']);
    $rawId = urldecode($matches[1]);
    $empId = $_GET['employeeId'] ?? '';
    $email = $_GET['email'] ?? '';
    $username = $_GET['username'] ?? '';
    $empVariant = is_numeric($rawId) ? sprintf('EMP-%03d', (int)$rawId) : '';
    $usrVariant = is_numeric($rawId) ? sprintf('usr-%03d', (int)$rawId) : '';

    // Soft-deactivate user so existing foreign key references (tickets, audit logs) remain valid,
    // while excluding them from GET /api/users (which strictly selects `WHERE is_active = 1`).
    $stmt = $pdo->prepare("
        UPDATE users 
        SET is_active = 0, updated_at = NOW()
        WHERE id = ? 
           OR employee_id = ? 
           OR id = ? 
           OR employee_id = ? 
           OR email = ? 
           OR (? != '' AND employee_id = ?)
           OR (? != '' AND email = ?)
    ");
    $stmt->execute([
        $rawId, $rawId, $usrVariant, $empVariant, $rawId,
        $empId, $empId,
        $email, $email
    ]);

    jsonOutput(['success' => true, 'message' => 'User deactivated successfully.']);
}

// -------------------------------------------------------------
// Route: GET /api/chat (Fetch messages from MySQL)
// -------------------------------------------------------------
if ($uri === '/api/chat' && $method === 'GET') {
    if (!$pdo) jsonOutput(['success' => false, 'message' => 'Database not connected'], 503);
    $stmt = $pdo->query("SELECT * FROM chat_messages ORDER BY created_at ASC LIMIT 200");
    $rows = $stmt->fetchAll();
    $formatted = array_map('formatChatForFrontend', $rows);
    jsonOutput(['success' => true, 'count' => count($formatted), 'data' => $formatted]);
}

// -------------------------------------------------------------
// Route: POST /api/chat (Save message to MySQL)
// -------------------------------------------------------------
if ($uri === '/api/chat' && $method === 'POST') {
    if (!$pdo) jsonOutput(['success' => false, 'message' => 'Database not connected'], 503);
    $input = json_decode(file_get_contents('php://input'), true) ?: [];

    $id = !empty($input['id']) ? (string)$input['id'] : ('msg-' . time() . '-' . rand(100, 999));
    $senderId = $input['senderId'] ?? 'usr-001';
    $senderName = $input['senderName'] ?? 'FOSIS Staff';
    $senderRole = $input['senderRole'] ?? 'Field Engineer';
    $senderEmail = $input['senderEmail'] ?? '';
    $msgType = strtoupper($input['type'] ?? $input['messageType'] ?? 'TEXT');
    if (!in_array($msgType, ['TEXT', 'LOCATION', 'ATTACHMENT'])) {
        $msgType = 'TEXT';
    }
    $msgText = $input['text'] ?? $input['messageText'] ?? '';
    $lat = isset($input['latitude']) && $input['latitude'] !== null ? (float)$input['latitude'] : (isset($input['locationLatitude']) ? (float)$input['locationLatitude'] : null);
    $lng = isset($input['longitude']) && $input['longitude'] !== null ? (float)$input['longitude'] : (isset($input['locationLongitude']) ? (float)$input['locationLongitude'] : null);
    $address = $input['locationAddress'] ?? null;
    $ticketId = $input['ticketId'] ?? $input['attachedTicketId'] ?? null;
    $formTitle = $input['attachedFormTitle'] ?? null;
    $formType = $input['attachedFormType'] ?? null;
    $formStatus = $input['attachedFormStatus'] ?? null;
    $attachName = $input['attachmentName'] ?? null;
    $attachSize = isset($input['attachmentSize']) ? (string)$input['attachmentSize'] : null;

    $stmt = $pdo->prepare("
        INSERT INTO chat_messages (
            id, sender_id, sender_name, sender_role, sender_email,
            message_type, message_text, latitude, longitude, location_address,
            attached_ticket_id, attached_form_title, attached_form_type,
            attached_form_status, attachment_name, attachment_size, created_at
        ) VALUES (
            ?, ?, ?, ?, ?,
            ?, ?, ?, ?, ?,
            ?, ?, ?,
            ?, ?, ?, NOW()
        )
    ");
    $stmt->execute([
        $id, $senderId, $senderName, $senderRole, $senderEmail,
        $msgType, $msgText, $lat, $lng, $address,
        $ticketId, $formTitle, $formType,
        $formStatus, $attachName, $attachSize
    ]);

    $fetch = $pdo->prepare("SELECT * FROM chat_messages WHERE id = ?");
    $fetch->execute([$id]);
    $created = $fetch->fetch();

    jsonOutput([
        'success' => true,
        'message' => 'Message saved to database.',
        'data' => formatChatForFrontend($created)
    ], 201);
}

// -------------------------------------------------------------
// Route: GET /api/dashboard/executive-kpi
// -------------------------------------------------------------
if ($uri === '/api/dashboard/executive-kpi' && $method === 'GET') {
    if (!$pdo) jsonOutput(['success' => false, 'message' => 'Database not connected'], 503);

    $totalTickets = (int)$pdo->query("SELECT COUNT(*) FROM tickets")->fetchColumn();
    $inSlaTickets = (int)$pdo->query("SELECT COUNT(*) FROM tickets WHERE sla_status = 'MET'")->fetchColumn();
    $activeVehicles = (int)$pdo->query("SELECT COUNT(*) FROM vehicle_logs WHERE status_armada IN ('DIPINJAM', 'MENUNGGU_ACC_KEMBALI')")->fetchColumn();

    jsonOutput([
        'success' => true,
        'kpi' => [
            'totalTickets' => $totalTickets,
            'slaComplianceRate' => $totalTickets > 0 ? round(($inSlaTickets / $totalTickets) * 100, 1) : 100.0,
            'activeVehicles' => $activeVehicles,
            'systemHealth' => '100% OK'
        ]
    ]);
}

// Default 404
if (defined('IN_UNIT_TEST')) return;
jsonOutput(['success' => false, 'message' => 'Endpoint not found', 'path' => $uri], 404);
