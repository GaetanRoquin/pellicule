/* ===== TEXTES À MODIFIER SI TU VEUX ===== */
const LEGENDES = {
  1: "Voilà. Tu vois le problème.",
  2: "J'avais une phrase intelligente. Je l'ai perdue.",
  3: "Celle-là, je l'ai regardée beaucoup trop longtemps.",
  4: "Explique-moi comment tu fais. Sérieusement.",
  5: "Zéro défaut. J'ai cherché, pourtant.",
  6: "Ma notif préférée a cette tête.",
  7: "Je souris bêtement devant mon écran. Bravo.",
  8: "Là, j'ai perdu tous mes moyens.",
  9: "Loin des yeux, tu parles. Je te vois partout.",
  10: "Le plus beau point de la carte.",
  11: "Celle-là, je la garde pour les jours nuls.",
  12: "C'est pas raisonnable d'être aussi canon."
};

const RAISONS = [
  "Parce que t'es hyper belle. On va commencer par là.",
  "Parce que ton sourire devrait être interdit sans prévenir.",
  "Parce que princesse, c'est pas un surnom, c'est un constat.",
  "Parce que le Gabon a mis la barre beaucoup trop haut.",
  "Parce que tu rends les autres un peu fades, tant pis pour eux.",
  "Parce que 5 500 km, et tu me fais encore cet effet.",
  "Parce que t'as ce truc. Je sais pas l'expliquer. Mais t'as ce truc.",
  "Parce que t'es belle. Je l'ai déjà dit ? Je le redis.",
  "Parce que je te kiffe trop. Voilà. C'est une raison."
];

const ENTOUREES = [1, 4, 6, 11]; // photos entourées au crayon

/* ===== Chargement des photos (.jpg, .JPG, .jpeg...) ===== */
const EXTENSIONS = ["jpg", "JPG", "jpeg", "JPEG"];

function chargerPhoto(img, numero, siAbsente) {
  let essai = 0;
  img.addEventListener("error", () => {
    essai++;
    if (essai < EXTENSIONS.length) {
      img.src = `${numero}.${EXTENSIONS[essai]}`;
    } else if (siAbsente) {
      siAbsente();
    }
  });
  img.src = `${numero}.${EXTENSIONS[0]}`;
}

/* ===== Création des cadres ===== */
const CRAYON = `
  <svg class="pencil" viewBox="0 0 400 500" preserveAspectRatio="none" aria-hidden="true">
    <path pathLength="1" d="M60 70 C150 5 330 10 375 140 C415 290 370 460 215 485 C70 500 10 380 18 240 C24 130 90 40 230 25"/>
  </svg>`;

function creerPose(n, groupe) {
  const figure = document.createElement("figure");
  figure.className = "pose";

  const cadre = document.createElement("button");
  cadre.type = "button";
  cadre.className = "frame";
  cadre.dataset.groupe = groupe;
  cadre.dataset.numero = n;
  cadre.setAttribute("aria-label", `Agrandir la photo ${n}`);

  const img = document.createElement("img");
  img.alt = `Bérénice, photo ${n}`;
  img.loading = n === 1 ? "eager" : "lazy";
  cadre.append(img);

  if (groupe === "sexy") {
    cadre.classList.add("secret");
    cadre.setAttribute("aria-label", `Dévoiler la photo ${n}`);
    const voile = document.createElement("span");
    voile.className = "voile";
    voile.textContent = "Appuie pour dévoiler";
    cadre.append(voile);
  }

  const legende = document.createElement("figcaption");
  legende.textContent = LEGENDES[n];

  figure.append(cadre, legende);
  if (ENTOUREES.includes(n)) figure.insertAdjacentHTML("beforeend", CRAYON);

  cadre.addEventListener("click", () => toucher(cadre));
  chargerPhoto(img, n, () => { img.alt = `Photo ${n} introuvable`; });
  return figure;
}

document.querySelectorAll("[data-photos]").forEach((zone) => {
  zone.dataset.photos.split(",").forEach((n) => {
    zone.append(creerPose(Number(n), zone.dataset.groupe));
  });
});

/* Le jour où tu ajoutes 13.jpg, elle remplit la case vide toute seule */
const photo13 = new Image();
photo13.alt = "Nous deux";
photo13.addEventListener("load", () => {
  document.getElementById("vide").replaceChildren(photo13);
});
chargerPhoto(photo13, 13);

/* ===== Traits dessinés au défilement ===== */
const observer = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (e.isIntersecting) {
      e.target.classList.add("drawn");
      observer.unobserve(e.target);
    }
  });
}, { threshold: 0.35 });

document.querySelectorAll(".pose, .trajet").forEach((el) => observer.observe(el));

/* ===== Les deux heures en direct ===== */
function heure(zone) {
  return new Intl.DateTimeFormat("fr-FR", {
    hour: "2-digit", minute: "2-digit", timeZone: zone
  }).format(new Date());
}

function majHeures() {
  const rouen = heure("Europe/Paris");
  const libreville = heure("Africa/Libreville");
  document.getElementById("heure-rouen").textContent = rouen;
  document.getElementById("heure-libreville").textContent = libreville;
  document.getElementById("decalage").textContent = rouen === libreville
    ? "Même heure, pas le même ciel. Au moins, on n'a aucune excuse pour ne pas se parler."
    : "À peine une heure d'écart. C'est vraiment que le chemin qui est long.";
}
majHeures();
setInterval(majHeures, 5000);

/* ===== Raisons ===== */
const raison = document.getElementById("raison");
const btnRaison = document.getElementById("btn-raison");
let iRaison = 0;

btnRaison.addEventListener("click", () => {
  raison.textContent = RAISONS[iRaison];
  iRaison = (iRaison + 1) % RAISONS.length;
  btnRaison.textContent = "Encore une";
  raison.classList.remove("pop");
  void raison.offsetWidth; // relance l'animation
  raison.classList.add("pop");
});

/* ===== Photo en grand ===== */
const viewer = document.getElementById("viewer");
const viewerImg = document.getElementById("viewer-img");
const viewerText = document.getElementById("viewer-text");
const btnPrev = document.getElementById("v-prev");
const btnNext = document.getElementById("v-next");
let groupe = [];
let position = 0;

function afficher(i) {
  position = (i + groupe.length) % groupe.length;
  const cadre = groupe[position];
  const img = cadre.querySelector("img");
  viewerImg.src = img.src;
  viewerImg.alt = img.alt;
  viewerText.textContent = LEGENDES[cadre.dataset.numero];
}

function toucher(cadre) {
  // Photos sexy : le premier appui dévoile, le suivant agrandit
  if (cadre.classList.contains("secret") && !cadre.classList.contains("open")) {
    cadre.classList.add("open");
    cadre.setAttribute("aria-label", `Agrandir la photo ${cadre.dataset.numero}`);
    return;
  }
  // On ne fait jamais défiler une photo encore floutée
  groupe = [...document.querySelectorAll(`.frame[data-groupe="${cadre.dataset.groupe}"]`)]
    .filter((c) => !c.classList.contains("secret") || c.classList.contains("open"));
  btnPrev.hidden = btnNext.hidden = groupe.length < 2;
  afficher(groupe.indexOf(cadre));
  viewer.showModal();
}

btnPrev.addEventListener("click", () => afficher(position - 1));
btnNext.addEventListener("click", () => afficher(position + 1));
document.getElementById("v-close").addEventListener("click", () => viewer.close());

viewer.addEventListener("keydown", (e) => {
  if (e.key === "ArrowLeft") afficher(position - 1);
  if (e.key === "ArrowRight") afficher(position + 1);
});

/* Glisser du doigt pour changer de photo (le zoom à deux doigts reste possible) */
let depart = null;
viewer.addEventListener("touchstart", (e) => {
  depart = e.touches.length === 1
    ? { x: e.touches[0].clientX, y: e.touches[0].clientY }
    : null;
}, { passive: true });

viewer.addEventListener("touchend", (e) => {
  if (!depart) return;
  const dx = e.changedTouches[0].clientX - depart.x;
  const dy = e.changedTouches[0].clientY - depart.y;
  depart = null;
  if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) {
    afficher(position + (dx < 0 ? 1 : -1));
  }
});