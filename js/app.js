// Global state
const state = {
    cardData: {
        name: "",
        bio: "",
        avatarUrl: "src/assets/Avatares0.avif",
        color: "#3b82f6",
    },
};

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
    dom.previewBio.textContent = state.cardData.bio || "La biografia aparecerá aquí...";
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

// Manual Evetns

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

    dom.form.addEventListener("submit", (e) => {
        e.preventDefault();
    });
};

// Github API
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
    initAvatarSelector(); // Inicializamos la cuadrícula de imágentes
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
    renderCard();
});
