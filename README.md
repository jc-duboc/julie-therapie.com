# julie-therapie.com

Site du cabinet de psychothérapie de Julie-Christine Duboc, en français, anglais et espagnol. Il est construit avec [Astro](https://astro.build) et publié sur GitHub Pages.

Adresse : <https://julie-therapie.com>

## Démarrage assisté (Windows, sans installation manuelle)

1. Ouvrir l'application Claude (onglet Code).
2. Lui demander : « Aide-moi à installer tout ce qu'il faut pour le site `julie-therapie.com`, le dépôt est sur `https://github.com/jc-duboc/julie-therapie.com`. »
3. Autoriser l'installation de Git, de Node et de l'outil GitHub. Le projet est copié dans `Documents\julie-therapie.com` par défaut.

Ensuite, ouvrir Claude Code dans le dossier `julie-therapie.com` et lui dire ce qu'il faut changer : « passe la séance de couple à 100 euros », « ajoute mon nouveau livre ». Il modifie les trois langues et publie quand on le lui demande.

## Démarrage manuel

Il faut [Git](https://git-scm.com/downloads) et [Node.js](https://nodejs.org) 22.23.4 ou plus récent (la version LTS convient).

```bash
git clone https://github.com/jc-duboc/julie-therapie.com.git
cd julie-therapie.com
npm ci
npm run dev
```

L'aperçu s'ouvre sur <http://localhost:4444> et se met à jour à chaque sauvegarde. `Ctrl + C` dans le terminal l'arrête.

## Modifier le site

| Pour changer | Ouvrir |
| --- | --- |
| Le texte d'une page | `src/content/pages/fr/`, `en/` ou `es/` |
| Un tarif, une durée, le téléphone, l'email, l'adresse, les horaires | `src/data/practice.ts` |
| Le menu, le pied de page | `src/i18n/ui.ts` |
| La liste des livres | `src/data/books.ts` |
| Le titre ou l'ordre des playlists YouTube | `src/data/playlists.yml`, puis `npm run videos` |
| Le passage d'une vidéo à montrer | `src/data/clips.ts` |
| Les couleurs | le haut de `src/styles/global.css` |
| Les images | `public/res/img/` |

Un tarif modifié dans `practice.ts` change dans les trois langues, mais il est aussi cité dans la description de la page Consultations et dans `public/llms.txt`.

### Garder les trois langues à jour

La page française sert de référence. Quand elle change, il faut reporter la modification dans les pages anglaise et espagnole du même nom, puis confirmer avec le nom de la page, par exemple pour `booking.mdx` :

```bash
npm run translations:accept booking
```

Si on l'oublie, la construction du site s'arrête et indique les pages à revoir. La commande ne vérifie pas la traduction elle-même : elle enregistre que quelqu'un l'a faite.

### Montrer seulement un passage d'une vidéo

Dans `src/data/clips.ts`, ajouter une ligne avec l'identifiant YouTube de la vidéo (ce qui suit `v=` dans son adresse), le début et la fin :

```ts
const clips: Record<string, { start?: string; end?: string }> = {
    "TgGc8re-kEk": { start: "1:30", end: "12:45" },
};
```

Le début ou la fin peuvent être omis. Le lecteur du site s'arrête à la fin indiquée ; sur YouTube, la vidéo démarre au bon endroit mais continue.

## Publier

Tout changement envoyé sur la branche `main` est mis en ligne automatiquement. Avant d'envoyer, mettre à jour la liste des vidéos et vérifier que le site se construit :

```bash
npm run videos
npm run build
git add -A
git commit -m "Mise à jour des tarifs et des vidéos"
git push
```

L'onglet Actions du dépôt GitHub montre l'avancement.

### Après l'ajout d'une vidéo sur YouTube

Le site ne surveille pas la chaîne. Pour y faire apparaître une nouvelle vidéo, publier le site comme ci-dessus : `npm run videos` récupère la liste, les titres et les vignettes. La vidéo doit être dans une playlist publique de la chaîne.

Pour montrer une vidéo d'une autre chaîne, l'ajouter sous `videos:` dans `src/data/playlists.yml` (identifiant YouTube, titre, date, description), puis lancer `npm run videos`.

## En cas de problème

| Symptôme | Solution |
| --- | --- |
| `Outdated translation` | Reporter la modification en anglais et en espagnol, puis lancer la commande affichée. |
| `npm: command not found` | Installer Node.js, puis rouvrir le terminal. |
| Le site n'est pas publié après un `git push` | Onglet Actions : ouvrir le run en rouge. S'il n'y a aucun run, réactiver « Build and Publish » dans cet onglet. |
| `npm run videos` affiche des lignes `!` | YouTube a refusé une demande. Le site garde les vidéos déjà connues ; réessayer plus tard. |
| Le domaine ne répond pas | Vérifier les DNS chez Namecheap et le champ « Custom domain » dans les réglages Pages du dépôt. |

## Licence

© 2026 Julie-Christine Duboc. Contenu du site (textes, images) : tous droits réservés. Configuration technique : MIT.
