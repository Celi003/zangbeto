// ZANGBETO, le site : le ciel de nuit, le gardien en transe, les apparitions au défilement, les films du jeu, le lien de l'APK.
"use strict";

const calme = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Le lien de téléchargement suit le dépôt qui publie le site : sur « proprietaire.github.io/depot »,
 * l'APK est la pièce jointe « Zangbeto.apk » de la dernière version publiée de ce dépôt.
 */
function lienApk() {
  const hote = window.location.hostname;
  if (!hote.endsWith(".github.io")) {
    return null;
  }

  const proprietaire = hote.split(".")[0];
  const depot = window.location.pathname.split("/").filter(Boolean)[0] || hote;
  return `https://github.com/${proprietaire}/${depot}/releases/latest/download/Zangbeto.apk`;
}

function brancherTelechargement() {
  const lien = lienApk();
  if (!lien) {
    return;
  }

  for (const bouton of document.querySelectorAll("[data-apk]")) {
    bouton.href = lien;
    bouton.setAttribute("download", "Zangbeto.apk");
  }
}

/** Un appui sur le gardien le met en transe quelques secondes, comme en jeu. */
function brancherGardien() {
  const gardien = document.querySelector(".gardien");
  if (!gardien) {
    return;
  }

  let fin = 0;
  gardien.addEventListener("click", () => {
    gardien.classList.add("en-transe");
    if (navigator.vibrate) {
      navigator.vibrate(25);
    }

    window.clearTimeout(fin);
    fin = window.setTimeout(() => gardien.classList.remove("en-transe"), 2600);
  });
}

function brancherApparitions() {
  const elements = document.querySelectorAll(".apparait");
  if (calme || !("IntersectionObserver" in window)) {
    elements.forEach((element) => element.classList.add("vu"));
    return;
  }

  const observateur = new IntersectionObserver((entrees) => {
    for (const entree of entrees) {
      if (entree.isIntersecting) {
        entree.target.classList.add("vu");
        observateur.unobserve(entree.target);
      }
    }
  }, { threshold: 0.15 });
  elements.forEach((element) => observateur.observe(element));
}

/** Les films du jeu tournent tant qu'on les voit ; ils restent une image pour qui veut du calme ou économise ses données. */
function brancherFilms() {
  const economie = navigator.connection && navigator.connection.saveData;
  if (calme || economie || !("IntersectionObserver" in window)) {
    return;
  }

  const observateur = new IntersectionObserver((entrees) => {
    for (const { target: film, isIntersecting } of entrees) {
      if (isIntersecting) {
        // Un navigateur peut refuser de jouer tout seul : l'image du début reste alors affichée.
        film.play().catch(() => {});
      } else {
        film.pause();
      }
    }
  }, { threshold: 0.4 });
  document.querySelectorAll("[data-film]").forEach((film) => observateur.observe(film));
}

/** Des étoiles qui scintillent et quelques lucioles couleur de lampe qui dérivent. */
function allumerCiel() {
  const toile = document.getElementById("ciel");
  const contexte = toile && toile.getContext("2d");
  if (!contexte) {
    return;
  }

  let largeur = 0;
  let hauteur = 0;
  let etoiles = [];
  let lucioles = [];

  const tirer = (min, max) => min + Math.random() * (max - min);

  function dimensionner() {
    const echelle = Math.min(window.devicePixelRatio || 1, 2);
    largeur = window.innerWidth;
    hauteur = window.innerHeight;
    toile.width = largeur * echelle;
    toile.height = hauteur * echelle;
    contexte.setTransform(echelle, 0, 0, echelle, 0, 0);
    const nombre = Math.round((largeur * hauteur) / 9000);
    etoiles = Array.from({ length: nombre }, () => ({
      x: tirer(0, largeur),
      y: tirer(0, hauteur * 0.8),
      r: tirer(0.4, 1.4),
      phase: tirer(0, Math.PI * 2),
      vitesse: tirer(0.4, 1.6),
    }));
    lucioles = Array.from({ length: Math.min(18, Math.round(largeur / 70)) }, () => ({
      x: tirer(0, largeur),
      y: tirer(hauteur * 0.35, hauteur),
      vx: tirer(-0.15, 0.15),
      vy: tirer(-0.25, -0.05),
      phase: tirer(0, Math.PI * 2),
    }));
  }

  function dessiner(temps) {
    const t = temps / 1000;
    contexte.clearRect(0, 0, largeur, hauteur);
    for (const etoile of etoiles) {
      const eclat = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * etoile.vitesse + etoile.phase));
      contexte.fillStyle = `rgba(243, 233, 210, ${eclat * 0.8})`;
      contexte.beginPath();
      contexte.arc(etoile.x, etoile.y, etoile.r, 0, Math.PI * 2);
      contexte.fill();
    }

    for (const luciole of lucioles) {
      luciole.x += luciole.vx + Math.sin(t + luciole.phase) * 0.2;
      luciole.y += luciole.vy;
      if (luciole.y < hauteur * 0.2 || luciole.x < -20 || luciole.x > largeur + 20) {
        luciole.x = tirer(0, largeur);
        luciole.y = hauteur + 10;
      }

      const eclat = 0.5 + 0.5 * Math.sin(t * 2 + luciole.phase);
      const halo = contexte.createRadialGradient(luciole.x, luciole.y, 0, luciole.x, luciole.y, 9);
      halo.addColorStop(0, `rgba(255, 200, 87, ${0.9 * eclat})`);
      halo.addColorStop(1, "rgba(255, 200, 87, 0)");
      contexte.fillStyle = halo;
      contexte.fillRect(luciole.x - 9, luciole.y - 9, 18, 18);
    }

    if (!calme && !document.hidden) {
      window.requestAnimationFrame(dessiner);
    }
  }

  dimensionner();
  window.addEventListener("resize", dimensionner);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && !calme) {
      window.requestAnimationFrame(dessiner);
    }
  });
  window.requestAnimationFrame(dessiner);
}

brancherTelechargement();
brancherGardien();
brancherApparitions();
brancherFilms();
allumerCiel();
