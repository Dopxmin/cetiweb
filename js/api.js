/**
 * API de Gestión de Tarjetas (Reemplazo JavaScript de api/index.php)
 * Diseñado para despliegue en Cloudflare Pages sin necesidad de servidor PHP.
 *
 * Implementa las mismas funciones y estructura que el archivo PHP original:
 * - responder(statusCode, payload)
 * - responderExito(mensaje, datos)
 * - responderError(mensaje, statusCode)
 * - leerTarjetas()
 * - guardarTarjetas(tarjetas)
 * - accionCrearTarjeta(datosTarjeta)
 * - accionListarTarjetas()
 * - accionEliminarTarjeta(id)
 * - router(action, params)
 */

(function (global) {
    "use strict";

    // Clave de almacenamiento en localStorage
    const STORAGE_KEY = "pw_tarjetas_data";

    // Tarjetas por defecto (semilla inicial)
    const TARJETAS_POR_DEFECTO = [
        {
            id: "user_demo_1",
            name: "AsDev",
            bio: "Entusiasta de la web, JavaScript y diseño de interfaces.",
            avatarUrl: "src/assets/Avatares1.avif",
            color: "#2563eb",
            createdAt: "2026-09-06 18:30:00",
            usuario_id: null,
        },
        {
            id: "user_demo_2",
            name: "Dopamin",
            bio: "Creando experiencias UI interactivas y limpias.",
            avatarUrl: "src/assets/Avatares4.avif",
            color: "#10b981",
            createdAt: "2026-09-06 19:15:00",
            usuario_id: null,
        },
    ];

    // ========================================================
    // Utilidades de respuesta (Equivalentes a las funciones PHP)
    // ========================================================

    function responder(statusCode, payload) {
        return {
            statusCode: statusCode,
            payload: payload,
            toResponse: function () {
                const bodyText = JSON.stringify(payload);
                if (typeof Response !== "undefined") {
                    return new Response(bodyText, {
                        status: statusCode,
                        statusText: statusCode === 200 ? "OK" : statusCode === 201 ? "Created" : "Error",
                        headers: {
                            "Content-Type": "application/json; charset=utf-8",
                        },
                    });
                }
                // Objeto fallback tipo Response para entornos sin Web API Response
                return {
                    status: statusCode,
                    ok: statusCode >= 200 && statusCode < 300,
                    text: async () => bodyText,
                    json: async () => payload,
                };
            },
        };
    }

    function responderExito(mensaje, datos = null) {
        return responder(200, {
            success: true,
            message: mensaje,
            data: datos,
        });
    }

    function responderError(mensaje, statusCode = 400) {
        return responder(statusCode, {
            success: false,
            error: mensaje,
        });
    }

    // ========================================================
    // Persistencia y Manejo de Datos (leerTarjetas / guardarTarjetas)
    // ========================================================

    function leerTarjetas() {
        try {
            if (typeof localStorage !== "undefined") {
                const stored = localStorage.getItem(STORAGE_KEY);
                if (!stored) {
                    guardarTarjetas(TARJETAS_POR_DEFECTO);
                    return [...TARJETAS_POR_DEFECTO];
                }
                const parsed = JSON.parse(stored);
                if (Array.isArray(parsed)) {
                    return parsed;
                }
            }
        } catch (e) {
            console.warn("Advertencia al leer localStorage:", e);
        }
        return [...TARJETAS_POR_DEFECTO];
    }

    function guardarTarjetas(tarjetas) {
        try {
            if (typeof localStorage !== "undefined" && Array.isArray(tarjetas)) {
                localStorage.setItem(STORAGE_KEY, JSON.stringify(tarjetas));
                return true;
            }
        } catch (e) {
            console.error("Error al escribir en localStorage:", e);
            return false;
        }
        return false;
    }

    function generarIdUnico(prefijo = "user_") {
        return (
            prefijo +
            Date.now().toString(36) +
            "_" +
            Math.random().toString(36).substring(2, 7)
        );
    }

    function formatearFecha() {
        const ahora = new Date();
        const y = ahora.getFullYear();
        const m = String(ahora.getMonth() + 1).padStart(2, "0");
        const d = String(ahora.getDate()).padStart(2, "0");
        const h = String(ahora.getHours()).padStart(2, "0");
        const min = String(ahora.getMinutes()).padStart(2, "0");
        const s = String(ahora.getSeconds()).padStart(2, "0");
        return `${y}-${m}-${d} ${h}:${min}:${s}`;
    }

    // ========================================================
    // Acciones del Backend (Equivalente exacto al PHP)
    // ========================================================

    /**
     * Equivalente a accionCrearTarjeta en PHP
     * Valida datos, genera ID y fecha, guarda en persistencia y retorna respuesta.
     */
    function accionCrearTarjeta(datosTarjeta, metodo = "POST") {
        if (metodo && metodo.toUpperCase() !== "POST") {
            return responderError("Método no permitido. Usa POST.", 405);
        }

        let tarjeta = datosTarjeta;
        if (typeof tarjeta === "string") {
            try {
                tarjeta = JSON.parse(tarjeta);
            } catch (e) {
                return responderError("Datos inválidos o incompletos.", 400);
            }
        }

        if (!tarjeta || !tarjeta.name || !tarjeta.name.trim()) {
            return responderError("Datos inválidos o incompletos.", 400);
        }

        const nuevaTarjeta = {
            id: generarIdUnico("user_"),
            name: tarjeta.name.trim(),
            bio: (tarjeta.bio || "").trim() || "Sin biografía...",
            avatarUrl: tarjeta.avatarUrl || "src/assets/Avatares0.avif",
            color: tarjeta.color || "#3b82f6",
            createdAt: formatearFecha(),
            // Campo reservado para cuando exista autenticación
            usuario_id: tarjeta.usuario_id ?? null,
        };

        const tarjetas = leerTarjetas();
        tarjetas.unshift(nuevaTarjeta);

        if (guardarTarjetas(tarjetas) === false) {
            return responderError(
                "Error de permisos o almacenamiento. No fue posible guardar la tarjeta.",
                500
            );
        }

        return responderExito(
            "Tarjeta guardada correctamente en el servidor.",
            nuevaTarjeta
        );
    }

    /**
     * Equivalente a accionListarTarjetas en PHP
     * Obtiene y retorna la lista de tarjetas.
     */
    function accionListarTarjetas(metodo = "GET") {
        if (metodo && metodo.toUpperCase() !== "GET") {
            return responderError("Método no permitido. Usa GET.", 405);
        }

        const tarjetas = leerTarjetas();
        return responderExito("Tarjetas obtenidas correctamente.", tarjetas);
    }

    /**
     * Equivalente a accionEliminarTarjeta (complemento necesario para la app)
     */
    function accionEliminarTarjeta(id, metodo = "POST") {
        if (!id) {
            return responderError("ID de tarjeta no especificado.", 400);
        }

        let tarjetas = leerTarjetas();
        const longitudPrevia = tarjetas.length;
        tarjetas = tarjetas.filter((t) => t.id !== id);

        if (tarjetas.length === longitudPrevia) {
            return responderError("Tarjeta no encontrada.", 404);
        }

        if (guardarTarjetas(tarjetas) === false) {
            return responderError("Error al guardar cambios tras eliminar.", 500);
        }

        return responderExito("Tarjeta eliminada correctamente.", { id });
    }

    // ========================================================
    // Router / Despachador de Acciones
    // ========================================================

    function router(action, params = {}, method = "GET") {
        switch (action) {
            case "crear_tarjeta":
                return accionCrearTarjeta(
                    params.datos_tarjeta || params.tarjeta || params,
                    method
                );

            case "listar_tarjetas":
                return accionListarTarjetas(method);

            case "eliminar_tarjeta":
                return accionEliminarTarjeta(params.id, method);

            default:
                return responderError(
                    "Acción no reconocida o no especificada.",
                    404
                );
        }
    }

    // ========================================================
    // Controlador de Peticiones Fetch para simulación HTTP
    // ========================================================

    async function fetchHandler(resource, init = {}) {
        const method = (init.method || "GET").toUpperCase();
        let action = null;
        let params = {};

        // Extraer action de la URL (query string)
        const urlString = typeof resource === "string" ? resource : resource.url;
        if (urlString && urlString.includes("?")) {
            const queryString = urlString.split("?")[1];
            const searchParams = new URLSearchParams(queryString);
            if (searchParams.has("action")) {
                action = searchParams.get("action");
            }
            for (const [key, value] of searchParams.entries()) {
                params[key] = value;
            }
        }

        // Extraer parámetros del body si existe
        if (init.body) {
            if (init.body instanceof FormData) {
                if (init.body.has("action")) {
                    action = init.body.get("action");
                }
                if (init.body.has("datos_tarjeta")) {
                    params.datos_tarjeta = init.body.get("datos_tarjeta");
                }
                if (init.body.has("id")) {
                    params.id = init.body.get("id");
                }
            } else if (typeof init.body === "string") {
                try {
                    const parsed = JSON.parse(init.body);
                    if (parsed.action) action = parsed.action;
                    Object.assign(params, parsed);
                } catch (e) {
                    params.raw = init.body;
                }
            }
        }

        const respuesta = router(action, params, method);
        return respuesta.toResponse();
    }

    // Objeto expuesto públicamente
    const TarjetaAPI = {
        responder,
        responderExito,
        responderError,
        leerTarjetas,
        guardarTarjetas,
        accionCrearTarjeta,
        accionListarTarjetas,
        accionEliminarTarjeta,
        router,
        fetchHandler,
    };

    // ========================================================
    // Interceptor de fetch (window y globalThis)
    // Permite que llamadas como fetch('./api/index.js?action=...')
    // o fetch('./api/index.php?action=...') funcionen de inmediato
    // en Cloudflare Pages sin servidor ni errores 404/405.
    // ========================================================
    const targetScope =
        typeof window !== "undefined"
            ? window
            : typeof globalThis !== "undefined"
              ? globalThis
              : global;

    if (typeof targetScope.fetch === "function") {
        const originalFetch = targetScope.fetch.bind(targetScope);
        const patchedFetch = async function (resource, init) {
            const urlString =
                typeof resource === "string" ? resource : resource ? resource.url : "";
            if (
                urlString &&
                (urlString.includes("api/index.js") ||
                    urlString.includes("api/index.php") ||
                    urlString.includes("api/?action=") ||
                    urlString.includes("./api/?action="))
            ) {
                return fetchHandler(resource, init);
            }
            return originalFetch(resource, init);
        };

        targetScope.fetch = patchedFetch;
        if (typeof window !== "undefined") {
            window.fetch = patchedFetch;
        }
        if (typeof globalThis !== "undefined") {
            globalThis.fetch = patchedFetch;
        }
    }

    global.TarjetaAPI = TarjetaAPI;
})(typeof window !== "undefined" ? window : globalThis);
