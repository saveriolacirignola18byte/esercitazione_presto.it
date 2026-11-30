const counterElements = document.querySelectorAll("[data-counter]");
const counterStatus = document.getElementById("statoContatori");
const statsSection = document.querySelector(".stats-section");

if (counterElements.length === 0 || counterStatus === null || statsSection === null) {
    throw new Error("Impossibile inizializzare le statistiche: elementi dei contatori non trovati.");
}

let counterTotals = null;
let countersStarted = false;

function animateCounter(element, target) {
    const duration = 1200;
    const startTime = performance.now();

    function updateCounter(currentTime) {
        const progress = Math.min((currentTime - startTime) / duration, 1);
        element.textContent = Math.floor(target * progress).toLocaleString("it-IT");

        if (progress < 1) {
            requestAnimationFrame(updateCounter);
        }
    }

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        element.textContent = target.toLocaleString("it-IT");
        return;
    }

    requestAnimationFrame(updateCounter);
}

// Avvia i contatori una sola volta, quando la sezione è visibile
function startCountersIfVisible() {
    if (counterTotals === null || countersStarted) {
        return;
    }

    const distanceFromTop = statsSection.getBoundingClientRect().top;

    if (distanceFromTop < window.innerHeight) {
        countersStarted = true;
        counterElements.forEach((element) => {
            animateCounter(element, counterTotals[element.dataset.counter]);
        });
    }
}

async function loadCounters() {
    try {
        const listings = await window.PrestoData.getListings();
        const categories = new Set(listings.map((listing) => listing.category)).size;
        const listingsForSale = listings.filter((listing) => listing.type === "sell").length;
        const totals = {
            total: listings.length,
            categories,
            sell: listingsForSale
        };

        counterElements.forEach((element) => {
            if (typeof totals[element.dataset.counter] !== "number") {
                throw new Error(`Contatore "${element.dataset.counter}" non riconosciuto.`);
            }
        });

        counterTotals = totals;
        counterStatus.classList.add("d-none");
        startCountersIfVisible();
    } catch (error) {
        console.error("Errore durante il caricamento delle statistiche:", error);
        counterStatus.classList.replace("alert-info", "alert-danger");
        counterStatus.textContent = "Le statistiche non sono disponibili. Avvia il progetto con Live Server e riprova.";
    }
}

window.addEventListener("scroll", startCountersIfVisible, { passive: true });
loadCounters();