'use strict';   // Mode strict du JavaScript

/*************************************************************************************************/
/* **************************************** DONNEES JEU **************************************** */
/*************************************************************************************************/
let pointsDeVieDragon;
let pointsDeVieJoueur;
let pointsDeVieMaxDragon;
let pointsDeVieMaxJoueur;
let difficulte;
let classeJoueur;
let numeroTour = 1;


/*************************************************************************************************/
/* *************************************** FONCTIONS JEU *************************************** */
/*************************************************************************************************/
function lancerDe(nombreFaces)
{
    return Math.floor(Math.random() * nombreFaces) + 1;
}

function lancerDes(nombreDes, nombreFaces)
{
    let total = 0;

    for (let i = 0; i < nombreDes; i++) {
        total += lancerDe(nombreFaces);
    }

    return total;
}

function demanderChoix(message, choixValides, valeurParDefaut)
{
    let choix = valeurParDefaut;

    do {
        let saisie = prompt(message);

        if (saisie === null) {
            choix = valeurParDefaut;
            break;
        }

        choix = saisie.toLowerCase().trim();
    } while (choixValides.indexOf(choix) === -1);

    return choix;
}

function obtenirBonusInitiative()
{
    if (classeJoueur === "voleur") {
        return lancerDes(1, 6);
    }

    return 0;
}

function obtenirBonusDegats(attaquant)
{
    let bonus = 0;

    if (attaquant === "dragon") {
        if (difficulte === "facile") {
            bonus -= lancerDes(2, 6);
        }

        if (difficulte === "difficile") {
            bonus += lancerDes(1, 6);
        }

        if (classeJoueur === "chevalier") {
            bonus -= lancerDes(1, 10);
        }
    }
    else {
        if (difficulte === "facile") {
            bonus += lancerDes(2, 6);
        }

        if (difficulte === "difficile") {
            bonus -= lancerDes(1, 6);
        }

        if (classeJoueur === "mage") {
            bonus += lancerDes(1, 10);
        }
    }

    return bonus;
}

function calculerDegats(attaquant)
{
    let degats = lancerDes(3, 6);
    let bonus = obtenirBonusDegats(attaquant);

    degats = Math.round(degats * (1 + bonus / 100));

    if (degats < 0) {
        degats = 0;
    }

    return degats;
}

function obtenirImagePersonnage(personnage, pointsDeVieActuels, pointsDeVieMaximum, estVainqueur)
{
    let ratioPointsDeVie = pointsDeVieActuels / pointsDeVieMaximum;

    if (pointsDeVieActuels <= 0 || ratioPointsDeVie < 0.3) {
        return "images/" + personnage + "-wounded.png";
    }

    if (estVainqueur === true) {
        return "images/" + personnage + "-winner.png";
    }

    return "images/" + personnage + ".png";
}

function obtenirLibellePersonnage(personnage)
{
    if (personnage === "knight") {
        return "Chevalier";
    }

    return "Dragon";
}

function rendreEtatPersonnage(personnage, pointsDeVieActuels, pointsDeVieMaximum, estVainqueur)
{
    let image = obtenirImagePersonnage(personnage, pointsDeVieActuels, pointsDeVieMaximum, estVainqueur);
    let libelle = obtenirLibellePersonnage(personnage);
    let valeurAffichee = Math.max(0, pointsDeVieActuels);
    let texteEtat = valeurAffichee + " PV";

    if (pointsDeVieActuels <= 0) {
        texteEtat = "Game Over";
    }

    return "<figure class='game-state_player'>" +
        "<img src='" + image + "' alt='" + libelle + (estVainqueur ? " vainqueur" : (pointsDeVieActuels <= 0 ? " battu" : "")) + "'>" +
        "<figcaption>" +
            "<progress max='" + pointsDeVieMaximum + "' value='" + valeurAffichee + "'></progress>" +
            texteEtat +
        "</figcaption>" +
    "</figure>";
}

function rendreEtatDuJeu(pointsJoueur, pointsDragon, partieTerminee, joueurVainqueur)
{
    return "<div class='game-state'>" +
        rendreEtatPersonnage("knight", pointsJoueur, pointsDeVieMaxJoueur, partieTerminee === true && joueurVainqueur === true) +
        rendreEtatPersonnage("dragon", pointsDragon, pointsDeVieMaxDragon, partieTerminee === true && joueurVainqueur === false) +
    "</div>";
}

function rendreTour(numero, attaquant, degats)
{
    let image = attaquant === "joueur" ? "images/knight-winner.png" : "images/dragon-winner.png";
    let texte = attaquant === "joueur"
        ? "Vous prenez l'initiative, vous attaquez le dragon et lui infligez " + degats + " points de dommage !"
        : "Le dragon prend l'initiative, vous attaque et vous inflige " + degats + " points de dommage !";

    return "<h3>Tour n°" + numero + "</h3>" +
        "<figure class='game-round'>" +
            "<img src='" + image + "' alt='" + (attaquant === "joueur" ? "Chevalier vainqueur" : "Dragon vainqueur") + "'>" +
            "<figcaption>" + texte + "</figcaption>" +
        "</figure>";
}

function rendreDebutPartie()
{
    return "<h2>Que la fête commence !!</h2>" +
        "<h1>Chevalier vs Dragon</h1>" +
        "<p>Difficulté choisie : " + difficulte + "</p>" +
        "<p>Classe choisie : " + classeJoueur + "</p>" +
        "<p>PV de départ du joueur : " + pointsDeVieMaxJoueur + "</p>" +
        "<p>PV de départ du dragon : " + pointsDeVieMaxDragon + "</p>";
}

function demarrerPartie()
{
    let zoneJeu;
    let contenuHTML = "";

    difficulte = demanderChoix("Choisissez la difficulté : facile, normal ou difficile", ["facile", "normal", "difficile"], "normal");
    classeJoueur = demanderChoix("Choisissez votre classe : chevalier, voleur ou mage", ["chevalier", "voleur", "mage"], "chevalier");

    if (difficulte === "facile") {
        pointsDeVieDragon = 100 + lancerDes(5, 10);
        pointsDeVieJoueur = 100 + lancerDes(10, 10);
    }
    else if (difficulte === "normal") {
        pointsDeVieDragon = 100 + lancerDes(10, 10);
        pointsDeVieJoueur = 100 + lancerDes(10, 10);
    }
    else {
        pointsDeVieDragon = 100 + lancerDes(10, 10);
        pointsDeVieJoueur = 100 + lancerDes(7, 10);
    }

    pointsDeVieMaxDragon = pointsDeVieDragon;
    pointsDeVieMaxJoueur = pointsDeVieJoueur;

    contenuHTML += rendreDebutPartie();
    contenuHTML += rendreEtatDuJeu(pointsDeVieJoueur, pointsDeVieDragon, false, false);

    while (pointsDeVieJoueur > 0 && pointsDeVieDragon > 0) {
        let initiativeJoueur = lancerDes(10, 6);
        let initiativeDragon = lancerDes(10, 6);

        initiativeJoueur = Math.round(initiativeJoueur * (1 + obtenirBonusInitiative() / 100));

        if (initiativeJoueur > initiativeDragon) {
            let degats = calculerDegats("joueur");

            pointsDeVieDragon = pointsDeVieDragon - degats;
            contenuHTML += rendreTour(numeroTour, "joueur", degats);
        }
        else {
            let degats = calculerDegats("dragon");

            pointsDeVieJoueur = pointsDeVieJoueur - degats;
            contenuHTML += rendreTour(numeroTour, "dragon", degats);
        }

        contenuHTML += rendreEtatDuJeu(pointsDeVieJoueur, pointsDeVieDragon, pointsDeVieJoueur <= 0 || pointsDeVieDragon <= 0, pointsDeVieJoueur > 0);

        numeroTour++;
    }

    if (pointsDeVieJoueur <= 0) {
        contenuHTML += "<footer><h3>Fin de la partie</h3><figure class='game-end'><figcaption>Vous avez perdu le combat, le dragon vous a carbonisé !</figcaption><img src='images/dragon-winner.png' alt='Dragon vainqueur'></figure></footer>";
    }
    else {
        contenuHTML += "<footer><h3>Fin de la partie</h3><figure class='game-end'><figcaption>Vous avez gagné le combat, le dragon a été terrassé !</figcaption><img src='images/knight-winner.png' alt='Chevalier vainqueur'></figure></footer>";
    }

    zoneJeu = document.querySelector(".game");
    zoneJeu.innerHTML = contenuHTML;
}

document.addEventListener("DOMContentLoaded", demarrerPartie);




/*************************************************************************************************/
/* ************************************** CODE PRINCIPAL *************************************** */
/*************************************************************************************************/
