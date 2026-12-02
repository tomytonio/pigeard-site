# CLAUDE.md — Mémoire du projet Pigeard

> **Consigne permanente : tenir ce fichier à jour.** À chaque changement notable
> (hébergement, workflow, fonctionnalité transverse, convention), mettre à jour la
> section concernée dans le même commit que le changement. Le propriétaire
> (Antoine, non-développeur) compte sur ce fichier pour que chaque nouvelle
> session soit opérationnelle immédiatement.

## Le projet

Site vitrine statique (HTML/CSS/JS pur, aucune compilation) de **Pigeard
Opticiens**, maison familiale d'opticiens depuis 1863 — magasins à
Nogent-le-Rotrou, Brou et La Loupe. Tout est en **français** : contenu, commits,
commentaires de code, échanges avec le propriétaire.

- ~76 pages HTML à la racine, très travaillées SEO (JSON-LD, sitemap, llms.txt).
- Les pages `marque-*.html` + les grilles + `sitemap.xml` + le nombre de
  marques françaises de l'accueil (`index.html`, marqueurs `GEN:stat-france`)
  + les puces « Nouveau » de l'accueil (marqueurs `GEN:nouveautes`)
  sont **générés** par `tools/build_static.py` à partir de `assets/data/*.json` — ne pas les éditer à
  la main pour le contenu ; le workflow GitHub `build-static.yml` les régénère
  automatiquement quand les JSON changent sur `main`.
- Le propriétaire édite textes/photos via **Pages CMS** (config `.pages.yml`).
  `GUIDE-EDITION.md` est son mode d'emploi : le garder simple et non technique.

## Hébergement & publication (⚠️ à jour au 2026-07-10)

- **Hostinger VPS** (Docker + nginx), config dans `deploy/nginx-vitrine.conf`.
  **Netlify est abandonné** — `netlify.toml` supprimé le 2026-11-19 à la
  demande du propriétaire. Si le robot Netlify commente encore une PR, c'est que
  l'application Netlify reste reliée au dépôt côté Netlify/GitHub (à
  déconnecter par le propriétaire) : ignorer ses previews.
- Le serveur fait un `git pull` de `main` **toutes les 5 minutes** : fusionner
  dans `main` = mise en ligne sous ~5 min sur https://www.pigeard-opticiens.fr.
- **Workflow validé par le propriétaire** : Claude développe sur sa branche,
  ouvre une PR, puis **la fusionne lui-même** dans `main` (pas d'attente de
  validation), et vérifie ensuite le site en production (`curl` sur le HTML +
  les assets, ~10 min après la fusion).
- **Exception automatique** (accord du propriétaire, 2026-11-05) : le programme
  `scripts/site_activer.py` du dépôt `Video` (tâche Windows horaire sur le PC
  d'Antoine) pousse **directement sur `main`** des commits « Vidéos d'Iris : …
  [automatique] » qui ne modifient que les cartes de `videos-iris.html` (voir
  « Iris et ses vidéos »). Toujours `git pull` avant de travailler.
- nginx : redirection domaine nu → www, 404 personnalisée, gzip, redirections
  301 des anciennes URLs Shopify (QR codes imprimés !), fichiers de travail
  (`.md`, `.py`, `/tools/`, `/deploy/`…) non servis au public, et depuis le
  2026-09-08 refus de tout chemin commençant par un point (`/.git/`,
  `/.claude/`, `/.gitignore`…, sauf `/.well-known/`).
- **Une modification de `deploy/nginx-vitrine.conf` n'est active qu'après
  recréation du conteneur sur le VPS** : en SSH root,
  `sh /docker/pigeard-vitrine/repo/deploy/recharger-nginx.sh` (attendre que
  le `git pull` automatique ait récupéré la fusion, ~5 min). Un simple
  `nginx -s reload` **ne suffit pas** : la conf est montée fichier par fichier
  dans le conteneur et git remplace ce fichier à chaque pull (nouvel inode),
  donc le conteneur relit l'ancienne version — constaté le 2026-09-09.
  Contrôle : `curl -sI https://www.pigeard-opticiens.fr/.git/HEAD` doit
  renvoyer 404.
- Cache : HTML `no-cache`, CSS/JS 1 h, images/polices 30 j, JSON 5 min. Par
  précaution, bumper le paramètre `?v=` des `<link>`/`<script>` lors d'une
  modification de `site.css`/`site.js` (convention existante).

## Postes de travail & synchronisation

- Le site est géré depuis **plusieurs endroits** : le(s) PC d'Antoine (Claude
  Code local), les sessions Claude sur le web/mobile, Pages CMS et le robot
  GitHub Actions. **Le dépôt GitHub est le seul lien entre eux** — les sessions
  ne communiquent jamais directement ; tout ce qui doit être partagé doit être
  commité et poussé.
- Règles pour chaque session, locale ou en ligne : **toujours `git pull` avant
  de travailler** ; **jamais de fin de session avec du travail non poussé** ;
  jamais de `push --force` sur `main`.
- Pour installer un nouveau poste : suivre `CONFIGURATION-NOUVEAU-PC.md` (à la
  racine). Ce document ne sert qu'au premier démarrage ; ensuite, c'est le
  présent fichier qui fait foi.

## Structure & design system

- `assets/css/site.css` : design system partagé (thème sombre chaud). Variables
  clés dans `:root` : `--vert` #7E8C5A (accent), `--encre` #26231C, `--camel`
  #D1A379, `--creme`, `--noir` ; polices `--serif` Playfair Display, `--sans`
  Karla, `--hand` Reenie Beanie (manuscrite) — toutes auto-hébergées
  (`assets/css/fonts.css`).
- `assets/js/site.js` : moteur commun (GSAP + ScrollTrigger + Lenis, chargés
  depuis `assets/js/vendor/`).
- Logo lunettes : `assets/brand/lunette-white.svg` (et déclinaisons).
- **Menu mobile** (bloc « Menu mobile » de `site.js`, depuis le 2026-11-12) : le
  bouton ☰ annonce son état (`aria-expanded`, `aria-controls`), Échap ferme le
  menu, le focus passe sur la croix (deux images après l'ouverture : avant, le
  menu est encore `visibility:hidden`) puis revient au ☰, et la page ne défile
  plus derrière (`lenis.stop()` / `start()`, sans toucher à `overflow` : aucun
  décalage). Zones de toucher élargies par un `::after` invisible (44 × 48 px
  pour le ☰ dessiné en 22 × 28 px, 47 × 50 px pour la croix) : ne pas les
  retirer, le dessin n'a pas bougé.
- **Taille et police du menu** (2026-11-13, demande du propriétaire) : liens du
  menu PC (`.nav-links a`) de 14 px à 981 px de large jusqu'à 16 px dès ~1250 px
  (`clamp`, écart entre liens 22 → 36 px ; au plus étroit il reste 32 px de
  part et d'autre), en **blanc** (`--blanc-chaud`, plus le gris `--muted`) ;
  le survol affiche le trait vert de la page active. Fond derrière les liens
  contrôlé sur toutes les pages (luminance max 77/255 : contraste ≥ 6:1). Menu téléphone (`.mobile-menu a`) en **Karla 600**
  (`--sans`) au lieu du Playfair, jugé plus moderne. Contrôlé sans débordement
  de 320 px à 1920 px. Depuis le 2026-11-30, 6e onglet « Carte fidélité » (voir
  « Carte de fidélité Revoila ») : 16 px d'espace au plus étroit (981 px).
- **Année automatique** (bloc « Année en cours » de `site.js`, 2026-11-12) : le
  « © AAAA » du pied de page et le compteur « ans de métier » de l'accueil
  (`data-depuis="1863"`) suivent l'année du visiteur. Le texte du HTML
  (« © 2026 », `data-count="163"`) reste le repli sans JS et n'est remplacé que
  si l'année est plus récente : inutile de le modifier chaque 1er janvier.
- Les pages utilisent les **speculation rules** (pré-rendu) et un repli
  `<noscript>` : toute fonctionnalité JS doit rester inoffensive sans JS et en
  pré-rendu.
- `tools/affiches/` : visuels pour les réseaux sociaux (stories, posts) et
  affiches imprimables, composés en HTML avec la charte du site puis rendus via
  Playwright — `rendu-story.mjs` (1080×1920), `rendu-affiche.mjs` (A3
  portrait, PNG 300 dpi + PDF), `rendu-a4.mjs` (A4 `paysage` ou `portrait`,
  PNG 300 dpi + PDF ; 5e argument facultatif : ancre `'#variante'`, comme `rendu-ecran.mjs`) ou `rendu-ecran.mjs` (écrans : PNG en définition simple
  et double, ex. 1080×1920 + 2160×3840 ; 5e argument facultatif : ancre `'#variante'` lue par
  le HTML) ; `rendu-visuel.mjs` (taille libre → JPEG +
  WebP) pour les visuels publiés sur le site (galeries des fiches marques) ;
  `rendu-transparent.mjs` (fond transparent → PNG + WebP, zone rognée par sélecteur). Le blason du Golf du Perche y est redessiné en
  vectoriel (`logo-golf-du-perche.svg`). Visuels produits : la photo fournie
  est détourée sur fond transparent (ex. `brett-le-mans-classic-2026-monture.png`)
  et le logo de la marque vient de son site officiel (ex. `logo-brett.png`) ;
  sources et informations non vérifiables notées en commentaire du HTML. Non
  servis au public (comme tout `/tools/`).

## Journées Privilège 2026 (affiches magasin, 2026-11-03)

- Opération du **15 novembre au 29 décembre 2026** : -50 % sur une sélection
  de montures de grandes marques, mentions « *Sur articles signalés en
  magasin. Voir conditions en magasin. Dispositif médical CE. » Source :
  planning éditorial novembre 2026 de l'agence My Client Is Rich (PDF fourni
  par le propriétaire, page 3 ; non commité, les `*.pdf` sont ignorés par git).
- `tools/affiches/journees-privilege-2026-facing-a4-paysage.html` (A4 paysage,
  fond blanc, posée sur le présentoir des montures en promotion : « Sur cette
  sélection ») ; variante **avec le magasin en fond** (même composition que le
  16:9 retiré, demandée par le propriétaire le 2026-11-03)
  `journees-privilege-2026-facing-a4-paysage-photo.html`, photo
  `journees-privilege-2026-magasin-a4-paysage.jpg` (recadrage du visuel de
  l'agence) ; et, pour l'**écran de la vitrine (format 9:16 vertical**,
  précisé par le propriétaire le 2026-11-03 ; une version 16:9 faite par
  erreur a été retirée),
  `journees-privilege-2026-ecran-vitrine-9x16.html` → PNG 1080×1920 et
  2160×3840 (`node rendu-ecran.mjs <html> <sortie> 1080 1920`). Fond : photo
  du visuel de l'agence (magasin de Nogent-le-Rotrou), recadrée
  `journees-privilege-2026-magasin-9x16.jpg`. La version A4 portrait
  (`journees-privilege-2026-ecran-vitrine-a4.html`, `-magasin.jpg`) reste
  disponible pour une impression en vitrine ; elle ne convient pas à l'écran.
  Rendu A4 : `node rendu-a4.mjs <html> <png> <pdf> paysage|portrait`.
- Ces affiches reprennent les codes du visuel de l'agence, **pas la charte du
  site** : bandeaux noir #000000 / corail #FF635B / vert #6A7959 (relevés au
  pixel), étoile noire « -50% », police **Poppins** (OFL, auto-hébergée dans
  `tools/affiches/polices/`, lettres identiques au visuel de l'agence).
- **Popup animé sur le site** (2026-11-03) : `assets/js/operation.js` +
  `assets/css/operation.css`, chargés par le bloc « Popup d'opération » de
  `site.js` seulement entre `debut` et `fin` de `assets/data/operation.json`
  (JJ/MM/**AAAA**, jours inclus, heure locale du visiteur ; Pages CMS,
  rubrique « Popup opération commerciale ») — réglé sur le 15/11 → 29/12/2026.
  Une fois par visite (`sessionStorage['pg-operation-vu']`), ~1,8 s après la
  fin du loader, jamais en pré-rendu ni sur `mentions-legales.html`. Aperçu :
  `?operation=1` (une fois par visite aussi, depuis le 2026-11-03 à la
  demande du propriétaire : le lien force un nouvel affichage, les pages
  suivantes ne le rejouent pas), `?operation=0`. Une page pré-rendue avec
  une mémoire d'onglet antérieure est prévenue par `BroadcastChannel
  ('pg-operation')` (pré-rendu non testable dans le Chromium automatisé
  d'ici ; canal vérifié entre deux pages ouvertes). Après modification
  de `operation.js`/`.css`, bumper `VERSION` dans ce bloc de `site.js` (puis
  le `?v=` de `site.js`).
  - ≥ 700 px : fenêtre centrée (voile, `aria-modal`, focus gardé, Échap / × /
    clic à côté, défilement et Lenis suspendus). < 700 px : carte compacte en
    bas d'écran **sans voile ni photo**, page utilisable — Google Search
    Central (« Avoid intrusive interstitials and dialogs ») déconseille les
    fenêtres qui masquent le contenu (« may lead to poor search performance »).
  - Corps de carte **blanc** (l'étoile noire chevauche photo et texte : sur
    fond noir sa moitié basse disparaissait). Bandeau corail #F85A52 (texte
    blanc à 3,2:1 ; le #FF635B de l'agence donnait 2,9:1). Bouton corail
    #FF625B à texte foncé, comme `.btn--primary`.
  - Poppins 500/700/800 copiée dans `assets/fonts/` (+ `OFL-poppins.txt`),
    déclarée seulement dans `operation.css`. Photo : recadrage de
    `boutique-nogent-interieur.jpg` (déjà publiée sur le site) →
    `assets/photos/journees-privilege.webp` ; pas la photo du PDF de l'agence.
  - Vérifié en local (Playwright) : 320 → 1920 px sans chevauchement, bornes
    de dates en fuseau Europe/Paris, clavier, une fois par visite, i/s
    inchangées pendant l'animation (CPU ×4).

## Carte de fidélité Revoila (depuis le 2026-11-30)

- Programme des **3 magasins à partir du 1er janvier 2027** (propriétaire, 2026-11-30) :
  carte gratuite dans Apple Wallet / Google Wallet, **5 € de bienvenue** crédités à la
  création, **5 % de cashback** sur chaque achat à partir de 10 €, **parrainage 10 € + 10 €**
  (versés à la première visite du filleul), **sans date d'expiration**. Confirmé par la
  configuration publique du programme sur la page d'inscription Revoila (`welcomeBonus` 5,
  `cashbackRate` 0,05, parrainage 10 / 10, date de naissance obligatoire). Modalités
  d'utilisation de la cagnotte non précisées → non écrites.
- Page `carte-fidelite.html` (sources en commentaire du `<head>`, FAQ + JSON-LD identiques),
  **6e onglet du menu** (« Carte fidélité », « Fidélité » sous 1240 px : classes `nl-long` /
  `nl-court`, écart resserré dans `site.css`, sinon le menu passe sur deux lignes entre 981 et
  1100 px), menu mobile, pied de page (« La maison »), sitemap, `llms.txt`.
- Inscription : lien Revoila `https://client.revoila.app/enroll/a39790f9-c9c0-4f22-81fa-715c67052049`
  (langue selon le navigateur ; **nouvelle carte du 2026-11-30**, l'ancien lien `f1d5def5-…` ne doit plus
  servir) et QR code SVG en ligne repris tel quel du code Revoila (contenu décodé = ce lien). **Badges
  officiels** Apple (« Ajouter à l'app Cartes Apple », nom français d'Apple Wallet) et Google
  (« Ajouter au Google Wallet »), demandés par le propriétaire le 2026-11-30, dans
  `assets/photos/carte-fidelite/badge-*-fr.svg` : fichiers des marques **non modifiés**, même
  hauteur, **jamais animés** (ni entrée GSAP, ni `.reveal`, ni survol), pas d'ombre ni de version
  atténuée. Les deux mènent au même formulaire Revoila (il détecte l'appareil ; aucun paramètre
  pour présélectionner le wallet) ; le JS met seulement le badge de l'appareil du visiteur en
  premier. Écart connu : Google demande que son bouton appelle directement son API. Ne jamais
  publier un lien `client.revoila.app/refer/…` ni `api.revoila.app/wallet/…` : ils sont personnels.
- Visuels : en tête de page, **illustration « pass »** de la carte dans un téléphone
  (`tools/affiches/carte-fidelite-pass.html` → `assets/photos/carte-fidelite/carte-fidelite-pass.png|webp`,
  fond transparent, `node rendu-transparent.mjs carte-fidelite-pass.html
  ../../assets/photos/carte-fidelite/carte-fidelite-pass 440 700 2 .pass`) : fond #1f1f1f (couleur
  du programme chez Revoila), bandeau = bannière 1128 × 480 de la carte (dépôt Holding,
  `documents/modeles/carte-fidelite/` → `carte-fidelite-pigeard.*`), cagnotte 5,00 € (bonus de
  bienvenue), QR code d'inscription ; légende « Illustration ». Image de partage
  `og-carte-fidelite.*` (`tools/affiches/og-carte-fidelite.html`, `rendu-visuel.mjs`). Le logo
  du code Revoila (hébergé chez Google) n'est pas chargé : aucune ressource tierce.
- Avantages en **liste à puces** dans l'en-tête (demande du propriétaire : plus lisible qu'une
  phrase) ; le bandeau d'atouts qui répétait la liste a été retiré.
- **Accueil** : section `#fidelite` juste **après les avis** (demande du propriétaire, 2026-11-30) :
  pastille « Nouveau · dès le 1er janvier 2027 » (remplacée par « Nouveau dans nos 3 magasins » à
  partir du 1er janvier, JS en bas de `index.html`), titre « Votre fidélité, récompensée », les 5
  avantages en liste, boutons « Découvrir la carte » (page) et « Obtenir ma carte » (lien Revoila
  direct), illustration « pass » (`loading="lazy"`). Styles `.fid-*` dans le `<style>` de `index.html`.
- **Écran vitrine 9:16** (2026-11-30) : `tools/affiches/carte-fidelite-ecran-vitrine-9x16.html` →
  PNG 1080×1920 et 2160×3840, en deux versions : pastille « Nouveau · dès le 1er janvier 2027 »
  (`node rendu-ecran.mjs carte-fidelite-ecran-vitrine-9x16.html carte-fidelite-ecran-vitrine-9x16
  1080 1920`, jusqu'au 31/12/2026) et « Nouveau dans nos 3 magasins » (même commande, sortie
  `carte-fidelite-ecran-vitrine-9x16-permanente`, 5e argument `'#permanente'`). **Le cashback de
  5 % est le grand titre** (demande du propriétaire, 2026-12-01) : même construction que
  l'affiche du 30/11, où la grande ligne corail en italique dit « 5 % de cashback » (124 px, la
  taille du titre d'origine), avec le slogan « Votre fidélité, récompensée. » sur une ligne
  au-dessus et « sur chaque achat dès 10 € » en dessous ; puis la carte (bannière), les 4 autres
  avantages en liste et le grand QR code d'inscription (code Revoila tel quel, décodé et vérifié
  sur les rendus) avec les badges Apple / Google (Apple prévoit son badge sur un support imprimé
  accompagné d'un QR code). La ligne « 5 % de cashback » de la liste et la pastille « 5 %
  remboursés » de la carte ont été retirées (redites). Nouveau lien d'inscription → refaire le QR
  et les rendus.
  - **Rester simple** (retour du propriétaire, 2026-12-01) : un premier essai avec un « 5 % »
    géant (390 px, sur toute la largeur, carte réduite) a été jugé « trop gros » le jour même ;
    il voulait « quelque chose de plus simple ». Pour mettre un élément en avant sur une affiche
    validée, garder sa construction et changer la hiérarchie des textes, sans la refondre.
  - **Chiffres dans un titre** : par défaut, Playfair Display dessine des chiffres elzéviriens
    (le 5 descend sous la ligne, le % le dépasse) ; ajouter `font-variant-numeric:lining-nums`
    (chiffres alignés, présents dans la police auto-hébergée, romain et italique).
- **Affiche A4 portrait** pour les magasins (2026-11-30) : `tools/affiches/carte-fidelite-affiche-a4.html`,
  déclinaison imprimable de l'écran 9:16 dans sa composition du 2026-11-30 (titre en grand, carte à
  gauche, 5 avantages à droite dont le cashback, grand QR code de 57 mm avec les badges) : le
  cashback en grand titre du 2026-12-01 n'a été demandé que pour l'écran, l'affiche A4 n'a pas été
  modifiée. Deux versions, PNG 2480×3508 (300 dpi) + PDF A4 (les PDF ne sont pas
  commités, `*.pdf` ignoré : les refaire avec la commande) : `node rendu-a4.mjs
  carte-fidelite-affiche-a4.html carte-fidelite-affiche-a4.png carte-fidelite-affiche-a4.pdf portrait`
  (« dès le 1er janvier 2027 ») et même commande avec les sorties `carte-fidelite-affiche-a4-permanente.*`
  et `'#permanente'` en 5e argument. Fond sombre jusqu'au bord, contenu à ≥ 12 mm du bord. QR décodé et
  vérifié sur les deux rendus. Nouveau lien ou avantage → refaire aussi cette affiche.
- RGPD : flux F11 de l'état des lieux, paragraphe `mentions-legales.html#carte-fidelite`.
- Changement d'avantage (taux, bienvenue, parrainage, seuil) : mettre à jour
  `carte-fidelite.html` (meta, og, twitter, JSON-LD, liste de l'en-tête, pastilles, étapes,
  parrainage, FAQ), la section `#fidelite` de `index.html`, `llms.txt`, le visuel « pass » et
  l'image de partage. Changement de lien d'inscription : `carte-fidelite.html` (6 liens + QR
  code), `index.html` (bouton « Obtenir ma carte ») et le QR code du visuel « pass » (à re-rendre,
  puis changer son `?v=` dans les deux pages : les images restent 30 jours en cache).

## Page « Laissez-nous un avis » (depuis le 2026-12-02)

- `avis.html` : lien unique à mettre sur les **cartes de fidélité Revoila**
  (https://www.pigeard-opticiens.fr/avis.html) et lien « Laissez-nous un avis »
  du pied de page (colonne « La maison », toutes les pages + gabarit de
  `build_static.py`). Trois cartes magasin, chacune entièrement cliquable vers
  la fiche avis Google, par les **liens courts fournis par le propriétaire** :
  Nogent `https://s06.fr/kfszlp`, Brou `https://s06.fr/sm57dn`, La Loupe
  `https://s06.fr/inhn4n` (`s06.fr` bloqué depuis les sessions Claude en ligne :
  destination non vérifiée, à tester sur un téléphone).
- `noindex,follow`, hors sitemap et hors `llms.txt` (page utilitaire). Ni note
  ni nombre d'avis affichés (rien à périmer). Le popup d'opération ne
  s'y affiche pas (même exclusion que les mentions légales, bloc « Popup
  d'opération » de `site.js`).
- Règles Google sur les avis : la page s'adresse à tous les clients, sans
  filtrer les mécontents ni offrir de contrepartie — ne pas y ajouter de
  récompense (cashback, cadeau) ni de « si vous n'êtes pas satisfait,
  contactez-nous plutôt ».
- Liens sortants décrits dans les mentions légales (« Services tiers
  accessibles par lien ») et dans le flux F6 de l'état des lieux RGPD.

## Équipe : aperçu de l'accueil (depuis le 2026-10-08)

- Section « Les visages de la maison » de `index.html` (`#teamPiles`, CSS
  `.pile*` dans `site.css`) : **une pile de polaroïds par magasin** contenant
  toute l'équipe (7 / 3 / 3), compteur « N visages », prénoms en texte, lien
  vers l'ancre du magasin sur `equipe.html` (`#nogent-le-rotrou`, `#brou`,
  `#la-loupe`). Remplace la grille de 8 portraits, qui laissait croire que
  l'équipe se limitait à 8 personnes (retour du propriétaire).
- La dernière photo d'une pile est dessus ; positions par rang
  (`:nth-last-child`), donc aucun réglage par photo. Le JS en bas de
  `index.html` « feuillette » la pile (photo du dessus → dessous) au survol /
  focus clavier, et une seule fois à l'arrivée. Sans JS : pile fixe.
- L'équipe n'est pas dans Pages CMS. Arrivée ou départ : mettre à jour à la
  main `equipe.html` (cartes, « N visages », méta description « 13
  collaborateurs », « Treize passionnés ») **et** `index.html` (photo dans la
  pile, compteur, prénoms, bouton « Rencontrer les 13 visages »).
- Photo d'une pile ajoutée ou remplacée : refaire sa vignette réduite (voir
  « Vignettes réduites de l'accueil » ci-dessous).

## Vignettes réduites de l'accueil (depuis le 2026-11-12)

- Sur `index.html`, les 13 portraits des piles, le portrait d'Iris et 4 tuiles
  Instagram (ambiance-1, ambiance-2, optikid, gen-atelier) sont affichés en
  petit : chacun a une copie réduite `<nom>-petit.webp` à côté de l'original
  (600 px de haut pour les portraits, 600 px de petit côté pour les tuiles),
  proposée au navigateur avec la grande : `<source srcset="…-petit.webp 400w,
  ….webp 800w" sizes="…">`. Gain mesuré sur l'accueil mobile : 896 → 456 Ko
  d'images chargées au défilement. Les autres pages gardent les originaux.
- `tools/vignettes.py` les fabrique (`--force` pour tout refaire, `--liste`
  pour afficher les largeurs « NNNw » à reporter dans `srcset`). À relancer
  quand une de ces photos est remplacée.
- **`sizes` dit au navigateur la largeur dont l'image a besoin**, cadrage
  « cover » compris (une photo plus large que son cadre doit couvrir la
  hauteur) : piles 102 px ≤ 700 px d'écran puis 198 px (plus pour les photos
  moins étroites que 2:3) ; tuiles = côté du carré × rapport largeur/hauteur de
  la photo. Tant que `sizes` ne sous-estime pas, le navigateur ne choisit la
  vignette que si elle suffit : jamais d'image agrandie (contrôlé le
  2026-11-12 sur 23 largeurs × 7 densités d'écran, 0 agrandissement). Mise en
  page de ces blocs modifiée → revoir `sizes`.
- Pas de vignette pour `gen-eyewear-paper` (déjà chargée en grand par la
  section Marques) ni `mag-nogent` (gain de 8 Ko seulement).

## Iris et ses vidéos (depuis le 2026-11-05)

- **Iris** : assistante virtuelle créée par IA, présentatrice des vidéos courtes de la maison
  (fabriquées sur le PC d'Antoine, studio HyperFrames + dépôt `Video` ; publiées via l'appli Pigeard
  et Buffer). Portrait fourni par le propriétaire : `assets/equipe/ia/iris.*`.
- **`equipe.html`, partie 04 « Iris, l'IA de la maison »** (`#ia`, après La Loupe) : séparateur
  `.mag-cover--ia` dont la photo est le **portrait d'Iris** (pastille « IA », cadre 4:5) et bloc
  `.ia-bandeau` vers les vidéos. **≥ 981 px : trois colonnes titre | portrait | vidéos** (gain de
  place demandé) ; en dessous, une colonne titre → portrait → bandeau (« comme les équipes
  magasin »). Mention « Iris est un personnage créé par intelligence artificielle… » dessous. Iris
  n'est **pas** comptée dans « 13 collaborateurs » ni dans le JSON-LD `employee`.
- **`videos-iris.html`** (dans le sitemap et `llms.txt`) : une carte par vidéo (vignette 9:16 dans
  `assets/videos-iris/<ep>.webp|jpg` tirée du rendu, date, durée, thème `data-theme`, mots-clés
  `data-mots`, légende validée), filtres par thème et loupe de recherche (accents ignorés, lien
  direct `?q=`). Sans JS : toutes les cartes visibles, pas d'outils. Un filtre de thème sans vidéo
  est retiré (les styles `.vcard--bientot` restent pour annoncer une vidéo à venir).
- **Lecture sur le site via YouTube** (choix du propriétaire) : `data-youtube` vide = pas de bouton
  ▶ ; l'identifiant YouTube (11 caractères) rend la carte lisible : fenêtre d'accord (CNIL, FAQ
  cookies q. 23 : finalités, liens FR Google, refus = lien direct, retrait sous le lecteur), puis
  lecteur `youtube-nocookie.com`. Rien n'est chargé depuis YouTube avant « Accepter et lire »
  (flux F10 de l'état des lieux RGPD, paragraphe dédié des mentions légales).
- **Ajouter une vidéo** (Claude, au moment de l'envoi de la vidéo, avec le même accord) : copier
  une carte existante.
  - Vignette dans `assets/videos-iris/<ep>.jpg` + `.webp`, où `<ep>` est le nom de l'épisode dans
    le dépôt `Video`. C'est ainsi que le programme reconnaît la carte ; on peut aussi poser
    `data-ep="<ep>"`.
  - `data-youtube=""`, date prévue, thème, mots-clés, légende validée, liens vers les comptes.
  - Toutes les vidéos sortent sur Instagram, TikTok et YouTube (décision du 2026-11-05).
  - Comptes : Instagram @pigeard.opticiens, TikTok **@pigeard.opticiens** (anciennement
    @iris_pigeard, renommé le 2026-11-06 : l'ancien lien ne répond plus), YouTube @PigeardOpticiens.
- **Activer une vidéo : automatique** (`scripts/site_activer.py` du dépôt `Video`, tâche Windows
  « Pigeard - vidéos sur le site », toutes les heures et à l'ouverture de session).
  - Il traite chaque carte à `data-youtube=""`. Il lit l'état dans l'appli Pigeard et vérifie que
    la vidéo YouTube est publique (oEmbed 200).
  - Il renseigne alors `data-youtube`, la date de sortie (« 6 nov. ») et les liens des
    publications, puis pousse sur `main`.
  - Il travaille dans un clone réservé (`~/Projets/automatisation/pigeard-site`).
  - Journal : `~/Projets/automatisation/site-activer.log`. Essai sans écriture : `--essai`.
  - **Ne pas changer** les classes `vcard`, `vc-date`, `vc-liens` ni l'attribut `data-youtube`
    sans adapter ce programme.
  - Activation manuelle (secours) : même opération à la main, après la vérification oEmbed.
- **Écran vitrine 9:16** (2026-11-06) : `tools/affiches/iris-videos-ecran-vitrine-9x16.html` → PNG
  1080×1920 et 2160×3840 (`node rendu-ecran.mjs <html> <sortie> 1080 1920`). Portrait d'Iris,
  « L'optique, en vidéos ludiques », thèmes des vidéos, QR code vers `videos-iris.html`
  (`qr-videos-iris.svg`, npm `qrcode`), bandeau « suivez-nous ! » avec les logos YouTube, Facebook,
  Instagram, TikTok (tracés Simple Icons, CC0) et les comptes. Le texte dit « sur notre site et nos
  réseaux » : les vidéos ne sortent pas sur Facebook (décision du 2026-11-05), Facebook n'est que
  dans « suivez-nous » (demande du propriétaire). Règles de marque notées en commentaire du HTML ;
  Instagram demande une autorisation pour la publicité extérieure (« out-of-home advertising »).
- État au 2026-11-06 : **myopie** lisible (`5o0Wwe_pOeA`, YouTube seulement) ; **polarisé**
  programmée le vendredi 6/11 à 18 h, **presbytie** le lundi 9/11 à 17 h 30 et **progressifs** le
  jeudi 12/11 à 17 h (Instagram, TikTok, YouTube), activées automatiquement à leur sortie.

## Impression 3D en magasin — OOmade (depuis le 2026-10-14)

- Service des **3 magasins** (propriétaire, 2026-10-14) : dépannage de lunettes
  cassées — monture imprimée à la forme des verres, verres d'origine remontés,
  **30 €**, **une vingtaine de minutes**, **ouvert à tous** — et montures sur
  mesure imprimées en magasin. Solution **OOmade** (oomade.com, société FTA),
  imprimante **Bambu Lab P1S**.
- Page dédiée `impression-3d.html` (sources en commentaire du `<head>`, FAQ +
  JSON-LD avec l'offre à 30 €). Accueil : volontairement **discret** (demande
  du propriétaire) — simple pastille « Nouveau : impression 3D & dépannage »
  dans la carte 01 « Lunettes sur mesure » (`.svc-card--duo` : lien étiré sur
  le titre + pastille cliquable, styles dans `index.html`). `services.html` :
  section `#impression-3d` en tête + lien dans le hero. Sitemap
  (`build_static.py`) et `llms.txt` à jour.
- Photos : **uniquement** la Bambu Lab P1S fournie par le propriétaire
  (`assets/photos/impression-3d/bambu-lab-p1s.*`, détourée, alpha érodé de
  2 px contre le liseré blanc) + l'image de partage `og-impression-3d.*`
  (1200×630, composée dans `tools/affiches/og-impression-3d.html`, rendu
  `rendu-visuel.mjs`). Ne pas reprendre de photos d'oomade.com : leurs
  mentions légales interdisent la reproduction sans accord écrit de FTA. Une
  2e photo fournie (imprimante + 2 montures) était identique à
  `oom13-proto-duo.jpg` d'oomade.com (dont une monture en acétate) : retirée
  le 2026-10-14 sur décision du propriétaire, à remettre seulement avec
  l'accord écrit de FTA ou une photo prise dans un magasin Pigeard.
- **Écran vitrine 9:16** (2026-11-04) : `tools/affiches/impression-3d-ecran-vitrine-9x16.html`
  → PNG 1080×1920 et 2160×3840 (`node rendu-ecran.mjs <html> <sortie> 1080 1920`),
  charte du site (Playfair / Karla / Reenie Beanie, vert, corail, halo crème),
  photo de la P1S, nom « OOmade » en texte seulement. Il annonce un dépannage
  **en 30 minutes** (propriétaire, 2026-11-04 : « désormais en 30 mn ») ; le
  site dit encore « une vingtaine de minutes » — non modifié, en attente de
  décision du propriétaire (liste des endroits ci-dessous).
- Changement de tarif ou de délai : mettre à jour `impression-3d.html`
  (`<title>`, meta description, og:description et twitter:description, hero,
  atouts, encart tarif, étape 03, FAQ **et** les deux JSON-LD), `services.html`
  (texte et JSON-LD), `llms.txt` **et la question « lunettes cassées » des FAQ
  des trois pages magasins** (texte visible + JSON-LD).

## Visibilité Google & IA (audit du 2026-11-27)

- Audit fait à la main (9 recherches Google avec Aperçu IA, Bing, fiches Maps) :
  l'IA de Google cite Pigeard sur 8 recherches sur 9 ; absente sur « lunettes sur
  mesure Eure-et-Loir ». Rapport hors dépôt (artefact Claude du propriétaire).
  Requêtes à rejouer fin janvier 2027 pour mesurer l'effet.
- **Pas de note d'avis dans le JSON-LD** (`aggregateRating` retiré de
  `index.html`, `magasins.html` et des 3 pages magasins) : Google ignore les
  notes qu'un commerce publie sur lui-même, et ces chiffres se périmaient. Ne pas
  les remettre.
- Les **pastilles d'avis visibles** (`.g-reviews` de `magasins.html` et des 3
  pages magasins, méta descriptions « Note Google x/5 », encarts « Nos deux autres
  magasins ») restent **statiques** : valeurs du 2026-11-27 (Nogent 4,8 · 53,
  Brou 4,9 · 58, La Loupe 4,8 · 50). Le total de l'accueil (`#avisSous`) est
  remplacé en direct par `avis.js` ; son texte de repli dit 161.
- **FAQ** (`<details class="faq-item">` + JSON-LD `FAQPage`, même style que
  `engagements.html`) sur les 3 pages magasins (rendez-vous, lundi, sur mesure,
  mutuelles, dépannage 3D, Optikid ; basse vision à Nogent) et sur
  `creations.html`. **Le texte visible et le JSON-LD doivent rester
  identiques** ; espace insécable avant « ? ». Tout changement d'horaires, de
  tarif ou de délai touche aussi ces FAQ.
- `creations.html` vise la recherche « lunettes sur mesure » Perche /
  Eure-et-Loir : titre, méta, H1, section `#fabrication` (4 étapes, faits repris
  de `services.html#sur-mesure` : Opti3, Logic Side Carve, acétate du Jura, à
  partir d'environ 300 €), FAQ et JSON-LD `Service` (`#service`, fournisseur
  `#nogent`).
- **Nuance Audio = « lunettes à assistance auditive »**, jamais « appareils » ou
  « aides auditives » (ce n'est pas un dispositif d'audioprothèse ; le centre
  d'audioprothèse est prévu en septembre 2027).
- Organisation (JSON-LD de l'accueil) : `alternateName` « Optique Pigeard » (nom
  des fiches Google), `legalName` « Optique Pigeard SAS », logo
  `assets/brand/favicon-512.png` (fond noir : visible sur fond blanc, le SVG blanc
  ne l'était pas), `sameAs` Instagram, Facebook, TikTok, YouTube.

## Café Nespresso offert pour toute demande de devis (depuis le 2026-10-14)

- Annoncé par le propriétaire (2026-10-14) : pour toute demande de devis,
  commande ou non, on s'installe avec un café Nespresso offert (d'abord
  annoncé « pour toute commande », corrigé le jour même). Mention
  **volontairement discrète** (demande du propriétaire) : note manuscrite
  avec une petite tasse sous l'étape 02 « Conseil & choix de la monture »
  du parcours de `services.html` (`.step-cafe`, styles dans la page) + ligne
  « Engagements » de `llms.txt`.
  Retrait ou changement : ces deux endroits seulement.
- La police manuscrite (Reenie Beanie) n'a pas d'espace insécable (`&nbsp;`
  s'affiche collé) : groupes de mots insécables via `<span class="nw">`
  (`white-space:nowrap`), relâchés sous 420 px (sinon la colonne déborde
  à 320–360 px) où la note passe à 24 px avec `text-wrap:balance`.

## Logos des marques (page « Nos marques »)

- `assets/marques/<slug>.svg|png` : logo de chaque marque, référencé par le champ
  `logo` de `assets/data/marques.json` (chemin depuis la racine). La grille de
  `marques.html` affiche l'image quand le champ existe et retombe sur le nom en
  toutes lettres sinon (champ absent, vide ou image qui ne charge pas).
- Rendu **monochrome** par CSS (`.brand-card img.logo`, filtre
  `brightness(0) invert(1)` : crème, puis blanc au survol) — les fichiers doivent
  donc avoir un **fond transparent** (un fond blanc/coloré deviendrait un
  rectangle blanc). PNG recadrés sur leur contenu, ≤ 600 px de large ; SVG
  autonome (attribut `xmlns` présent).
- Provenance de chaque fichier : `tools/marques-logos-sources.json` (site
  officiel de la marque ; Wikimedia Commons « Public domain » quand le site
  bloque les robots ; réseau Mes Nouvelles Lunettes à défaut — qualité moindre).
  Les logos ne servent qu'à désigner les marques vendues en magasin.
- Le propriétaire remplace un logo via Pages CMS (champ « Logo », média
  `assets/marques`) — voir `GUIDE-EDITION.md`.
- Marques françaises (origine contenant « France », même règle que le filtre
  « France », + carte « Pigeard sur mesure ») : classe `fr` posée par le JS de
  `marques.html` → liseré 1 px bleu-blanc-rouge en dégradé (`.brand-card.fr::before`,
  masque CSS, demandé par le propriétaire le 2026-09-30).

## Nouveautés & visuels des fiches marques (depuis le 2026-09-30)

- Deux champs **facultatifs** de `assets/data/marques.json`, éditables dans
  Pages CMS ; une marque sans ces champs produit exactement la même page
  qu'avant.
- `nouveaute` (texte court, ex. « En magasin dès janvier 2027 ») : bandeau
  « Nouveau chez Pigeard » + encart + rappel sous le CTA de la fiche, pastille
  « Nouveau » sur la grille de `marques.html` (les nouveautés y passent en
  tête), puce sur l'accueil (`GEN:nouveautes`). Vider le champ retire tout.
- `visuels` (liste de `{image, legende, alt, credit}`) : galerie « En images »
  sous le texte de la fiche. Images dans `assets/marques/visuels/` (JPG, un
  `.webp` de même nom est servi en priorité via `<picture>`) ; dimensions lues
  dans les fichiers par `build_static.py` (pas de décalage au chargement) ; la
  1re image devient l'`og:image` de la fiche (1er visuel en JPG de préférence).
- **Droits** : ne pas publier de photos officielles d'une marque sans son
  accord écrit (ex. mentions légales d'anneetvalentin.com : reproduction
  « interdite, sauf autorisation écrite préalable »). À défaut : créations
  originales dans `tools/affiches/` (sources en commentaire), crédit
  « Illustration Pigeard ».
- **Anne & Valentin** (lunetier de Toulouse) : ajoutée le 2026-09-30 pour une
  arrivée en magasin en janvier 2027 (magasin(s) non précisé(s) par le
  propriétaire → textes « chez Pigeard ») ; 3 visuels originaux
  (`tools/affiches/anne-et-valentin-0*.html`). Faits sourcés sur
  anneetvalentin.com (pages À propos, boutique de Toulouse, concepts). La
  marque a un espace Pro (img.anneetvalentin.com, identifiants requis, contenu
  non vérifié) : photos officielles à ajouter au champ « visuels » une fois
  l'accord écrit obtenu.

## Décor des fêtes (depuis le 2026-10-08)

- Bonnet de Noël (velours rouge, fourrure crème, choisi par le propriétaire le
  2026-10-08) posé sur le grand verre de la lunette de l'écran de chargement :
  `noel.js` l'ajoute dans `.pg-loader-logo` si le loader est encore affiché
  (`noel.js` est préchargé en parallèle de `noel.css` ; en général dans la
  première demi-seconde du loader). `loader.js` pose `data-debut` sur l'écran :
  si le bonnet arrive plus de 0,7 s après, il apparaît déjà posé (fondu
  court, classe `pg-bonnet--tard`) au lieu de tomber ; s'il arrive pendant le
  fondu de sortie, il n'est pas ajouté. Largeur de la lunette bornée à 40vh
  (téléphone en paysage : le bonnet dépasse au-dessus de la lunette).
- Guirlande lumineuse sous le menu (+ boules et étoile suspendues ≥ 900 px,
  côté droit ; à gauche aussi sur les pages à `.hero`), neige en canvas sous
  le menu (z-index 8990), sapin tracé + message de saison en tête du pied de
  page. Fichiers : `assets/js/noel.js`, `assets/js/noel-neige.js`,
  `assets/css/noel.css`, réglages `assets/data/noel.json` (Pages CMS, rubrique
  « Décor de Noël »).
- **Neige calculée dans un fil d'exécution séparé** (2026-11-12) : la
  simulation est dans `noel-neige.js`, lancée par `noel.js` dans un Worker
  avec un `OffscreenCanvas` ; la page n'a plus rien à calculer ni à dessiner
  pour la neige (c'était le premier poste de coût sur mobile : accueil
  32 → 52 images/s en défilement, CPU ×4). `noel.js` envoie au fil la taille de
  l'écran, la position de défilement, marche / arrêt (pause du visiteur, onglet
  masqué). **Repli automatique dans la page** (même fichier chargé comme script
  ordinaire, même simulation) si le navigateur n'a pas `OffscreenCanvas`, si le
  fichier ne se charge pas, si le fil signale une erreur ou reste muet 10 s.
  Le fil n'est créé qu'au premier démarrage (jamais en pré-rendu ni tant que la
  neige est en pause). Testé ici sous Chromium seulement ; Safari / iPhone non
  testable d'ici (à regarder sur un téléphone ; coupe-circuit : case « Neige
  qui tombe » de Pages CMS).
- Lumières du sapin du pied de page : en pause quand la carte de vœux est hors
  de l'écran (`PIGEARD.veille`, classe `pg-veille`, voir « Fluidité »).
- **Activation automatique chaque année** entre `debut` et `fin` (JJ/MM,
  défaut 01/11 → 31/01) si `actif` est vrai : le bloc « Décor des fêtes » de
  `site.js` lit le JSON à chaque page et ne charge `noel.css` puis `noel.js`
  qu'en saison (rien d'autre hors saison). Message `messageFetes` jusqu'au
  31/12, `messageVoeux` en janvier (`{annee}` remplacé).
- **Aperçu** : `?noel=1` (mémorisé pour l'onglet, `sessionStorage['pg-noel-apercu']`),
  `?noel=0` l'arrête. Après modification de `noel.js`/`noel-neige.js`/`noel.css`,
  bumper `VERSION` dans ce bloc de `site.js` (puis le `?v=` de `site.js` dans les
  pages) ; `noel.js` lit cette version (`PIGEARD_NOEL_VERSION`) pour charger
  `noel-neige.js`.
- Pause visiteur (WCAG 2.2.2) : bouton rond flottant ≥ 1100 px, liens
  « Arrêter la neige » sous la carte de vœux et dans le menu mobile ; choix
  dans `localStorage['pg-noel-pause']` (listé dans les mentions légales).
  `prefers-reduced-motion` : décor fixe, sans neige ni commandes (contrairement
  au reste du site, voulu pour un effet plein écran continu).

## Flux de données personnelles (RGPD) & skill dédié

- Le site n'embarque **aucun script tiers ni cookie** ; polices, GSAP, Lenis
  et images sont auto-hébergés. **Seule exception, au clic** : le lecteur
  YouTube (`youtube-nocookie.com`) des vidéos d'Iris (`videos-iris.html`),
  chargé seulement après « Accepter et lire » dans une fenêtre d'accord dédiée
  (flux F10 de l'état des lieux RGPD). Les seuls flux sortants vont vers le **n8n
  Pigeard** (`n8n-1zv1.srv1641932.hstgr.cloud`, VPS Hostinger) : formulaire
  de contact (`contact-site`), statistiques de visite maison (`stats-site`,
  `visites-site`, identifiant aléatoire en `sessionStorage`) et avis Google
  affichés sur l'accueil (`avis-site`). Détail et état de conformité :
  `.claude/skills/rgpd-compliance/references/etat-des-lieux.md`.
- **Skill `rgpd-compliance`** (`.claude/skills/rgpd-compliance/`, chargé
  automatiquement par Claude Code sur tous les postes) : procédure d'audit,
  script d'inventaire `scripts/audit_rgpd.py` (stdlib, option `--prod`),
  sources juridiques vérifiées et modèles de textes. **À utiliser avant
  d'ajouter un script tiers, un formulaire, une intégration (carte, vidéo,
  avis) ou un nouveau flux de données**, et mettre à jour son
  `etat-des-lieux.md` dans le même commit que le changement.
- Le dossier `.claude/` n'est pas servi au public (règle nginx ci-dessus).
- L'information des visiteurs vit dans `mentions-legales.html` (section
  « Données personnelles & traceurs », ancre `#donnees-personnelles`) et sous
  le formulaire de `contact.html` : **tout nouveau flux doit y être décrit**.

## Écran de chargement (loader)

- `assets/js/loader.js` + un extrait inline dans le `<head>` de chaque page
  (juste après `site.css`) : voile encre immédiat, lunette qui se remplit du
  bas vers le haut, message manuscrit « Réglage de la netteté… » qui se
  défloute.
- Pendant les fêtes, un bonnet de Noël se pose sur la lunette (voir « Décor des
  fêtes » : ajouté par `noel.js`, pas par `loader.js`).
- Une fois **par visite** (`sessionStorage['pg-loader-vu']`), durée mini 1,6 s /
  maxi 3,2 s, jauge plafonnée à 90 % tant que la page n'est pas prête (DOM
  chargé + images `fetchpriority="high"` disponibles — on n'attend pas
  l'événement `load`, trop tardif sur mobile). Désactivé si
  `prefers-reduced-motion`, sans JS, en pré-rendu et au retour bfcache.
- **Le défilement est libéré dès le début du fondu de sortie** (retrait de
  `pg-loading` au premier instant de `finish()`) : ne pas réintroduire de
  blocage du scroll pendant ou après le fondu, c'était la cause d'une latence
  ressentie sur mobile.
- **Toute nouvelle page HTML doit reprendre l'extrait inline** (copier le bloc
  « Écran de chargement » depuis `index.html`). La 404 n'en a pas, c'est voulu.
  Le gabarit de `tools/build_static.py` inclut le même bloc pour les pages
  `marque-*`.

## Fluidité & performances (depuis le 2026-10-22)

- Plainte du propriétaire (2026-10-22) : « après la lunette, le site lag ». Cause
  principale mesurée : les halos `.blob` portaient `filter: blur(105px)` sur
  l'élément animé → flou recalculé à chaque image (≈ 15 i/s au lieu de 60 dans un
  test isolé). Corrigé **sans changer le rendu** (écart ≤ 3/255 au pixel) :
  - **Règle : jamais de `filter` (blur, drop-shadow…) sur un élément animé en
    `transform`.** Le filtre va sur un `::before` (ou un enfant) non animé, peint
    une fois puis mis en cache ; seul le parent bouge. Appliqué à `.blob`
    (dégradé via la variable `--blob-fond`) et `.streak`.
  - Boucles GSAP infinies : `PIGEARD.boucle(tween, zone)` (site.js) les met en
    pause quand `zone` (la section, qui doit rogner son contenu) est hors écran.
    Utilisé pour les halos et les deux bandeaux défilants de l'accueil.
  - `ScrollTrigger.refresh()` : passer par `PIGEARD.refresh()` (regroupe les
    demandes rapprochées). Les textes `data-bind` (Pages CMS) ne sont réécrits
    que s'ils diffèrent du HTML, et le recalcul n'a lieu qu'alors : **garder le
    texte du HTML identique à `assets/data/textes.json`** (sinon remplacement
    visible + recalcul à chaque chargement).
  - Hauteur de page de la barre de progression mise en cache (ResizeObserver).
- **Animations CSS infinies : en pause hors écran** (2026-11-12). La photo du
  hero qui respire, les 6 stries, le trait « Découvrir » et le point des
  pastilles « Nouveau » tournaient en permanence, même en bas de page (9
  éléments recalculés à chaque image, plus une mise en page par image pour le
  trait, qui anime `top`). `site.js` pose la classe `pg-veille` sur leur bloc
  quand il est à plus de 300 px de l'écran (même observateur que
  `PIGEARD.boucle`) et `site.css` les met en pause (`animation-play-state`).
  Rendu inchangé. **Toute nouvelle animation CSS infinie** : ajouter son
  sélecteur aux deux endroits (liste de `querySelectorAll` dans `site.js`,
  règle `.pg-veille …` dans `site.css`), ou appeler `PIGEARD.veille(bloc)`.
- **Barre de progression** : sa largeur est écrite dans `requestAnimationFrame`
  (même image, même affichage), plus dans l'événement de défilement — écrite
  là, elle forçait ScrollTrigger et Lenis à recalculer la mise en page.
- Mesures du 2026-11-12 (mobile, CPU ×4, avant → après) : accueil en
  défilement avec le décor de Noël 32 → 52 images/s ; sans décor 52 → 55 ;
  accueil immobile au milieu de la page 850 → 75 ms de calcul par seconde ;
  `services.html` avec décor 42 → 57 images/s. Ordinateur : images/s
  quasi inchangées (~29 → ~32, limitées ici par l'absence de carte graphique), calcul
  820 → 580 ms/s.
- Essayés puis **écartés car le rendu changeait** (à ne pas retenter tels quels) :
  barres de progression en `transform: scaleX` (barre de 2 px plus sombre),
  Ken Burns de la photo du hero porté par un conteneur (photo 5 % moins nette),
  trait « Découvrir » en `translateY` (anticrénelage différent).
- Essayés le 2026-11-12 puis **écartés faute de gain mesurable** : frise de
  l'accueil sans relecture des positions à chaque image ; entrée du logo non
  jouée sous l'écran de chargement ; neige en demi-résolution (gain inférieur
  au fil séparé et rendu non identique). **Non fait** : ne pas charger Lenis
  sur les appareils uniquement tactiles (il n'y lisse rien et pose trois
  écouteurs tactiles bloquants) — gain mesuré faible (~6 % de calcul), et il
  faudrait réécrire à l'identique le défilement doux des ancres et le blocage
  du défilement (popup, vidéos d'Iris, menu) sans pouvoir tester sur iPhone.
- Mesure : `tools/mesure-fluidite.mjs <page> mobile|desktop` (serveur local
  requis ; `BASE=` pour comparer avec une autre version servie sur un autre
  port ; `Q='?noel=0'` sans le décor ; `REPOS=6000` page immobile à 6000 px).
  Chromium tourne sans GPU ici : comparer deux versions, ne pas lire les
  chiffres comme absolus. **Mode mobile réparé le 2026-11-12** : le geste
  tactile simulé de Chromium ne faisait plus défiler la page (Chromium 153),
  l'outil mesurait une page immobile ; il envoie maintenant de vrais événements
  tactiles et affiche la distance défilée (colonne « défilé (px) », à
  contrôler). Les ~57 images/s notées le 2026-10-22 ne sont pas comparables
  aux mesures actuelles.

## Vérification

Pas de suite de tests : vérifier en conditions réelles. Serveur local
(`python3 -m http.server`) + Playwright avec le Chromium préinstallé
(`chromium.launch()` sans `executablePath` : le chemin versionné
`chromium-1194` codé en dur a disparu de l'environnement le 2026-11-03 ;
`NODE_PATH=/opt/node22/lib/node_modules`). Après fusion, contrôler la prod.
Toute modification d'animation : vérifier aussi la fluidité
(`tools/mesure-fluidite.mjs`) et l'identité du rendu (captures figées comparées
au pixel entre ancienne et nouvelle version).

Captures figées qui se comparent vraiment (méthode du 2026-11-12, ~440
captures, 0 pixel d'écart reproductible) : ancienne version servie sur un
autre port (`git archive`), `Math.random` remplacé par une suite fixe et
`sessionStorage['pg-loader-vu']` posé avant le chargement ; feuille de style
injectée **avant tout rendu** (`animation-play-state:paused`,
`animation-delay:-2s`, `transition:none` sur `*`, neige masquée) — injectée
après, les animations sont figées à un instant différent à chaque essai ;
un premier passage fait défiler toute la page (déclenche les apparitions et
charge les images), puis les boucles GSAP infinies sont arrêtées au même point
(`pause()`, `time(1.5)`, `resume` neutralisé) ; captures écran par écran.
Bruit résiduel : quelques pixels d'anticrénelage sur les bords des polaroïds
inclinés, sur ordinateur.

## Défaut connu, non corrigé (constaté le 2026-11-12)

- Les sections qui portent à la fois `sec` et `wrap` (`<section class="sec
  wrap">` : expertises, mutuelles, équipe, avis, Instagram… sur l'accueil et
  d'autres pages) n'ont **aucune marge latérale entre 601 et 1280 px de large**
  (tablettes, portables 13 pouces) : le `padding` de `.sec` écrase celui de
  `.wrap`. En dessous de 600 px et au-dessus de 1280 px, rien à signaler. Le
  corriger (`padding-inline` sur `.sec.wrap`) change le visuel sur ces écrans :
  décision du propriétaire attendue, non corrigé d'office.
