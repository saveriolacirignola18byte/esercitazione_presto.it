const searchInput = document.getElementById("campoRicerca");
const categoryList = document.getElementById("elencoCategorie");
const priceSlider = document.getElementById("sliderPrezzo");
const priceOutput = document.getElementById("prezzoMassimo");
const resetButton = document.getElementById("bottoneReset");
const resultsCount = document.getElementById("numeroRisultati");
const noResultsMessage = document.getElementById("messaggioNessunRisultato");
const listingsContainer = document.getElementById("elencoAnnunci");
const loadingMessage = document.getElementById("statoAnnunci");
const filterForm = document.getElementById("formFiltri");

const requiredElements = [
    searchInput,
    categoryList,
    priceSlider,
    priceOutput,
    resetButton,
    resultsCount,
    noResultsMessage,
    listingsContainer,
    loadingMessage,
    filterForm
];

if (requiredElements.some((element) => element === null)) {
    throw new Error("Impossibile inizializzare i filtri: manca un elemento richiesto in annunci.html.");
}

const currencyFormatter = new Intl.NumberFormat("it-IT", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: 2
});

let listings = [];
let maximumPrice = 0;

// Crea un elemento con classi e testo (scritta una volta, usata ovunque)
function buildElement(tag, className, text) {
    const element = document.createElement(tag);
    element.className = className;

    if (text !== undefined) {
        element.textContent = text;
    }

    return element;
}

function renderCategories() {
    const categories = [...new Set(listings.map((listing) => listing.category))].sort();

    categoryList.replaceChildren();

    categories.forEach((category, index) => {
        const wrapper = buildElement("div", "form-check");
        const checkbox = buildElement("input", "form-check-input");
        checkbox.type = "checkbox";
        checkbox.value = category;
        checkbox.id = `category-${index}`;
        checkbox.addEventListener("change", renderListings);

        const label = buildElement("label", "form-check-label", category);
        label.htmlFor = checkbox.id;

        wrapper.append(checkbox, label);
        categoryList.append(wrapper);
    });
}

function createListingCard(listing) {
    const isForSale = listing.type === "sell";

    const item = buildElement("li", "col-12 col-md-6");
    const card = buildElement("article", "card h-100");
    const cardBody = buildElement("div", "card-body d-flex flex-column");
    const badge = buildElement(
        "span",
        `badge rounded-pill align-self-start mb-2 ${isForSale ? "label-sell" : "label-seeking"}`,
        isForSale ? "In vendita" : "Cerco"
    );
    const title = buildElement("h2", "h5 card-title", listing.name);
    const category = buildElement("p", "text-muted mb-2", listing.category);
    const price = buildElement("p", "price mt-auto mb-0", currencyFormatter.format(listing.price));

    cardBody.append(badge, title, category, price);
    card.append(cardBody);
    item.append(card);

    return item;
}

function renderListings() {
    const searchTerm = searchInput.value.trim().toLocaleLowerCase("it-IT");
    const selectedCategories = [...categoryList.querySelectorAll("input:checked")]
        .map((checkbox) => checkbox.value);
    const priceLimit = Number(priceSlider.value);

    const filteredListings = listings.filter((listing) => {
        const matchesSearch = listing.name.toLocaleLowerCase("it-IT").includes(searchTerm);
        const matchesCategory = selectedCategories.length === 0
            || selectedCategories.includes(listing.category);
        const matchesPrice = listing.price <= priceLimit;

        return matchesSearch && matchesCategory && matchesPrice;
    });

    listingsContainer.replaceChildren(...filteredListings.map(createListingCard));
    resultsCount.textContent = `${filteredListings.length} ${filteredListings.length === 1 ? "annuncio trovato" : "annunci trovati"}`;
    noResultsMessage.classList.toggle("d-none", filteredListings.length !== 0);
    priceOutput.value = currencyFormatter.format(priceLimit);
}

async function loadListings() {
    try {
        listings = await window.PrestoData.getListings();
        maximumPrice = Math.ceil(Math.max(0, ...listings.map((listing) => listing.price)));

        priceSlider.max = String(maximumPrice);
        priceSlider.value = String(maximumPrice);
        priceOutput.value = currencyFormatter.format(maximumPrice);

        renderCategories();
        renderListings();
        loadingMessage.classList.add("d-none");
    } catch (error) {
        console.error("Errore durante il caricamento degli annunci:", error);
        loadingMessage.classList.replace("alert-info", "alert-danger");
        loadingMessage.textContent = "Non è stato possibile caricare gli annunci. Avvia il progetto con Live Server e riprova.";
    }
}

searchInput.addEventListener("input", renderListings);
priceSlider.addEventListener("input", renderListings);
filterForm.addEventListener("submit", (event) => {
    event.preventDefault();
    renderListings();
});
resetButton.addEventListener("click", () => {
    searchInput.value = "";
    categoryList.querySelectorAll("input:checked").forEach((checkbox) => {
        checkbox.checked = false;
    });
    priceSlider.value = String(maximumPrice);
    renderListings();
});

loadListings();