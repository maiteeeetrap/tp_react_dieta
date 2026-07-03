<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET, POST, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

// Responder con éxito si el navegador hace una verificación previa (OPTIONS)
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

include('config.php');
$method = $_SERVER['REQUEST_METHOD'];
$con = getDBCon();

// Truco inteligente: leemos si viene como ?tabla= o si viene al final de la URL como /ejercicios
$tabla = isset($_GET['tabla']) ? $_GET['tabla'] : '';

if (empty($tabla)) {
    // Si tu React llama a api.php/ejercicios, esto rescata la palabra del final
    $path = explode('api.php', $_SERVER['REQUEST_URI']);
    if (isset($path[1])) {
        $tabla = trim($path[1], '/');
    }
}

// Quitamos cualquier parámetro extra por las dudas
if (strpos($tabla, '?') !== false) {
    $tabla = explode('?', $tabla)[0];
}

if ($tabla !== 'ejercicios' && $tabla !== 'dieta') {
    http_response_code(400);
    echo json_encode(["error" => "Tabla inválida ('$tabla'). Debe ser 'ejercicios' o 'dieta'."]);
    exit;
}

// --------------------------------------------------------
// 1. OBTENER DATOS (GET)
// --------------------------------------------------------
if ($method === 'GET') {
    try {
        $sql = "SELECT * FROM $tabla";
        $result = mysqli_query($con, $sql);
        $resultados = $result->fetch_all(MYSQLI_ASSOC);
        echo json_encode($resultados);
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(["error" => "Error al obtener datos: " . $e->getMessage()]);
    }
}

// --------------------------------------------------------
// 2. INSERTAR DATOS (POST)
// --------------------------------------------------------
if ($method === 'POST') {
    $data = json_decode(file_get_contents("php://input"), true);
    
    if ($tabla === 'ejercicios') {
        if (!empty($data['nombre'])) {
            // Si tu React no tiene el campo "musculo", le inventamos uno para que no falle
            $series = isset($data['series']) ? intval($data['series']) : 3;
            $repeticiones = isset($data['repeticiones']) ? intval($data['repeticiones']) : 10;
            $musculo = !empty($data['musculo']) ? $data['musculo'] : 'General';

            $sql = "INSERT INTO ejercicios (nombre, series, repeticiones, musculo) VALUES (?, ?, ?, ?)";
            $stmt = mysqli_prepare($con, $sql);
            mysqli_stmt_bind_param($stmt, "siis", $data['nombre'], $series, $repeticiones, $musculo);
            mysqli_stmt_execute($stmt);
            
            http_response_code(201);
            echo json_encode(["mensaje" => "Ejercicio guardado con éxito"]);
        } else {
            http_response_code(400);
            echo json_encode(["error" => "El campo 'nombre' es obligatorio para el ejercicio"]);
        }
    } 
    
    if ($tabla === 'dieta') {
        if (!empty($data['nombre'])) {
            // Si tu React no tiene el campo "momento", le ponemos 'General' para que guarde igual
            $calorias = isset($data['calorias']) ? intval($data['calorias']) : 0;
            $proteinas = isset($data['proteinas']) ? intval($data['proteinas']) : 0;
            $momento = !empty($data['momento']) ? $data['momento'] : 'General';

            $sql = "INSERT INTO dieta (nombre, calorias, proteinas, momento) VALUES (?, ?, ?, ?)";
            $stmt = mysqli_prepare($con, $sql);
            mysqli_stmt_bind_param($stmt, "siis", $data['nombre'], $calorias, $proteinas, $momento);
            mysqli_stmt_execute($stmt);
            
            http_response_code(201);
            echo json_encode(["mensaje" => "Comida guardada con éxito"]);
        } else {
            http_response_code(400);
            echo json_encode(["error" => "El campo 'nombre' es obligatorio para la comida"]);
        }
    }
}

// --------------------------------------------------------
// 3. ELIMINAR DATOS (DELETE)
// --------------------------------------------------------
if ($method === 'DELETE') {
    $id = isset($_GET['id']) ? intval($_GET['id']) : 0;
    
    if ($id > 0) {
        $sql = "DELETE FROM $tabla WHERE id = ?";
        $stmt = mysqli_prepare($con, $sql);
        mysqli_stmt_bind_param($stmt, "i", $id);
        mysqli_stmt_execute($stmt);
        echo json_encode(["mensaje" => "Registro eliminado con éxito"]);
    } else {
        http_response_code(400);
        echo json_encode(["error" => "Falta especificar un ID válido para eliminar"]);
    }
}
?>