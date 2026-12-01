/* ============================================================================
   WAGARZAM TISS — CATALOGUE & RÉGLAGES DU SITE
   ----------------------------------------------------------------------------
   ➜ C'est le SEUL fichier à modifier pour gérer vos offres au quotidien.
   ➜ Enregistrez, puis rechargez la page : le site se met à jour tout seul
     (filtres, compteurs, prix, devis WhatsApp…).
   ➜ Règle d'or : copiez un article existant et modifiez la copie.
     Chaque article se termine par « }, » — n'oubliez pas la virgule.
   ➜ Mode d'emploi complet : GUIDE-GESTION.md
   ============================================================================ */


/* ----------------------------------------------------------------------------
   1. RÉGLAGES GÉNÉRAUX — coordonnées utilisées partout sur le site
   ---------------------------------------------------------------------------- */
window.WZ_CONFIG = {
  nom: 'Wagarzam Tiss',
  whatsapp: '212661400512',          // n° WhatsApp au format international, sans « + » ni espaces
  telephone: '06 61 40 05 12',       // tel qu'affiché sur le site
  email: 'wagarzamtiss@gmail.com',
  adresse: 'Rue Sidi Ghanem, Bloc 5 — Quartier industriel, 40000 Marrakech',
  googleMaps: 'https://www.google.com/maps/search/?api=1&query=Wagarzam+Tiss+Sidi+Ghanem+Marrakech',
  horaires: {
    texte: 'Du lundi au samedi, 8h30 – 19h00',
    jours: [1, 2, 3, 4, 5, 6],       // 0 = dimanche, 1 = lundi … 6 = samedi
    ouverture: '08:30',
    fermeture: '19:00',
  },
  reseaux: {
    instagram: 'https://www.instagram.com/wagarzamtiss/',
    facebook: 'https://www.facebook.com/profile.php?id=61572760656817',
    tiktok: '',                       // collez ici l'adresse de votre compte TikTok (vide = lien masqué)
  },
  devise: 'DH',
  mentionPrix: 'HT',                  // 'HT' ou 'TTC'

  // Catalogue piloté depuis Google Sheets (facultatif) — voir GUIDE-GESTION.md, partie 5.
  // Laissez vide ('') pour utiliser le catalogue écrit plus bas dans ce fichier.
  googleSheetCsv: '',
};


/* ----------------------------------------------------------------------------
   2. PHOTOS — raccourcis réutilisables dans les articles : images: [PHOTOS.nom]
   Pour une nouvelle photo : déposez-la dans assets/img/photos/ puis ajoutez une ligne,
   ex.  serviettesBlanches: IMG + 'serviettes-blanches.jpg',
   ---------------------------------------------------------------------------- */
var IMG = 'assets/img/photos/';
var PHOTOS = window.WZ_PHOTOS = {
  rouleaux:            IMG + 'atelier-rouleaux-tissus.jpg',
  litLodge:            IMG + 'lit-lodge.jpg',
  litBordureBleue:     IMG + 'lit-bordure-bleu-canard.jpg',
  nappe:               IMG + 'nappe-table.jpg',
  housseBroderieRouge: IMG + 'housse-broderie-rouge.jpg',
  chambreTerracotta:   IMG + 'chambre-terracotta.jpg',
  drapBroderieNoire:   IMG + 'drap-broderie-noire.jpg',
  drapBroderieVerte:   IMG + 'drap-broderie-verte.jpg',
  salonPoufs:          IMG + 'salon-poufs.jpg',
  taieBroderieRouge:   IMG + 'taie-broderie-rouge.jpg',
};


/* ----------------------------------------------------------------------------
   3. CATÉGORIES — l'ordre ici = l'ordre des onglets du catalogue
   ---------------------------------------------------------------------------- */
window.WZ_CATEGORIES = [
  { id: 'literie',      nom: 'Literie & matelas' },
  { id: 'linge-de-lit', nom: 'Linge de lit' },
  { id: 'bain',         nom: 'Bain & piscine' },
  { id: 'tissus',       nom: 'Tissus au mètre' },
  { id: 'deco',         nom: 'Table & déco' },
];


/* ----------------------------------------------------------------------------
   4. ARTICLES

   Modèle d'un article (tous les champs sauf id, nom, categorie sont facultatifs) :
   {
     id: 'drap-housse-coton',        // identifiant unique, sans espace ni accent
     nom: 'Drap-housse',
     categorie: 'linge-de-lit',      // un « id » de la liste des catégories
     gamme: 'Coton 100 %',           // sous-titre affiché sous le nom
     matiere: 'Coton 100 %',         // alimente le filtre « Matière »
     usages: ['Chambre', 'Hôtellerie'],
     couleurs: [],                   // ex. ['Blanc', 'Écru'] → le filtre « Couleur » apparaît tout seul
     unite: 'pièce',                 // 'pièce' | 'mètre' | 'lot'
     laize: null,                    // largeur du tissu en cm (tissus au mètre), ex. 280
     statut: 'en-stock',             // 'en-stock' | 'stock-limite' | 'sur-commande' | 'rupture'
     nouveau: false,                 // true = badge « Nouveau »
     masquer: false,                 // true = article caché sans le supprimer
     promo: null,                    // ex. { remise: 15, label: '-15 %', jusqua: '2026-12-31' }
     images: [PHOTOS.litBordureBleue],   // vide [] = nuancier de tissu généré automatiquement
     description: 'Texte libre.',
     tailles: [                      // une ligne par dimension ; prix: null = « Prix sur devis »
       { taille: '180 × 200 cm', prix: 246 },
       { taille: '160 × 200 cm', prix: 230, prixPromo: 199 },   // prixPromo = prix barré ciblé
     ],
   },

   Prix : unitaires, en dirhams hors taxes (source : tarif Wagarzam Tiss).
   ---------------------------------------------------------------------------- */
window.WZ_CATALOGUE = [

  /* ─────────────── LITERIE & MATELAS — Polycoton 50 % ─────────────── */
  {
    id: 'le-lit',
    nom: 'Le Lit',
    categorie: 'literie',
    gamme: 'Literie & matelas · Polycoton 50 %',
    matiere: 'Polycoton 50 %',
    usages: ['Chambre', 'Hôtellerie'],
    statut: 'en-stock',
    images: [PHOTOS.litLodge, PHOTOS.chambreTerracotta],
    description: 'Notre literie complète en polycoton 50 %, proposée en deux dimensions standard. Écrivez-nous pour le détail de la composition, les coloris et les délais.',
    tailles: [
      { taille: '180 × 200 cm', prix: 3500 },
      { taille: '160 × 200 cm', prix: 3000 },
    ],
  },

  /* ─────────────── LINGE DE LIT — Gamme coton 100 % ─────────────── */
  {
    id: 'drap-housse-coton',
    nom: 'Drap-housse',
    categorie: 'linge-de-lit',
    gamme: 'Coton 100 %',
    matiere: 'Coton 100 %',
    usages: ['Chambre', 'Hôtellerie'],
    statut: 'en-stock',
    images: [PHOTOS.litBordureBleue],
    description: 'Drap-housse en coton 100 %, doux et respirant, confectionné dans notre atelier de Sidi Ghanem. Coloris sur demande.',
    tailles: [
      { taille: '180 × 200 cm', prix: 246 },
      { taille: '160 × 200 cm', prix: 230 },
    ],
  },
  {
    id: 'drap-plat-coton',
    nom: 'Drap plat',
    categorie: 'linge-de-lit',
    gamme: 'Coton 100 %',
    matiere: 'Coton 100 %',
    usages: ['Chambre', 'Hôtellerie'],
    statut: 'en-stock',
    images: [PHOTOS.drapBroderieNoire, PHOTOS.drapBroderieVerte],
    description: 'Drap plat en coton 100 %, confectionné à la main. Bordures brodées et finitions : demandez-nous les possibilités.',
    tailles: [
      { taille: '180 × 200 cm', prix: 230 },
      { taille: '160 × 200 cm', prix: 230 },
    ],
  },
  {
    id: 'housse-couette-coton',
    nom: 'Housse de couette',
    categorie: 'linge-de-lit',
    gamme: 'Coton 100 %',
    matiere: 'Coton 100 %',
    usages: ['Chambre', 'Hôtellerie'],
    statut: 'en-stock',
    images: [PHOTOS.housseBroderieRouge, PHOTOS.taieBroderieRouge],
    description: 'Housse de couette en coton 100 %, en deux grandes dimensions. Coloris et bordures sur demande.',
    tailles: [
      { taille: '240 × 260 cm', prix: 500 },
      { taille: '240 × 220 cm', prix: 460 },
    ],
  },
  {
    id: 'couette-coton',
    nom: 'Couette',
    categorie: 'linge-de-lit',
    gamme: 'Coton 100 %',
    matiere: 'Coton 100 %',
    usages: ['Chambre', 'Hôtellerie'],
    statut: 'en-stock',
    images: [],
    description: 'Couette de la gamme coton 100 %, en trois dimensions. Garnissage et grammage : demandez-nous conseil selon la saison et votre établissement.',
    tailles: [
      { taille: '240 × 260 cm', prix: 350 },
      { taille: '240 × 220 cm', prix: 300 },
      { taille: '220 × 240 cm', prix: 250 },
    ],
  },
  {
    id: 'taie-coton',
    nom: "Taie d'oreiller",
    categorie: 'linge-de-lit',
    gamme: 'Coton 100 %',
    matiere: 'Coton 100 %',
    usages: ['Chambre', 'Hôtellerie'],
    statut: 'en-stock',
    images: [PHOTOS.taieBroderieRouge],
    description: "Taie d'oreiller en coton 100 %, assortie à nos draps et housses de couette.",
    tailles: [
      { taille: '50 × 70 cm', prix: 60 },
    ],
  },

  /* ─────────────── LINGE DE LIT — Gamme polycoton 50 % ─────────────── */
  {
    id: 'drap-housse-polycoton',
    nom: 'Drap-housse',
    categorie: 'linge-de-lit',
    gamme: 'Polycoton 50 %',
    matiere: 'Polycoton 50 %',
    usages: ['Chambre', 'Hôtellerie'],
    statut: 'en-stock',
    images: [],
    description: 'Drap-housse en polycoton (50 % coton, 50 % polyester) : il supporte les lavages fréquents et se repasse facilement. Un choix robuste pour l\'hôtellerie.',
    tailles: [
      { taille: '180 × 200 cm', prix: 180 },
      { taille: '160 × 200 cm', prix: 160 },
    ],
  },
  {
    id: 'drap-plat-polycoton',
    nom: 'Drap plat',
    categorie: 'linge-de-lit',
    gamme: 'Polycoton 50 %',
    matiere: 'Polycoton 50 %',
    usages: ['Chambre', 'Hôtellerie'],
    statut: 'en-stock',
    images: [],
    description: 'Drap plat en polycoton 50 % : résistant, facile d\'entretien, idéal pour les rotations fréquentes.',
    tailles: [
      { taille: '180 × 200 cm', prix: 160 },
      { taille: '160 × 200 cm', prix: 150 },
    ],
  },
  {
    id: 'housse-couette-polycoton',
    nom: 'Housse de couette',
    categorie: 'linge-de-lit',
    gamme: 'Polycoton 50 %',
    matiere: 'Polycoton 50 %',
    usages: ['Chambre', 'Hôtellerie'],
    statut: 'en-stock',
    images: [],
    description: 'Housse de couette en polycoton 50 %, en deux dimensions.',
    tailles: [
      { taille: '240 × 260 cm', prix: 300 },
      { taille: '220 × 240 cm', prix: 350 },
    ],
  },
  {
    id: 'couette-polycoton',
    nom: 'Couette',
    categorie: 'linge-de-lit',
    gamme: 'Polycoton 50 %',
    matiere: 'Polycoton 50 %',
    usages: ['Chambre', 'Hôtellerie'],
    statut: 'en-stock',
    images: [],
    description: 'Couette de la gamme polycoton 50 %, en deux dimensions.',
    tailles: [
      { taille: '240 × 260 cm', prix: 350 },
      { taille: '220 × 240 cm', prix: 300 },
    ],
  },
  {
    id: 'taie-rectangulaire-polycoton',
    nom: 'Taie rectangulaire',
    categorie: 'linge-de-lit',
    gamme: 'Polycoton 50 %',
    matiere: 'Polycoton 50 %',
    usages: ['Chambre', 'Hôtellerie'],
    statut: 'en-stock',
    images: [],
    description: 'Taie rectangulaire en polycoton 50 %.',
    tailles: [
      { taille: '50 × 70 cm', prix: 40 },
    ],
  },
  {
    id: 'taie-polycoton',
    nom: "Taie d'oreiller",
    categorie: 'linge-de-lit',
    gamme: 'Polycoton 50 %',
    matiere: 'Polycoton 50 %',
    usages: ['Chambre', 'Hôtellerie'],
    statut: 'en-stock',
    images: [],
    description: "Taie d'oreiller en polycoton 50 %.",
    tailles: [
      { taille: '50 × 70 cm', prix: 35 },
    ],
  },

  /* ─────────────── SERVIETTES & BAIN — Coton 100 % ─────────────── */
  {
    id: 'serviette-toilette',
    nom: 'Serviette de toilette',
    categorie: 'bain',
    gamme: 'Coton 100 %',
    matiere: 'Coton 100 %',
    usages: ['Salle de bain', 'Hôtellerie'],
    statut: 'en-stock',
    images: [],
    description: 'Serviettes en coton 100 %, du grand drap de bain à la serviette invité : six formats pour équiper une salle de bain complète.',
    tailles: [
      { taille: '180 × 100 cm', prix: 180 },
      { taille: '150 × 90 cm',  prix: 120 },
      { taille: '170 × 70 cm',  prix: 85 },
      { taille: '50 × 90 cm',   prix: 45 },
      { taille: '30 × 50 cm',   prix: 25 },
      { taille: '30 × 30 cm',   prix: 20 },
    ],
  },
  {
    id: 'serviette-piscine',
    nom: 'Serviette de piscine',
    categorie: 'bain',
    gamme: 'Coton 100 %',
    matiere: 'Coton 100 %',
    usages: ['Piscine', 'Hôtellerie'],
    statut: 'en-stock',
    images: [],
    description: 'Serviette de piscine en coton 100 %, taille standard.',
    tailles: [
      { taille: 'Taille standard', prix: 200 },
    ],
  },
  {
    id: 'tapis-bain',
    nom: 'Tapis de bain',
    categorie: 'bain',
    gamme: 'Coton 100 %',
    matiere: 'Coton 100 %',
    usages: ['Salle de bain', 'Hôtellerie'],
    statut: 'en-stock',
    images: [],
    description: 'Tapis de bain en coton 100 %.',
    tailles: [
      { taille: '50 × 90 cm', prix: 50 },
    ],
  },

  /* ─────────────── TISSUS AU MÈTRE — prix sur devis ───────────────
     Ajoutez la laize (largeur en cm) et le prix au mètre quand vous les avez :
     tailles: [{ taille: 'Au mètre', prix: 85 }], laize: 280,                  */
  {
    id: 'coton-percale',
    nom: 'Coton percale',
    categorie: 'tissus',
    gamme: 'Tissu au mètre',
    matiere: 'Coton percale',
    usages: ['Chambre', 'Sur-mesure'],
    unite: 'mètre',
    laize: null,
    statut: 'en-stock',
    images: [],
    description: 'Tissage serré, toucher frais et mat : la matière classique du beau linge de lit. Au mètre, ou confectionné dans notre atelier.',
    tailles: [{ taille: 'Au mètre', prix: null }],
  },
  {
    id: 'coton-de-soie',
    nom: 'Coton de soie',
    categorie: 'tissus',
    gamme: 'Tissu au mètre',
    matiere: 'Coton de soie',
    usages: ['Chambre', 'Sur-mesure'],
    unite: 'mètre',
    laize: null,
    statut: 'en-stock',
    images: [],
    description: 'Un toucher soyeux et un léger lustre, pour un linge de lit plus habillé.',
    tailles: [{ taille: 'Au mètre', prix: null }],
  },
  {
    id: 'lin',
    nom: 'Lin',
    categorie: 'tissus',
    gamme: 'Tissu au mètre',
    matiere: 'Lin',
    usages: ['Chambre', 'Table', 'Sur-mesure'],
    unite: 'mètre',
    laize: null,
    statut: 'en-stock',
    images: [],
    description: 'Fibre naturelle et respirante, qui se patine joliment au fil du temps.',
    tailles: [{ taille: 'Au mètre', prix: null }],
  },
  {
    id: 'coton-exterieur',
    nom: 'Coton traité extérieur',
    categorie: 'tissus',
    gamme: 'Tissu au mètre',
    matiere: 'Coton traité extérieur',
    usages: ['Extérieur', 'Piscine', 'Sur-mesure'],
    unite: 'mètre',
    laize: null,
    statut: 'en-stock',
    images: [],
    description: "Des cotons traités pour l'extérieur : coussins de terrasse, bords de piscine, salons de jardin.",
    tailles: [{ taille: 'Au mètre', prix: null }],
  },

  /* ─────────────── TABLE & DÉCO — sur devis ─────────────── */
  {
    id: 'nappes',
    nom: 'Nappes & linge de table',
    categorie: 'deco',
    gamme: 'Sur mesure',
    matiere: '',
    usages: ['Table', 'Hôtellerie'],
    statut: 'sur-commande',
    images: [PHOTOS.nappe],
    description: 'Nappes et linge de table confectionnés sur mesure, pour la maison comme pour la restauration.',
    tailles: [{ taille: 'Sur mesure', prix: null }],
  },
  {
    id: 'poufs',
    nom: 'Poufs & coussins de sol',
    categorie: 'deco',
    gamme: 'Sur commande',
    matiere: '',
    usages: ['Déco', 'Extérieur', 'Hôtellerie'],
    statut: 'sur-commande',
    images: [PHOTOS.salonPoufs],
    description: 'Poufs et coussins de sol pour salons, lodges et espaces extérieurs.',
    tailles: [{ taille: 'Sur mesure', prix: null }],
  },
  {
    id: 'tote-bags',
    nom: 'Tote bags',
    categorie: 'deco',
    gamme: 'Sur commande',
    matiere: '',
    usages: ['Déco'],
    statut: 'sur-commande',
    images: [],
    texture: 'toile',
    description: 'Tote bags en tissu, sur commande. Écrivez-nous pour les modèles, quantités et délais.',
    tailles: [{ taille: 'Modèle au choix', prix: null }],
  },
  {
    id: 'parasols',
    nom: 'Parasols',
    categorie: 'deco',
    gamme: 'Sur commande',
    matiere: '',
    usages: ['Extérieur', 'Piscine', 'Hôtellerie'],
    statut: 'sur-commande',
    images: [],
    texture: 'exterieur',
    description: 'Parasols pour piscines et terrasses, sur commande.',
    tailles: [{ taille: 'Sur mesure', prix: null }],
  },

];
