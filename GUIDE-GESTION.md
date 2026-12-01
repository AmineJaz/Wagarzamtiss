# Wagarzam Tiss — Guide de gestion du site

Ce guide vous permet de modifier un prix, lancer une promotion, ajouter un tissu ou gérer les stocks **sans toucher au design**.

---

## 1. Les fichiers du site

```
index.html              La page (textes des sections : hôtellerie, atelier, magasin…)
css/styles.css          Le design
js/catalogue.js         ⭐ VOS PRODUITS, PRIX ET COORDONNÉES — le seul fichier à modifier au quotidien
js/app.js               Le moteur (filtres, devis, WhatsApp) — ne pas modifier
assets/video/           Intro : intro-wagarzam.mp4 (ordinateur, 1,6 Mo) + intro-wagarzam-mobile.mp4 (0,8 Mo)
assets/img/             Logo, icônes
assets/img/photos/      Vos photos produits (10 photos actuelles, optimisées)
catalogue-modele.csv    Votre catalogue complet, prêt à importer dans Google Sheets (partie 7)
```

**Pour modifier `js/catalogue.js`** : ouvrez-le avec un éditeur de texte simple (Bloc-notes, ou mieux, [VS Code](https://code.visualstudio.com/), gratuit, qui colore le code et signale les erreurs). Enregistrez, puis rechargez la page.

> **Règle d'or** : pour ajouter quelque chose, **copiez un article existant** et modifiez la copie. Chaque article commence par `{` et se termine par `},` — la virgule finale est obligatoire.

---

## 2. Modifier un prix (30 secondes)

Dans `js/catalogue.js`, cherchez l'article (Ctrl + F → « Drap-housse »), puis changez le nombre :

```js
tailles: [
  { taille: '180 × 200 cm', prix: 246 },   // ← remplacez 246 par le nouveau prix
  { taille: '160 × 200 cm', prix: 230 },
],
```

- Le prix s'écrit **sans espace ni « DH »** : `1920`, pas `1 920 DH`.
- `prix: null` affiche **« Prix sur devis »** (l'article reste commandable, il apparaît « sur devis » dans le récapitulatif).
- Partout sur le site (carte, fiche, devis, message WhatsApp), le prix se met à jour tout seul.

---

## 3. Ajouter un article ou un tissu

Copiez ce bloc juste avant le `];` final du catalogue et adaptez-le :

```js
{
  id: 'coton-satin',                 // unique, minuscules, sans espace ni accent
  nom: 'Coton satin',
  categorie: 'tissus',               // literie | linge-de-lit | bain | tissus | deco
  gamme: 'Tissu au mètre',           // petit texte sous le nom
  matiere: 'Coton satin',            // crée automatiquement une case dans le filtre « Matière »
  usages: ['Chambre', 'Hôtellerie'], // filtre « Usage »
  couleurs: ['Blanc', 'Écru'],       // filtre « Couleur » (facultatif)
  unite: 'mètre',                    // 'pièce' | 'mètre' | 'lot'
  laize: 280,                        // largeur du tissu en cm (tissus au mètre)
  statut: 'en-stock',
  images: [],                        // [] = nuancier dessiné automatiquement
  description: 'Un satin de coton lumineux, au tombé fluide.',
  tailles: [{ taille: 'Au mètre', prix: 85 }],   // → « 85 DH HT / m »
},
```

- **Nouvelle catégorie** : ajoutez une ligne dans `WZ_CATEGORIES` (partie 3 du fichier), ex. `{ id: 'rideaux', nom: 'Rideaux & voilages' },`. Les onglets se créent seuls, dans l'ordre de la liste.
- **Ordre d'affichage** : les articles s'affichent dans l'ordre du fichier (tri « sélection »). Remontez un bloc pour le mettre en avant.
- **Les tissus au mètre** (percale, coton de soie, lin, coton extérieur) sont « Prix sur devis » : complétez `prix` et `laize` dès que vous les avez.

---

## 4. Lancer une promotion

**Remise en % sur tout l'article, avec date de fin automatique :**

```js
promo: { remise: 15, label: '-15 %', jusqua: '2026-12-31' },
```

- Le badge « -15 % » apparaît, l'ancien prix est barré, le filtre « En promotion » s'affiche.
- Le **lendemain de la date `jusqua`**, la promo disparaît toute seule (heure de Marrakech). Rien à défaire.
- Option : `debut: '2026-12-20'` pour programmer une promo à l'avance.

**Prix promo ciblé sur une seule taille :**

```js
{ taille: '160 × 200 cm', prix: 230, prixPromo: 199 },
```

**Mettre un article en avant** : `nouveau: true` → badge « Nouveau ».

---

## 5. Gérer les disponibilités

| `statut:` | Ce que voit le client |
|---|---|
| `'en-stock'` | Pastille verte « En stock » |
| `'stock-limite'` | Badge « Stock limité » (incite à commander) |
| `'sur-commande'` | Badge « Sur commande » |
| `'rupture'` | Badge « Rupture », bouton d'ajout retiré, remplacé par **« Me prévenir sur WhatsApp »** (vous recevez la demande) |

**Retirer temporairement un article** sans le supprimer : `masquer: true`.

---

## 6. Photos, couleurs, coordonnées

**Photos**
1. Préparez vos photos en **JPG ou WebP, environ 1200 px de large, format vertical 3:4, moins de 200 Ko** (compressez gratuitement sur [squoosh.app](https://squoosh.app)).
2. Déposez-les dans `assets/img/photos/` (vos 10 photos actuelles y sont déjà, optimisées).
3. Déclarez-les dans `WZ_PHOTOS` : `serviettesBlanches: IMG + 'serviettes-blanches.jpg',`
4. Utilisez-les : `images: [PHOTOS.serviettesBlanches],` — plusieurs photos = galerie avec vignettes et zoom.

> Les photos du hero, de l'atelier, de l'hôtellerie et du magasin sont écrites directement dans `index.html` (cherchez `assets/img/photos/`). Pour en changer une, remplacez simplement le nom du fichier.

**Couleurs** — `couleurs: ['Blanc', 'Écru', 'Vert']` : le filtre « Couleur » avec pastilles apparaît dès qu'au moins deux couleurs existent dans le catalogue. Teinte exacte : `{ nom: 'Bleu canard', hex: '#1F6F73' }`.

**Coordonnées** — tout est dans `WZ_CONFIG` en haut du fichier : WhatsApp, téléphone, e-mail, adresse, horaires (l'indicateur « Ouvert maintenant / Fermé · ouvre demain à 8h30 » se calcule seul), Instagram, Facebook, TikTok (vide = masqué). Une modification ici se répercute partout : en-tête, menu, magasin, pied de page, boutons WhatsApp.

---

## 7. ⭐ Piloter le catalogue depuis Google Sheets (recommandé au quotidien)

Vous modifiez un tableur — depuis votre téléphone si besoin — et le site se met à jour, sans toucher au code. **C'est déjà intégré au site**, il suffit de l'activer.

**Mise en place (une seule fois, 10 minutes)**
1. Allez sur [sheets.google.com](https://sheets.google.com) → **Fichier › Importer › Importer** → choisissez `catalogue-modele.csv` (séparateur : virgule). Votre catalogue complet apparaît.
2. **Fichier › Partager › Publier sur le web** → choisissez la feuille → format **« Valeurs séparées par des virgules (.csv) »** → **Publier**. Copiez l'adresse obtenue.
3. Dans `js/catalogue.js`, collez-la : `googleSheetCsv: 'https://docs.google.com/spreadsheets/d/e/…/pub?output=csv',`
4. Remettez le site en ligne une dernière fois. C'est fini.

**Ensuite, au quotidien** : modifiez le tableur, le site suit (Google met jusqu'à ~5 minutes à publier).

**Comment lire le tableur**
- **Une ligne = une taille.** Un drap-housse en 2 dimensions = 2 lignes avec le même `id`. Les infos générales (nom, description, photos…) se lisent sur la première ligne de chaque `id`.
- Listes (usages, couleurs, photos) : séparez par `|` → `Chambre | Hôtellerie`.
- `prix` vide = « Prix sur devis ». `remise` = % de promo, `promo_jusqua` = date de fin `2026-12-31`.
- `statut` : `en-stock`, `stock-limite`, `sur-commande`, `rupture`. `masquer` / `nouveau` : écrivez `oui`.
- `images` : un raccourci (`litLodge`) ou une adresse complète d'image.

**Sécurité** : si Google Sheets est inaccessible, le site affiche automatiquement le catalogue de `catalogue.js`. Il n'est jamais vide.

**Astuce** : pour réexporter à tout moment le catalogue du fichier en CSV, ouvrez le site, appuyez sur F12 › Console, tapez `WZ_ADMIN.exportCSV()`.

---

## 8. Quelle solution pour la suite ?

| Solution | Pour qui | Coût | Verdict |
|---|---|---|---|
| **`catalogue.js`** (actuel) | Modifications rares, une personne à l'aise avec un fichier texte | Gratuit | ✅ Parfait pour démarrer |
| **Google Sheets** (intégré, partie 7) | Prix et stocks qui bougent souvent, plusieurs personnes, depuis le téléphone | Gratuit | ⭐ **Recommandé maintenant** |
| **Panneau admin léger** (Decap CMS sur Netlify) | Formulaires « Ajouter un article » avec envoi de photos | Gratuit | Bonne étape suivante si vous ajoutez beaucoup de photos |
| **Boutique complète** (Shopify, WooCommerce) | Paiement en ligne, gestion de stock en quantités, livraison | Abonnement mensuel (à partir d'environ 300 DH/mois) | Seulement si vous voulez encaisser en ligne |

Pour une maison qui vend surtout aux hôtels, riads et particuliers via WhatsApp, **Google Sheets + ce site** couvre l'essentiel, sans abonnement.

---

## 9. Mettre le site en ligne

Le site est 100 % statique : aucun serveur à gérer.

- **Le plus simple — Netlify Drop** : allez sur [app.netlify.com/drop](https://app.netlify.com/drop), glissez-déposez le dossier du site → vous obtenez une adresse en une minute. Ajoutez ensuite votre nom de domaine (ex. `wagarzam.ma`) dans les réglages.
- **Alternatives** : Cloudflare Pages, GitHub Pages, ou n'importe quel hébergeur (copiez simplement les fichiers par FTP).
- **Mise à jour** : refaites un glisser-déposer du dossier (ou, avec Google Sheets, plus besoin de republier pour les prix).
- **Adresse officielle** : les adresses `wagarzamtiss.com` sont déjà renseignées dans `index.html` (aperçu WhatsApp/Facebook, fiche Google). Si vous changez de domaine, remplacez-les.

---

## 10. Démo client : les bons réflexes

- **Rejouer l'intro** : ajoutez `?intro` à l'adresse (ex. `monsite.ma/?intro`). Sans cela, l'intro ne se joue qu'**une fois par visite**, pour ne pas lasser.
- **Partager un article précis** : chaque fiche a son lien (`…/#produit=drap-housse-coton`) et un bouton « Partager cet article » — idéal en réponse WhatsApp ou en story Instagram.
- **Montrer le parcours complet en 60 secondes** : intro → filtre « Hôtellerie » → fiche drap-housse (zoom, taille, quantité, couleur) → « Ajouter au devis » → serviettes → devis → « Envoyer sur WhatsApp » : le client voit arriver un message propre, chiffré, prêt à traiter.

---

## 11. Points à vérifier de votre côté

J'ai repris vos informations telles quelles ; ces points méritent un coup d'œil :

1. **Téléphone** : votre fiche PDF indique **06 61 40 05 12** (utilisé partout sur le site) ; l'annuaire sidi-ghanem.com indique **+212 661 41 95 73**. Gardez le bon dans `WZ_CONFIG`.
2. **Housse de couette polycoton** : 220 × 240 est à 350 DH alors que la 240 × 260 (plus grande) est à 300 DH — comme sur votre fiche. Inversion possible ?
3. **Couettes coton** : votre fiche liste à la fois 240/220 (300 DH) et 220/240 (250 DH) — repris tels quels.
4. **« Le lite »** (3 500 / 3 000 DH) : affiché « Le Lit — Literie & matelas » avec une description générale ; précisez la composition exacte.
5. **Tissus au mètre** : prix et laize à compléter ; **TikTok** : adresse à ajouter.
6. **Stocks** : tous les articles sont « En stock » par défaut.
7. **Domaine** : le site est configuré pour `wagarzamtiss.com` (partie 9).
