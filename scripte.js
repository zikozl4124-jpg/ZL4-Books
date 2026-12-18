let livres = [];

const search = document.getElementById("search");
const form = document.getElementById("formLivre");
const sectionAjout = document.getElementById("sectionAjout");
const ouvrirForm = document.getElementById("ouvrirForm");

const titre = document.getElementById("titre");
const auteur = document.getElementById("auteur");
const annee = document.getElementById("annee");
const genre = document.getElementById("genre");
const message = document.getElementById("message");

// Ouvrir / fermer le formulaire avec le bouton + Ajouter
ouvrirForm.addEventListener("click", function () {
    sectionAjout.classList.toggle("cache");

    if (!sectionAjout.classList.contains("cache")) {
        sectionAjout.scrollIntoView({ behavior: "smooth", block: "start" });
        titre.focus();
        message.textContent = "";
    }
});

function afficherLivres(liste) {
    const container = document.getElementById("livres");
    container.innerHTML = "";

    if (liste.length === 0) {
        container.innerHTML = "<p>Aucun livre trouvé.</p>";
        return;
    }

    liste.forEach(function (livre) {
        const div = document.createElement("div");
        div.classList.add("livre");

        // textContent évite d'interpréter les informations comme du HTML
        const h3 = document.createElement("h3");
        h3.textContent = livre.titre;
        const pAuteur = document.createElement("p");
        pAuteur.textContent = "Auteur : " + livre.auteur;
        const pAnnee = document.createElement("p");
        pAnnee.textContent = "Année : " + livre.annee;
        const pGenre = document.createElement("p");
        pGenre.textContent = "Genre : " + livre.genre;

        div.append(h3, pAuteur, pAnnee, pGenre);
        container.appendChild(div);
    });
}

function afficherSelonRecherche() {
    const texte = search.value.toLowerCase().trim();
    const resultat = livres.filter(function (livre) {
        return livre.titre.toLowerCase().includes(texte) ||
               livre.auteur.toLowerCase().includes(texte);
    });
    afficherLivres(resultat);
}

// Charger les livres enregistrés dans ce navigateur, sinon depuis livres.json
const livresSauvegardes = localStorage.getItem("zl4_livres");

if (livresSauvegardes) {
    try {
        livres = JSON.parse(livresSauvegardes);
        afficherLivres(livres);
    } catch (error) {
        console.error("Erreur de lecture des livres sauvegardés :", error);
        chargerFichierJson();
    }
} else {
    chargerFichierJson();
}

function chargerFichierJson() {
    fetch("livres.json")
        .then(function (response) {
            if (!response.ok) throw new Error("Impossible de charger livres.json");
            return response.json();
        })
        .then(function (data) {
            livres = data;
            afficherSelonRecherche();
        })
        .catch(function (error) {
            document.getElementById("livres").textContent =
                "Erreur lors du chargement des livres.";
            console.error(error);
        });
}

search.addEventListener("input", afficherSelonRecherche);

form.addEventListener("submit", function (event) {
    event.preventDefault();

    if (!titre.value.trim() || !auteur.value.trim() || !annee.value || !genre.value.trim()) {
        message.textContent = "Veuillez remplir tous les champs.";
        return;
    }

    const anneeLivre = Number(annee.value);
    if (!Number.isInteger(anneeLivre) || anneeLivre <= 0) {
        message.textContent = "Veuillez saisir une année valide.";
        return;
    }

    const nouveauLivre = {
        titre: titre.value.trim(),
        auteur: auteur.value.trim(),
        annee: anneeLivre,
        genre: genre.value.trim()
    };

    livres.push(nouveauLivre);
    localStorage.setItem("zl4_livres", JSON.stringify(livres));

    search.value = "";
    afficherLivres(livres);
    message.textContent = "Livre ajouté avec succès !";
    form.reset();

    sectionAjout.classList.add("cache");
});
