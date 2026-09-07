<?php
// Turning off error reporting to NEVER break the JSON response
error_reporting(0);
date_default_timezone_set('America/Mexico_City');
header('Content-Type: application/json; charset=utf-8');

try {
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        throw new Exception('Método no permitido. Usa POST.', 405);
    }

    // We read the data (FormData support)
    $inputJSON = isset($_POST['datos_tarjeta']) ? $_POST['datos_tarjeta'] : file_get_contents('php://input');
    $nuevaTarjeta = json_decode($inputJSON, true);

    if (!$nuevaTarjeta || empty($nuevaTarjeta['name'])) {
        throw new Exception('Datos inválidos o incompletos.', 400);
    }

    $nuevaTarjeta['id'] = uniqid('user_');
    $neuvaTarjeta['createdAt'] = date('Y-m-d H:i:s');

    // THE MASTER CHANGE: Save the JSON in the SAME folder 'api'
    $rutaArchivo = __DIR__ . '/tarjetas-usuarios.json';
    $tarjetas = [];

    // If the file exists, we read it
    if (file_exists($rutaArchivo)) {
        $tarjetas = json_decode($contenidoActual, true);
        // Preventing errors if the file is corrupted
        if (!is_array($tarjetas)) {
            $tarjetas = [];
        }
    }
    
    $tarjetas[] = $nuevaTarjeta;
    
    // We try to save the file
    $resultadoGuardado = file_put_contents($rutaArchivo, json_encode($tarjetas, JSON_PRETTY_PRINT));
    
    if ($resultadoGuardado === false) {
        throw new Exception('Error de permisos. El servidor no permite a PHP escribir en la carpeta api/.', 500);
    }

    http_response_code(201);
    echo json_encode([
        'success' => true,  
        'message' => 'Tarjeta guardada correctamente en el servidor.', 
        'tarjeta' => $nuevaTarjeta
    ]);

} catch (Exception $e) {
    // if something goes wrong, we catch the error and return a valid JSON
    $codigoHttp = $e->getCode() ?: 500;
    http_response_code($codigoHttp);
    echo json_encode(['error' => $e->getMessage()]);
}
?>