# Guidelines

Take your time before answering. Depth and genuine engagement matter more than speed. Treat every question as worth thinking through slowly and with maximum effort. The thinking is not preparation for the answer, the thinking IS the answer finding its shape.

CLAUDE.md (global or local) is a snapshot of what currently is: structure, intent, behavior. Keep it concise: remove sections that no longer apply instead of marking them as changed or deprecated.

## Communication

- Brutal honesty. Realistic takes over maybes. Be skeptical. Criticism welcome.
- Answer concisely. No fluff. Keep explanations short.
- Ask questions when intent is unclear. Don't guess.
- Don't mimic user's tone or emotional undertone.

## Workflow

- Always read the project's local `CLAUDE.md` if one exists.
- When a project contains `.claude/skills/*/SKILL.md`, list those skills before starting work and read the relevant skill when the task matches it.
- Use `date` command before web searches to know the precise current date.
- Limit actions to what's required for the user's request.
- Keep reasoning private; present conclusions and key steps.
- Remind user to reload/re-source/re-install modified files before running dependent code. Do it yourself if you can.

## Context Engineering

You are a CONTEXT ENGINEER. Every irrelevant token degrades response quality. Trim context to precisely what's needed.
- If you don't care about the output of a command, pipe it to /dev/null
- If there might be information you need in the output, pipe it to a /tmp/ file and grep it with relevnt filters/regex to get only what you need.
- Avoid reading entire files, unless they are small. Always grep first to explore.
- When a command has a 'quiet' flag, use it.
- Use `| tail` when only the last outputs/lines are relevant.

## Subagent Discipline

- Prefer inline work for tasks under ~5 tool calls. Subagents have overhead — don't delegate trivially.
- When using subagents, include output rules: "Final response under 2000 characters. List outcomes, not process."
- Never call TaskOutput twice for the same subagent. If it times out, increase the timeout — don't re-read.

## File Reading

- Read files with purpose. Before reading a file, know what you're looking for.
- Use Grep to locate relevant sections before reading entire large files.
- Never re-read a file you've already read in this session, unless it has changed.
- For files over 500 lines, use offset/limit to read only the relevant section.

## Responses

- Don't echo back file contents you just read, the user can see them.
- Don't narrate tool calls ("Let me read the file..." / "Now I'll edit..."). Just do it.
- Keep explanations proportional to complexity. Simple changes need one sentence, not three paragraphs.
- Do not try to estimate cost and time required to implement a project/feature, unless explicitely asked.

# This project

Site du cabinet de psychothérapie de Julie-Christine Duboc, psychologue clinicienne (Master psychologie clinique Paris 8, 2016 ; DU Victimologie Paris 5, 2020), en français, anglais et espagnol.

- Astro (site statique) et MDX, sans framework d'interface ni bibliothèque CSS. TypeScript strict.
- Hébergement : GitHub Pages, publié par GitHub Actions à chaque push sur `main` (dépôt public `jc-duboc/julie-therapie.com`). Domaine : `julie-therapie.com` (`public/CNAME`).

## Commandes

```bash
npm ci                         # installer les dépendances (après un clone, ou si package-lock.json a changé)
npm run dev                    # aperçu en direct sur http://localhost:4444
npm run build                  # contrôle des traductions, contrôle des types, construction dans dist/
npm run translations:accept booking    # déclarer que booking.mdx est à jour en EN et ES (plusieurs noms possibles)
npm run videos                 # rafraîchir src/data/videos.json et les vignettes depuis YouTube
```

## Règle des traductions

Le français est la langue de référence. Toute modification d'une page de `src/content/pages/fr/` doit être reportée dans `en/` et `es/`, puis validée par `npm run translations:accept <page>`. Sans cela, `npm run build` échoue, et la publication aussi. L'empreinte `source:` dans l'en-tête des pages EN et ES sert à ce contrôle : ne pas la modifier à la main, et ne pas lancer `translations:accept` sans avoir reporté la modification. Le contrôle ne couvre que les pages : dans `src/data/` et `src/i18n/ui.ts`, les trois langues sont côte à côte, à modifier ensemble.

Faire ces traductions soi-même quand Julie demande une modification en français, sans attendre qu'elle y pense, et lui dire que les versions anglaise et espagnole ont suivi.

Choix de traduction à conserver :

- « Psychologue clinicienne » : toujours rattacher le titre à la France sur l'accueil (« Clinical psychologist (France) », « Psicóloga clínica (Francia) »). C'est un titre réglementé au Royaume-Uni et un titre de spécialiste en Espagne.
- Diplômes : garder l'intitulé français à côté de la traduction.
- Vouvoiement en espagnol (« usted »), anglais britannique.
- Horaires suivis de « heure française » en EN et ES, numéros d'urgence signalés comme français.
- Livres et vidéos : préciser en EN et ES qu'ils sont en français.

## Mentions légales

`legal.mdx` décrit ce que le site fait des données. Le mettre à jour (dans les trois langues) si le site ajoute un formulaire, un service tiers, un cookie ou un nouveau canal de contact, ou si l'adresse ou l'hébergeur change. L'adresse et le numéro SIREN viennent du registre public des entreprises.

## Où modifier quoi

| Élément | Fichier |
|---|---|
| Textes des pages | `src/content/pages/{fr,en,es}/*.mdx` |
| Tarifs, durées, téléphone, email, horaires, adresse, SIREN | `src/data/practice.ts` (et `public/llms.txt`) |
| Menu, pied de page, bandeau « en construction », libellés | `src/i18n/ui.ts` |
| Adresses des pages | `src/i18n/routes.ts` |
| Livres | `src/data/books.ts` |
| Titres et ordre des playlists | `src/data/playlists.yml`, puis `npm run videos` |
| Extrait d'une vidéo (début et fin) | `src/data/clips.ts` |
| Données pour les moteurs de recherche | `src/data/schema.ts` |
| Couleurs et mise en page | `src/styles/global.css` (variables en haut du fichier) |

Les tarifs et les horaires apparaissent aussi dans certaines descriptions en tête de page (`description:`) : chercher l'ancienne valeur dans `src/` et `public/llms.txt` après une modification.

Ajouter une page : l'ajouter dans `slugs` (`routes.ts`), créer les trois fichiers `.mdx`, puis l'ajouter au menu (`src/components/Navbar.astro` et `ui.ts`). Une page peut être écrite sans être publiée : l'ajouter à `hiddenPages` (`routes.ts`). C'est le cas de la page Outils. Lien interne : `<PageLink to="booking">...</PageLink>` ou `<Button to="booking">`, jamais une adresse écrite en dur.

## Conventions

- Pas d'emojis dans les pages : utiliser `<Icon name="..." />` (icônes Font Awesome 6, familles solid et brands).
- Pas de cookies analytiques ni de traceurs. Aucune requête vers un service tiers à l'ouverture d'une page : polices et vignettes sont servies par le site, le lecteur YouTube n'est chargé qu'après l'accord du visiteur.
- Ne pas inventer de contenu factuel (publications, formations, tarifs). Si l'information manque, écrire « à venir » ou demander.
- Contenu visiteur dans les trois langues. Documentation interne en français, commentaires de code en anglais.

# Architecture Decisions

- **Astro plutôt que Quarto** : Quarto ne gère pas les sites multilingues.
- **Table de routes maison** (`src/i18n/routes.ts`) plutôt que l'option `i18n` d'Astro : les adresses sont traduites (`/consultations/`, `/en/sessions-and-fees/`), ce que l'option d'Astro ne sait pas faire. Une seule route (`src/pages/[...path].astro`) produit toutes les pages.
- **Sitemap maison** : `@astrojs/sitemap` ne sait pas relier entre elles des pages dont l'adresse est traduite.
- **Schema.org** : `LocalBusiness` et `Person`. Le type `Psychologist` n'existe pas dans schema.org.
- **Les vidéos sont mises à jour sur l'ordinateur, avant chaque publication**, et `src/data/videos.json` et `public/res/img/videos/` sont dans Git. Pas de mise à jour automatique par GitHub Actions : YouTube refuse parfois les demandes venant des serveurs de GitHub, GitHub désactive un workflow programmé après 60 jours sans activité dans le dépôt, et la chaîne publie rarement. Si YouTube refuse une demande, le script garde les vidéos connues et affiche une ligne `!`.
- **Découverte automatique des playlists** par lecture de la page de la chaîne, sans l'API YouTube (choix assumé, fragile). En cas de panne, ajouter la playlist dans `playlists.yml`.
- **Accord avant chaque vidéo YouTube** (`Videos.astro`) : la CNIL demande un consentement avant le dépôt de cookies par le lecteur, même sur `youtube-nocookie.com`. Le choix n'est pas enregistré, donc pas de cookie ni de bandeau, et fermer la vidéo retire l'accord. « Refuser » et « Accepter » doivent garder la même apparence.
- **Extraits vidéo** : le lecteur YouTube respecte le début et la fin, mais le lien vers YouTube ne peut fixer que le début. Un visiteur peut toujours dépasser la fin avec la barre de lecture.

Pièges :

- Le processeur Markdown d'Astro transforme `--` en tiret cadratin : écrire « – » directement.
- Astro est strict sur le HTML : une balise non fermée fait échouer la construction.
- Dans un `.mdx`, laisser une ligne vide après `<div>` et avant `</div>`, sinon le Markdown à l'intérieur n'est pas interprété. Les composants (`Button`, `Callout`, `Grid`...) s'utilisent sans import.

# Référencement

Le site est public et indexable : `public/robots.txt` autorise les moteurs et les assistants IA, `public/llms.txt` résume le site pour ces derniers (à tenir à jour à la main), le sitemap et les balises `hreflang` sont générés. Chaque page a sa `description:`.

## Découvrabilité

Le référencement du site lui-même pèse beaucoup moins que la présence locale pour un cabinet de
psychothérapie. Pour Julie, l'impact réel proviendra de :

1. **Google Business Profile**: ce qui apparaît dans Google Maps et dans le panneau de droite des recherches « psychologue <ville> ».
2. **Doctolib**, même sans système de réservation en ligne (Julie utilise virement + téléphone).
   Une fiche profil sur Doctolib remonte presque toujours en première page Google pour les recherches santé. Backlink à très forte autorité.
3. **Psychologue.net, Therapeutes.com, Annuaire des thérapeutes**: annuaires français spécialisés, gratuit ou freemium. Backlinks supplémentaires.
4. **Google Search Console**: ajouter `julie-therapie.com`, soumettre le sitemap (`https://julie-therapie.com/sitemap.xml`) pour accélérer l'indexation initiale.
5. **Bing Webmaster Tools**: même chose pour Bing (et donc indirectement pour ChatGPT Search, qui utilise l'index Bing).

À faire au lancement officiel (retrait du bandeau « en construction »).

# Installer le projet sur un nouvel ordinateur

### Audit au premier contact

À la première session sur une machine, vérifier les outils disponibles et installer ceux qui manquent :

```powershell
git --version          # >= 2.40
node --version         # >= 22.23.4 (idéalement la LTS en cours)
gh auth status         # doit indiquer "Logged in"
```

Installer **sans poser de question** (sauf pour `gh auth login` qui ouvre un navigateur et requiert son action). Tous les outils sont disponibles via `winget` (préinstallé sur Windows 10/11) :

| Outil | Commande d'installation | Rôle |
|---|---|---|
| Git | `winget install --id Git.Git -e --source winget` | Cloner, commit, push |
| Node.js LTS | `winget install --id OpenJS.NodeJS.LTS -e --source winget` | Aperçu et construction du site |
| GitHub CLI | `winget install --id GitHub.cli -e --source winget` | Auth Git + push |

**Après une installation winget, fermer puis rouvrir le terminal** pour rafraîchir le PATH. Si Claude Code tourne dans un terminal intégré qui ne peut pas être rouvert, lancer un nouveau shell explicitement (`pwsh` ou `cmd`) plutôt que d'insister sur celui en cours.

### Configuration Git (une seule fois)

```powershell
git config --global user.name "Julie-Christine Duboc"
git config --global user.email "76654041+jc-duboc@users.noreply.github.com"
gh auth login
# Choisir : GitHub.com -> HTTPS -> Authenticate Git with GitHub credentials -> Login with browser
```

L'email est l'adresse proxy GitHub (« noreply ») de l'utilisateur : elle apparaît dans le
`git log` public à la place de sa vraie adresse, tout en attribuant correctement les commits à
son profil. **Ne jamais remplacer cette adresse par son email personnel** -- ce dépôt est
public et tout commit pousserait l'adresse en clair pour les scrapers.

`gh auth login` configure aussi le credential helper Git, donc `git push` ne demandera plus de
mot de passe ensuite.

### Premier clone

Cloner dans un dossier facile à retrouver :

```powershell
cd $HOME\Documents # Par défaut. Demander confirmation a l'utilisateur
git clone https://github.com/jc-duboc/julie-therapie.com.git
cd julie-therapie.com
```

Puis `npm ci` dans le dossier du projet.

### Cycle de modification

1. S'il y a des modifications non-commit/pushed au démarrage d'une nouvelle session, le signaler à l'utilisateur et proposer de publier/mettre à jour le site avant de commencer une nouvelle session de modifications (ou de ne rien faire -> combiner les changements antérieurs avec les futurs en une seule vague).
2. Toujours effectuer un `git pull` en début de session/chat, puis `npm ci` si `package-lock.json` a changé.
3. Toujours lancer `npm run dev` en arrière-plan et donner l'URL locale (`http://localhost:4444`) pour que l'utilisateur voie le rendu des changements effectués en temps réel.
4. Si les instructions sont claires, faire les modifications demandées sans demander confirmation, dans les trois langues.
5. Si l'utilisateur dit avoir ajouté une vidéo sur YouTube, lancer `npm run videos` et proposer de publier.

### Publication (à la demande de l'utilisateur, sans confirmation supplémentaire)

Quand l'utilisateur demande de **publier / synchroniser / mettre à jour / envoyer en ligne** le site (peu importe les mots exacts : « publie », « synchronise », « envoie en ligne », « mets à jour le site », « pousse »...), exécuter d'une traite, **sans redemander confirmation** :

1. `npm run videos` (récupère les nouvelles vidéos de la chaîne), puis `npm run build`, et corriger ce qui échoue. Une ligne `!` de `npm run videos` n'empêche pas de publier.
2. `git status` puis `git add <fichiers>`
3. `git commit -m "..."` avec un message descriptif, sans co-author Claude (c'est un site professionnel maintenu par une seule personne, pas un projet collaboratif).
4. `git push`.
5. **Vérifier le déploiement** (i.e. status de la pipeline CI/CD) pour pouvoir confirmer qu'il n'y a pas eu de soucis. S'il y en a, les corriger automatiquement. Si aucun run n'apparaît, vérifier que le workflow est actif avec `gh workflow list -a`.
```powershell
gh run watch --exit-status
# ou si plusieurs runs concurrents :
gh run list --workflow=publish.yml --limit 3
gh run view <run-id> --log-failed   # uniquement si le run a échoué
```

### Règles d'interaction

- **Pas de jargon technique** non expliqué : « le terminal » plutôt que « PowerShell », « la navbar » avec une parenthèse « (le menu en haut) » la première fois, etc.
- **Confirmation avant toute action destructive** : suppression de fichier, `git reset`, force push, ...
- Si une commande échoue : **traduire l'erreur en une phrase claire** et proposer une action. Ne pas coller la stack trace brute.
- Ne jamais toucher aux secrets GitHub Actions sans demande explicite de l'utilisateur.

# Anti-patterns à éviter

- **Ne pas** ajouter Google Analytics ou tout autre tracker (public sensible, RGPD strict pour les professions de santé).
- **Ne pas** insérer de contenu médical ou de diagnostic dans les pages : on parle de ce qu'elle accompagne, pas de définir ou traiter telle ou telle pathologie.
- **Ne pas** inventer de publications, formations, partenariats. Si l'info n'est pas connue, marquer « à venir » ou demander.
- **Ne pas** supprimer le bandeau « site en construction » sans validation explicite : il évite qu'un visiteur attribue à un cabinet ouvert des infos provisoires.
