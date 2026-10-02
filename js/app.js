/**
 * Aplicación de Gestión y Generador de Perfiles (SPA)
 * Conectada al backend en JavaScript compatible con Cloudflare Pages.
 */

// Endpoint de la API (archivo JavaScript que reemplaza el index.php original)
const API_ENDPOINT = "./api/index.js";

// Estado global de la tarjeta en edición
const state = {
    cardData: {
        name: "",
        bio: "",
        avatarUrl: "src/assets/Avatares0.avif",
        color: "#3b82f6",
    },
};

// Referencias centralizadas al DOM
const dom = {
    inputName: document.getElementById("input-name"),
    inputBio: document.getElementById("input-bio"),
    inputColor: document.getElementById("input-color"),
    inputSearch: document.getElementById("github-search"),
    btnFetch: document.getElementById("btn-fetch"),
    apiStatus: document.getElementById("api-status"),
    form: document.getElementById("profile-form"),
    avatarSelector: document.getElementById("avatar-selector"),
    previewName: document.getElementById("name-preview"),
    previewBio: document.getElementById("bio-preview"),
    previewAvatar: document.getElementById("avatar-preview"),
    previewHeader: document.getElementById("preview-header"),
    viewCreate: document.getElementById("view-create"),
    viewGaleria: document.getElementById("view-galeria"),
    galleryGrid: document.getElementById("gallery-grid"),
    galleryStatus: document.getElementById("gallery-status"),
    saveStatus: document.getElementById("save-status"),
    navLinks: document.querySelectorAll(".nav-link"),
};

// ========================================================
// Selector Dinámico de Avatares
// ========================================================
const initAvatarSelector = () => {
    if (!dom.avatarSelector) return;
    dom.avatarSelector.innerHTML = "";
    const totalAvatares = 12;

    for (let i = 0; i < totalAvatares; i++) {
        const rutaImagen = `src/assets/Avatares${i}.avif`;
        const img = document.createElement("img");
        img.src = rutaImagen;
        img.alt = `Avatar ${i}`;
        img.className = "avatar-option";
        img.dataset.url = rutaImagen;

        img.addEventListener("click", () => {
            state.cardData.avatarUrl = rutaImagen;
            renderCard();
        });

        dom.avatarSelector.appendChild(img);
    }
};

// ========================================================
// Renderizado y Sincronización de la Previsualización
// ========================================================
const renderCard = () => {
    if (dom.previewName) {
        dom.previewName.textContent = state.cardData.name || "Nombre Apellido";
    }
    if (dom.previewBio) {
        dom.previewBio.textContent =
            state.cardData.bio || "La biografía aparecerá aquí...";
    }
    if (dom.previewAvatar) {
        dom.previewAvatar.src = state.cardData.avatarUrl;
    }
    if (dom.previewHeader) {
        dom.previewHeader.style.backgroundColor = state.cardData.color;
    }
    if (dom.inputName) dom.inputName.value = state.cardData.name;
    if (dom.inputBio) dom.inputBio.value = state.cardData.bio;
    if (dom.inputColor) dom.inputColor.value = state.cardData.color;

    if (dom.avatarSelector) {
        const avatares = dom.avatarSelector.querySelectorAll(".avatar-option");
        avatares.forEach((img) => {
            if (img.dataset.url === state.cardData.avatarUrl) {
                img.classList.add("selected");
            } else {
                img.classList.remove("selected");
            }
        });
    }
};

// Sanitización para prevenir inyecciones HTML
const escapeHTML = (str) => {
    if (str === null || str === undefined) return "";
    const p = document.createElement("p");
    p.textContent = String(str);
    return p.innerHTML;
};

// ========================================================
// Operaciones con el Servidor / API (Reemplazo JS de PHP)
// ========================================================

/**
 * Guarda la tarjeta en el servidor mediante el endpoint de la API
 */
const saveCardToServer = async (e) => {
    if (e && typeof e.preventDefault === "function") {
        e.preventDefault();
    }

    const name = state.cardData.name.trim();
    if (!name) {
        if (dom.saveStatus) {
            dom.saveStatus.textContent =
                "Por favor ingresa un nombre para la tarjeta.";
            dom.saveStatus.className = "status-msg status-error";
            setTimeout(() => {
                if (dom.saveStatus) dom.saveStatus.textContent = "";
            }, 3000);
        }
        if (dom.inputName) dom.inputName.focus();
        return;
    }

    const btnSubmit = dom.form ? dom.form.querySelector('button[type="submit"]') : null;
    const textoOriginal = btnSubmit ? btnSubmit.textContent : "Guardar Tarjeta";

    if (btnSubmit) {
        btnSubmit.textContent = "Guardando...";
        btnSubmit.disabled = true;
    }

    if (dom.saveStatus) {
        dom.saveStatus.textContent = "Guardando tarjeta en el servidor...";
        dom.saveStatus.className = "status-msg status-loading";
    }

    try {
        const formData = new FormData();
        formData.append("datos_tarjeta", JSON.stringify(state.cardData));

        const response = await fetch(`${API_ENDPOINT}?action=crear_tarjeta`, {
            method: "POST",
            body: formData,
        });

        const textoCrudo = await response.text();
        let result;
        try {
            result = JSON.parse(textoCrudo);
        } catch (parseError) {
            throw new Error("Respuesta inválida del servidor: " + textoCrudo);
        }

        if (!response.ok || !result.success) {
            throw new Error(result.error || "El servidor rechazó la petición.");
        }

        // Éxito: notificar al usuario
        if (dom.saveStatus) {
            dom.saveStatus.textContent = `¡${result.message || "Tarjeta guardada correctamente"}!`;
            dom.saveStatus.className = "status-msg status-success";
            setTimeout(() => {
                if (dom.saveStatus) dom.saveStatus.textContent = "";
            }, 3500);
        }

        // Reiniciar formulario y vista previa
        state.cardData = {
            name: "",
            bio: "",
            avatarUrl: "src/assets/Avatares0.avif",
            color: "#3b82f6",
        };
        renderCard();
    } catch (error) {
        console.error("Error al guardar tarjeta:", error);
        if (dom.saveStatus) {
            dom.saveStatus.textContent = `Error: ${error.message}`;
            dom.saveStatus.className = "status-msg status-error";
        }
    } finally {
        if (btnSubmit) {
            btnSubmit.textContent = textoOriginal;
            btnSubmit.disabled = false;
        }
    }
};

/**
 * Consulta la lista de tarjetas al servidor y las muestra en la Galería
 */
const fetchGalleryCards = async () => {
    if (!dom.galleryGrid) return;

    if (dom.galleryStatus) {
        dom.galleryStatus.textContent = "Cargando galería...";
        dom.galleryStatus.className = "status-msg status-loading";
    }

    try {
        const response = await fetch(`${API_ENDPOINT}?action=listar_tarjetas`, {
            method: "GET",
        });

        const textoCrudo = await response.text();
        let result;
        try {
            result = JSON.parse(textoCrudo);
        } catch (parseError) {
            throw new Error("Respuesta inválida del servidor: " + textoCrudo);
        }

        if (!response.ok || !result.success) {
            throw new Error(result.error || "Error al obtener las tarjetas.");
        }

        renderGallery(result.data || []);

        if (dom.galleryStatus) {
            dom.galleryStatus.textContent = "";
        }
    } catch (error) {
        console.error("Error al consultar la galería:", error);
        if (dom.galleryStatus) {
            dom.galleryStatus.textContent = `Error al cargar la galería: ${error.message}`;
            dom.galleryStatus.className = "status-msg status-error";
        }
    }
};

/**
 * Elimina una tarjeta por ID mediante el servidor
 */
const deleteCard = async (id) => {
    if (!id) return;

    try {
        const formData = new FormData();
        formData.append("id", id);

        const response = await fetch(`${API_ENDPOINT}?action=eliminar_tarjeta`, {
            method: "POST",
            body: formData,
        });

        const result = await response.json();
        if (!response.ok || !result.success) {
            throw new Error(result.error || "No se pudo eliminar la tarjeta.");
        }

        await fetchGalleryCards();
    } catch (error) {
        console.error("Error al eliminar tarjeta:", error);
        alert("Error al eliminar la tarjeta: " + error.message);
    }
};

/**
 * Renderiza las tarjetas recibidas en el contenedor de Galería
 */
const renderGallery = (cards) => {
    if (!dom.galleryGrid) return;
    dom.galleryGrid.innerHTML = "";

    if (!cards || cards.length === 0) {
        dom.galleryGrid.innerHTML = `
            <p class="gallery-empty">
                No hay perfiles guardados todavía. ¡Ve a <strong>Crear Perfil</strong> para agregar uno!
            </p>
        `;
        return;
    }

    cards.forEach((card) => {
        const article = document.createElement("article");
        article.className = "card";
        article.innerHTML = `
            <div class="card-header" style="background-color: ${escapeHTML(card.color || "#3b82f6")}"></div>
            <img src="${escapeHTML(card.avatarUrl || "src/assets/Avatares0.avif")}" alt="Avatar" class="avatar" />
            <div class="card-body">
                <h3 class="card-name">${escapeHTML(card.name || "Sin nombre")}</h3>
                <p class="card-bio">${escapeHTML(card.bio || "Sin biografía...")}</p>
                ${card.createdAt ? `<small class="card-date">Creado: ${escapeHTML(card.createdAt)}</small>` : ""}
                <button type="button" class="btn-delete" data-id="${escapeHTML(card.id)}">Eliminar</button>
            </div>
        `;
        dom.galleryGrid.appendChild(article);
    });

    // Enlazar eventos de eliminación
    dom.galleryGrid.querySelectorAll(".btn-delete").forEach((btn) => {
        btn.addEventListener("click", (e) => {
            const id = e.target.dataset.id;
            deleteCard(id);
        });
    });
};

// ========================================================
// Enrutador de SPA (Vistas)
// ========================================================
const handleRouting = () => {
    const hash = window.location.hash || "#/crear";

    // Actualizar enlaces de navegación activos
    dom.navLinks.forEach((link) => {
        if (link.getAttribute("href") === hash) {
            link.classList.add("active");
        } else {
            link.classList.remove("active");
        }
    });

    if (hash === "#/galeria") {
        if (dom.viewCreate) dom.viewCreate.classList.remove("active");
        if (dom.viewGaleria) dom.viewGaleria.classList.add("active");
        fetchGalleryCards();
    } else {
        if (dom.viewGaleria) dom.viewGaleria.classList.remove("active");
        if (dom.viewCreate) dom.viewCreate.classList.add("active");
    }
};

// ========================================================
// Eventos Manuales de Entradas del Formulario
// ========================================================
const setupManualEvents = () => {
    if (dom.inputName) {
        dom.inputName.addEventListener("input", (e) => {
            state.cardData.name = e.target.value;
            renderCard();
        });
    }

    if (dom.inputBio) {
        dom.inputBio.addEventListener("input", (e) => {
            state.cardData.bio = e.target.value;
            renderCard();
        });
    }

    if (dom.inputColor) {
        dom.inputColor.addEventListener("input", (e) => {
            state.cardData.color = e.target.value;
            renderCard();
        });
    }

    if (dom.form) {
        dom.form.addEventListener("submit", saveCardToServer);
    }
};

// ========================================================
// Integración con API Pública de GitHub
// ========================================================
const fetchGitHubData = async (username) => {
    if (!username) return;

    if (dom.apiStatus) {
        dom.apiStatus.textContent = "Buscando usuario en GitHub...";
        dom.apiStatus.className = "status-msg status-loading";
    }
    if (dom.btnFetch) dom.btnFetch.disabled = true;

    try {
        const response = await fetch(`https://api.github.com/users/${encodeURIComponent(username)}`);

        if (!response.ok) {
            if (response.status === 404) throw new Error("Usuario no encontrado en GitHub.");
            throw new Error(`Error ${response.status}: no fue posible obtener los datos.`);
        }

        const data = await response.json();

        state.cardData.name = data.name || data.login || "";
        state.cardData.bio = data.bio || "Este usuario no tiene biografía pública.";
        if (data.avatar_url) {
            state.cardData.avatarUrl = data.avatar_url;
        }

        renderCard();

        if (dom.apiStatus) {
            dom.apiStatus.textContent = "¡Datos cargados correctamente desde GitHub!";
            dom.apiStatus.className = "status-msg status-success";
        }
    } catch (error) {
        if (dom.apiStatus) {
            dom.apiStatus.textContent = error.message;
            dom.apiStatus.className = "status-msg status-error";
        }
    } finally {
        if (dom.btnFetch) dom.btnFetch.disabled = false;
        setTimeout(() => {
            if (dom.apiStatus) dom.apiStatus.textContent = "";
        }, 3500);
    }
};

// ========================================================
// Inicialización General al Cargar el DOM
// ========================================================
document.addEventListener("DOMContentLoaded", () => {
    initAvatarSelector();
    setupManualEvents();

    if (dom.btnFetch) {
        dom.btnFetch.addEventListener("click", () => {
            const username = dom.inputSearch ? dom.inputSearch.value.trim() : "";
            fetchGitHubData(username);
        });
    }

    if (dom.inputSearch) {
        dom.inputSearch.addEventListener("keypress", (e) => {
            if (e.key === "Enter") {
                e.preventDefault();
                if (dom.btnFetch) dom.btnFetch.click();
            }
        });
    }

    window.addEventListener("hashchange", handleRouting);
    handleRouting();
    renderCard();
});
