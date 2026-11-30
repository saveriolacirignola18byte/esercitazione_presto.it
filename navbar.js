const navbar = document.getElementById("barraNavigazione");

if (navbar === null) {
    throw new Error("Impossibile inizializzare la navigazione: elemento #barraNavigazione non trovato.");
}

function updateNavbarStyle() {
    navbar.classList.toggle("is-scrolled", window.scrollY > 24);
}

window.addEventListener("scroll", updateNavbarStyle, { passive: true });
updateNavbarStyle();