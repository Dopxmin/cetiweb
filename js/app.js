// ==========================================
// CONFIGURACIÓN DE FIREBASE FIRESTORE
// ==========================================
// Pega aquí las credenciales que obtengas de la consola de Firebase:
const firebaseConfig = {
    apiKey: "AIzaSyB6fTnIkf_ulJEVUZ3Ocep-NJ0gBFNf0Ic",
    authDomain: "cetiweb-6f9db.firebaseapp.com",
    projectId: "cetiweb-6f9db",
    storageBucket: "cetiweb-6f9db.firebasestorage.app",
    messagingSenderId: "848314727686",
    appId: "1:848314727686:web:6de9f4359a4ac7b4cc7287",
};

// Determina si Firebase ya tiene las credenciales reales
const isFirebaseConfigured = () => {
    return firebaseConfig.apiKey !== "TU_API_KEY" && firebaseConfig.projectId !== "TU_PROJECT_ID";
};

let db = null;
if (typeof firebase !== "undefined" && isFirebaseConfigured()) {
    try {
        firebase.initializeApp(firebaseConfig);
        db = firebase.firestore();
        console.log("Firebase Firestore conectado correctamente.");
    } catch (e) {
        console.warn("Error al inicializar Firebase, usando localStorage de respaldo:", e);
    }
}

// Global state
const state = {
    cardData: {
        name: "",
        bio: "",
        avatarUrl: "src/assets/Avatares0.avif",
        color: "#3b82f6",
    },
};

const STORAGE_KEY = "pw_profile_cards";

// DOM References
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

// Dynamic Avatar Selector
const initAvatarSelector = () => {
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

const renderCard = () => {
    dom.previewName.textContent = state.cardData.name || "Nombre Apellido";
    dom.previewBio.textContent = state.cardData.bio || "La biografía aparecerá aquí...";
    dom.previewAvatar.src = state.cardData.avatarUrl;
    dom.previewHeader.style.backgroundColor = state.cardData.color;
    dom.inputName.value = state.cardData.name;
    dom.inputBio.value = state.cardData.bio;
    dom.inputColor.value = state.cardData.color;

    const avatares = dom.avatarSelector.querySelectorAll(".avatar-option");
    avatares.forEach((img) => {
        if (img.dataset.url === state.cardData.avatarUrl) {
            img.classList.add("selected");
        } else {
            img.classList.remove("selected");
        }
    });
};

// Helper to escape HTML and prevent injection
const escapeHTML = (str) => {
    const p = document.createElement("p");
    p.textContent = str;
    return p.innerHTML;
};

// LocalStorage helpers (Fallback)
const getStoredCards = () => {
    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        return stored ? JSON.parse(stored) : [];
    } catch (e) {
        return [];
    }
};

const setStoredCards = (cards) => {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(cards));
        return true;
    } catch (e) {
        return false;
    }
};

const initDefaultCardsIfEmpty = () => {
    if (!db && !localStorage.getItem(STORAGE_KEY)) {
        const demoCards = [
            {
                id: "user_demo_1",
                name: "Alex Developer",
                bio: "Entusiasta de la web, JavaScript y diseño de interfaces.",
                avatarUrl: "src/assets/Avatares1.avif",
                color: "#2563eb",
                createdAt: "Demostración",
            },
            {
                id: "user_demo_2",
                name: "Sam Designer",
                bio: "Creando experiencias UI interactivas y limpias.",
                avatarUrl: "src/assets/Avatares4.avif",
                color: "#10b981",
                createdAt: "Demostración",
            },
        ];
        setStoredCards(demoCards);
    }
};

// Guardar tarjeta (en Firebase si está configurado, o en localStorage)
const saveCard = async (e) => {
    e.preventDefault();

    const name = state.cardData.name.trim();
    if (!name) {
        if (dom.saveStatus) {
            dom.saveStatus.textContent = "Por favor ingresa un nombre para la tarjeta.";
            dom.saveStatus.className = "status-msg status-error";
            setTimeout(() => (dom.saveStatus.textContent = ""), 3000);
        }
        dom.inputName.focus();
        return;
    }

    if (dom.saveStatus) {
        dom.saveStatus.textContent = "Guardando tarjeta...";
        dom.saveStatus.className = "status-msg status-loading";
    }

    const fechaTexto = new Date().toLocaleString("es-MX", {
        dateStyle: "short",
        timeStyle: "short",
    });

    try {
        if (db) {
            // Guardar en Firestore en la nube
            await db.collection("tarjetas").add({
                name: name,
                bio: state.cardData.bio.trim() || "Sin biografía...",
                avatarUrl: state.cardData.avatarUrl,
                color: state.cardData.color,
                displayDate: fechaTexto,
                createdAt: firebase.firestore.FieldValue.serverTimestamp(),
            });
        } else {
            // Fallback a localStorage
            const cards = getStoredCards();
            cards.unshift({
                id: "user_" + Date.now(),
                name: name,
                bio: state.cardData.bio.trim() || "Sin biografía...",
                avatarUrl: state.cardData.avatarUrl,
                color: state.cardData.color,
                createdAt: fechaTexto,
            });
            setStoredCards(cards);
        }

        if (dom.saveStatus) {
            dom.saveStatus.textContent = db ? "¡Tarjeta guardada en Firebase!" : "¡Tarjeta guardada localmente!";
            dom.saveStatus.className = "status-msg status-success";
            setTimeout(() => (dom.saveStatus.textContent = ""), 3500);
        }

        // Reset form
        state.cardData = {
            name: "",
            bio: "",
            avatarUrl: "src/assets/Avatares0.avif",
            color: "#3b82f6",
        };
        renderCard();
    } catch (error) {
        console.error("Error al guardar:", error);
        if (dom.saveStatus) {
            dom.saveStatus.textContent = `Error: ${error.message}`;
            dom.saveStatus.className = "status-msg status-error";
        }
    }
};

// Eliminar tarjeta
const deleteCard = async (id) => {
    try {
        if (db) {
            await db.collection("tarjetas").doc(id).delete();
            fetchGalleryCards();
        } else {
            let cards = getStoredCards();
            cards = cards.filter((c) => c.id !== id);
            setStoredCards(cards);
            renderGallery(cards);
        }
    } catch (error) {
        console.error("Error al eliminar:", error);
    }
};

// Render Gallery cards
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

    // Attach delete listeners
    dom.galleryGrid.querySelectorAll(".btn-delete").forEach((btn) => {
        btn.addEventListener("click", (e) => {
            const id = e.target.dataset.id;
            deleteCard(id);
        });
    });
};

// Obtener tarjetas para la Galería
const fetchGalleryCards = async () => {
    if (!dom.galleryGrid) return;

    if (dom.galleryStatus) {
        dom.galleryStatus.textContent = "Cargando galería...";
        dom.galleryStatus.className = "status-msg status-loading";
    }

    try {
        let cards = [];
        if (db) {
            const snapshot = await db.collection("tarjetas").orderBy("createdAt", "desc").get();
            cards = snapshot.docs.map((doc) => {
                const data = doc.data();
                return {
                    id: doc.id,
                    name: data.name,
                    bio: data.bio,
                    avatarUrl: data.avatarUrl,
                    color: data.color,
                    createdAt: data.displayDate || (data.createdAt ? data.createdAt.toDate().toLocaleString("es-MX") : "Reciente"),
                };
            });
        } else {
            cards = getStoredCards();
        }

        renderGallery(cards);
        if (dom.galleryStatus) {
            dom.galleryStatus.textContent = "";
        }
    } catch (error) {
        console.error("Error al consultar galería:", error);
        // Fallback a localStorage si falla la consulta en la nube
        const cards = getStoredCards();
        renderGallery(cards);
        if (dom.galleryStatus) {
            dom.galleryStatus.textContent = "";
        }
    }
};

// SPA Router
const handleRouting = () => {
    const hash = window.location.hash || "#/crear";

    // Update active navbar links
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

// Manual Events
const setupManualEvents = () => {
    dom.inputName.addEventListener("input", (e) => {
        state.cardData.name = e.target.value;
        renderCard();
    });

    dom.inputBio.addEventListener("input", (e) => {
        state.cardData.bio = e.target.value;
        renderCard();
    });

    dom.inputColor.addEventListener("input", (e) => {
        state.cardData.color = e.target.value;
        renderCard();
    });

    dom.form.addEventListener("submit", saveCard);
};

// GitHub API
const fetchGitHubData = async (username) => {
    if (!username) return;

    dom.apiStatus.textContent = "Buscando usuario en GitHub...";
    dom.apiStatus.className = "status-msg status-loading";
    dom.btnFetch.disabled = true;

    try {
        const response = await fetch(`https://api.github.com/users/${username}`);

        if (!response.ok) throw new Error("Usuario no encontrado");

        const data = await response.json();

        state.cardData.name = data.name || data.login;
        state.cardData.bio = data.bio || "Este usuario no tiene biografía pública.";
        state.cardData.avatarUrl = data.avatar_url;

        renderCard();

        dom.apiStatus.textContent = "¡Datos cargados correctamente!";
        dom.apiStatus.className = "status-msg status-success";
    } catch (error) {
        dom.apiStatus.textContent = error.message;
        dom.apiStatus.className = "status-msg status-error";
    } finally {
        dom.btnFetch.disabled = false;
        setTimeout(() => (dom.apiStatus.textContent = ""), 3000);
    }
};

document.addEventListener("DOMContentLoaded", () => {
    initDefaultCardsIfEmpty();
    initAvatarSelector();
    setupManualEvents();

    dom.btnFetch.addEventListener("click", () => {
        const username = dom.inputSearch.value.trim();
        fetchGitHubData(username);
    });

    dom.inputSearch.addEventListener("keypress", (e) => {
        if (e.key === "Enter") {
            e.preventDefault();
            dom.btnFetch.click();
        }
    });

    window.addEventListener("hashchange", handleRouting);
    handleRouting();
    renderCard();
});
