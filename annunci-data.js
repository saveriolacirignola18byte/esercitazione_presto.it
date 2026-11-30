window.PrestoData = {
    async getListings() {
        const response = await fetch("annunci.json");

        if (!response.ok) {
            throw new Error(`Caricamento annunci non riuscito: ${response.status}`);
        }

        const data = await response.json();

        if (!Array.isArray(data)) {
            throw new Error("Il file annunci.json non contiene una lista valida.");
        }

        return data.map((listing, index) => {
            if (
                listing === null
                || typeof listing.name !== "string"
                || typeof listing.category !== "string"
                || !["sell", "search"].includes(listing.type)
            ) {
                throw new Error(`L'annuncio numero ${index + 1} non ha un formato valido.`);
            }

            const price = Number(listing.price);

            if (!Number.isFinite(price)) {
                throw new Error(`Il prezzo dell'annuncio "${listing.name}" non è valido.`);
            }

            return {
                id: listing.id,
                name: listing.name,
                category: listing.category,
                price,
                type: listing.type
            };
        });
    }
};