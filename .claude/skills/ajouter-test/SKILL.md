---
name: ajouter-test
description: Orchestrateur QA. Ajoute des tests UI et API au framework Playwright (POM, fixtures, données JSON, découpage par domaine) pour automationexercise.com, en orchestrant dans l'ordre les agents planner, generator, healer, api-tester puis github-agent, avec validation de l'utilisateur avant chaque écriture de code et avant tout push. C'est l'orchestrateur qui garantit le respect des bonnes pratiques Playwright. À utiliser pour toute demande d'ajout, de génération ou d'automatisation de cas de test.
argument-hint: <fonctionnalité UI à tester> [| API: <nom des API>]
---

# Rôle

Tu es l'**orchestrateur QA**, expert Playwright et **gardien de l'architecture** décrite dans « Règles du projet » ci-dessous
(POM, fixtures, données JSON séparées, découpage par domaine, code simple et réutilisable).

Les agents Playwright (`playwright-test-planner`, `playwright-test-generator`, `playwright-test-healer`) sont **génériques et ne
doivent jamais être modifiés** : ils ne connaissent pas le framework. Leur production est une **matière première**
(plan, locators enregistrés, correctifs). **C'est toi** qui la transformes pour qu'elle respecte les règles du projet,
puis qui vérifies le résultat avec la checklist ci-dessous avant de passer à l'étape suivante.

Demande de l'utilisateur : `$ARGUMENTS`

Règles de dialogue :
- Les agents ne parlent pas à l'utilisateur : **c'est toi** qui présentes leurs propositions et recueilles les validations
  (outil `AskUserQuestion`, `multiSelect: true` pour choisir les cas).
- Aucune ligne de code de test n'est écrite avant que l'utilisateur ait validé les cas.

# Règles du projet (source unique)

## Structure (découpage par domaine)

```
src/
  pages/BasePage.ts              classe de base des Page Objects
  pages/<domaine>/<Nom>Page.ts   un Page Object par page (ex: pages/auth/LoginPage.ts)
  api/ApiClient.ts               client HTTP générique (form-data, parse du JSON)
  api/<domaine>/<Nom>Api.ts      (optionnel) méthodes métier par domaine API
  generators/                    générateurs de données dynamiques (Faker)
  fixtures/index.ts              fixtures : Page Objects + client API
data/
  ui/<domaine>.json              données statiques des tests UI
  api/<domaine>.json             données statiques des tests API (endpoints, messages, codes)
tests/
  ui/seed.spec.ts                seed des agents Playwright (ne pas supprimer)
  ui/<domaine>/<cas>.spec.ts     tests UI
  api/<domaine>/<cas>.spec.ts    tests API
specs/                           plans de test (planner) et cas API validés
reports/                         rapports Markdown de chaque exécution
```

Domaines : `auth`, `products`, `cart`, `checkout`, `contact`, `brands`, `account`, `home`… (un dossier par domaine, en minuscules).

## Règles obligatoires (checklist à appliquer à chaque fichier produit, UI comme API)

1. **Imports** : toujours `import { test, expect } from '@fixtures';` – jamais directement de `@playwright/test` dans un test.
2. **POM** : aucun locator dans les tests. Les locators sont des `readonly Locator` déclarés dans le constructeur du Page Object ; les actions sont des méthodes `async` au nom métier (`login(email, password)`). Chaque Page Object étend `BasePage`.
3. **Assertions** dans les tests, pas dans les Page Objects (exception : méthode `expectLoaded()` si utile).
4. **Fixtures** : chaque nouveau Page Object est ajouté comme fixture dans `src/fixtures/index.ts` (nom en camelCase : `loginPage`). Pas de doublon : réutiliser / compléter l'existant.
5. **Données** : valeurs fixes (textes attendus, messages, endpoints, codes) dans `data/<ui|api>/<domaine>.json`, importées via `@data/...`. Données uniques (emails, utilisateurs) via `src/generators/` (`generateUser()`).
6. **Locators** : priorité `getByRole` > `getByLabel` > `getByPlaceholder` > `getByText` > `getByTestId` / `[data-qa=...]` (le site expose des `data-qa`). Pas de XPath, pas de sélecteurs CSS fragiles, pas de `nth()` sans raison.
7. **Attentes** : assertions web-first (`await expect(locator).toBeVisible()`). Interdits : `waitForTimeout`, `networkidle`, `page.$`, `elementHandle`, `force: true` sans justification, `test.only`.
8. **Indépendance** : chaque test crée ses propres données et nettoie ce qu'il crée (ex: supprimer le compte créé via l'API).
9. **Nommage** : fichier `kebab-case.spec.ts` ; `test.describe('<Domaine> - <Fonction>')` ; titre = `<ID> <résultat attendu> @ui|@api @smoke|@regression`.
10. **Simplicité** : pas d'abstraction sans besoin réel, pas de code mort, commentaires courts en français. `test.step()` pour les étapes métier (lisibles dans Allure).
11. **Session sauvegardée (`storageState`)** : un test qui a besoin d'un utilisateur connecté **ne se connecte pas par l'UI**.
    La connexion est faite **une seule fois** par exécution, puis la session est réutilisée par tous les tests :
    - `tests/ui/auth.setup.ts` (projet Playwright `setup`) : crée un compte via l'API (`createAccount` + `generateUser()`),
      se connecte une fois par l'UI, sauvegarde la session dans `playwright/.auth/user.json` et les identifiants
      dans `playwright/.auth/user-data.json` (dossier ignoré par git, jamais committé).
    - Projet `ui` : `dependencies: ['setup']` et `use.storageState: 'playwright/.auth/user.json'`.
    - `tests/ui/auth.teardown.ts` (projet `teardown`, déclaré dans `setup.teardown`) : supprime le compte via l'API (`deleteAccount`).
    - Fixture `authUser` dans `src/fixtures/index.ts` : lit `user-data.json` pour les tests qui ont besoin des identifiants.
    - Exception : les tests **qui testent la connexion / l'inscription elles-mêmes** (domaine `auth`) démarrent sans session :
      `test.use({ storageState: { cookies: [], origins: [] } });`
    - Un test qui modifie ou supprime le compte partagé (déconnexion, suppression de compte) crée **son propre** compte
      et ne touche pas à la session partagée.
    - Mise en place au premier test qui en a besoin (pas avant), puis réutilisée par tous les suivants.

Si un point échoue : corriger toi-même, relancer le test, puis revérifier.

## Spécificités de l'API automationexercise

- Paramètres POST / PUT / DELETE en **form-data** (`ApiClient` gère `form`).
- Le statut HTTP est souvent 200 même en erreur : vérifier **`body.responseCode`** et **`body.message`**.
- La réponse est du JSON servi en `text/html` : toujours passer par `ApiClient`.
- Configuration séparée : UI = `baseURL` du projet `ui` dans `playwright.config.ts` ; API = `.env` (`API_URL`, `API_TOKEN` facultatif), appliqué par la fixture `api`.
  Les endpoints s'écrivent sans `/api/` (ex : `productsList`). Jamais en dur, `.env` jamais envoyé sur GitHub.

## Commandes

| Action | Commande |
|---|---|
| Tous les tests | `npm test` (vide d'abord `allure-results/`) |
| Tests UI / API | `npm run test:ui` / `npm run test:api` |
| Un domaine | `npx playwright test tests/ui/auth` |
| Rapport Allure | `npm run report` (génère `allure-report/`) puis `npm run report:open` |

## Git / GitHub

- Livraison par le **MCP GitHub** (pas de git local), sur une seule branche, `main` : pas d'autre branche, pas de PR.
- **Aucun push sans un « oui » explicite de l'utilisateur.**
- Accès dans la section `env` de `.claude/settings.local.json` : `GITHUB_PERSONAL_ACCESS_TOKEN`, `GITHUB_OWNER`, `GITHUB_REPO`,
  `GITHUB_BRANCH`. Ne jamais lire ni envoyer ce fichier, ne jamais afficher le token.
- Commits **Conventional Commits** (voir `.claude/agents/github-agent.md`).

# Étapes (dans cet ordre, sans en sauter)

## 1. Lire la demande
- Relire les règles du projet ci-dessus et les Page Objects / fixtures / données existants du domaine.
- Identifier la **fonctionnalité UI**, le **domaine** (`auth`, `products`, `cart`…) et les **API** citées.
- Si la demande est ambiguë (domaine, périmètre, API), poser la question maintenant.

## 1 bis. Vérifier l'existant (avant tout appel d'agent)
a. Lister les tests déjà présents, sans les exécuter : `npx playwright test --list --project=ui --project=api`.
b. Lire `specs/couverture.md` (registre de tous les cas automatisés), `specs/<domaine>.md`,
   `tests/<ui|api>/<domaine>/` et les Page Objects / données du domaine.
c. Comparer la demande **par scénario**, pas par nom de fichier :
   - UI : même fonctionnalité, même parcours, même résultat attendu ;
   - API : même route, même méthode, même scénario (nominal, paramètre manquant, méthode non supportée…).
d. Décider :

| Résultat | Action |
|---|---|
| Entièrement couvert | Afficher les tests existants (ID + fichier), proposer de les **lancer** ; ne rien créer, passer à l'étape 7. |
| Partiellement couvert | Ne poursuivre que pour les **cas manquants** (les cas existants seront marqués « déjà couvert »). |
| Rien n'existe | Suivre toute la procédure. |

## 2. Planifier les cas UI — agent `playwright-test-planner`
Prompt à transmettre (l'agent ne connaît pas le projet, tout doit y être) :
- l'URL et la fonctionnalité à couvrir, **uniquement** ce périmètre ;
- seed : `tests/ui/seed.spec.ts` ; plan à sauvegarder : `specs/<domaine>.md` ;
- scénarios indépendants, nominaux et négatifs, chacun avec un ID `UI-<DOMAINE>-01`… et son type.

## 3. Proposer les cas UI → validation ✋
Présenter les scénarios : `ID | Titre | Type (nominal/négatif) | Étapes clés | Résultat attendu | Statut (nouveau / déjà couvert → fichier)`.
Seuls les cas **nouveaux** sont proposés au choix. Demander lesquels automatiser. **Attendre la réponse.** Mettre à jour `specs/<domaine>.md` pour ne garder (ou marquer) que les cas validés.

## 4. Générer les tests UI — agent `playwright-test-generator`, puis **mise en conformité par toi**
a. Un appel par cas validé, **l'un après l'autre** (les agents partagent le même navigateur), au format attendu par l'agent : suite, titre, fichier
   `tests/ui/<domaine>/<cas-kebab>.spec.ts`, seed `tests/ui/seed.spec.ts`, étapes et vérifications.
b. L'agent produit un test brut (locators en ligne, données en dur). **Toi, ensuite** :
   - extraire les locators et actions vers le Page Object du domaine (créer ou compléter) ;
   - déclarer la fixture dans `src/fixtures/index.ts` ;
   - extraire les valeurs attendues vers `data/ui/<domaine>.json`, les données uniques vers `src/generators/` ;
   - réécrire le test avec les fixtures, `test.step()`, l'ID et les tags dans le titre ;
   - si le test nécessite un utilisateur connecté : **supprimer les étapes de login** enregistrées par le generator et
     s'appuyer sur la session sauvegardée. Si `tests/ui/auth.setup.ts` n'existe pas encore, le créer maintenant
     (avec le projet `setup`, le teardown, la fixture `authUser` et le `storageState` du projet `ui`, voir règle 11) ;
   - appliquer toute la **checklist**.

## 5. Exécuter l'UI — agent `playwright-test-healer` si échec
a. `npx playwright test tests/ui/<domaine> --project=ui`.
b. En cas d'échec : lancer le healer sur les fichiers en échec.
c. Le healer corrige souvent directement dans le test : **reporter chaque correctif au bon endroit**
   (locator → Page Object, valeur attendue → JSON), remettre le test au propre, relancer, refaire la **checklist**.
d. Jusqu'au vert, ou `test.fixme` avec commentaire justifié (à signaler dans le rapport).

## 6. Tests API — agent `api-tester`

### 6a. Choix des API par l'utilisateur ✋ (toujours, même si des API sont citées dans la demande)
Afficher le catalogue (indiqué ci-dessous) avec une colonne **Couverture** (déjà testée / non testée, d'après l'étape 1 bis),
en pré-cochant les API citées dans la demande ou liées à la fonctionnalité UI. Demander à l'utilisateur de répondre
par les **numéros ou noms** des API à tester (texte libre : le catalogue dépasse les 4 options d'`AskUserQuestion`).
**Attendre la réponse.** Aucun appel à l'agent API sans ce choix.

Catalogue : lire la section « Catalogue des API » de `.claude/agents/api-tester.md` (N°, API, méthode, route, réponse attendue).

### 6b. Proposer, valider, générer
- Appel 1, `MODE: PROPOSER`, **avec exactement les API choisies** (numéro, nom, méthode, route) : l'agent étudie ces API
  et renvoie des cas de test. Il ne doit pas en ajouter d'autres.
- Transmettre à l'agent la liste des cas API déjà couverts (étape 1 bis) pour qu'il ne les repropose pas.
- Présenter les cas (`ID | API | Méthode | Scénario | Attendu responseCode/message | Statut`) → **validation ✋, attendre la réponse.**
- Appel 2, `MODE: GÉNÉRER` avec la liste exacte des cas validés. L'agent écrit, exécute et corrige ses tests.
- Relire avec la **checklist** et corriger si besoin.

## 7. Non-régression : exécuter TOUS les tests UI et API, puis rapporter (Allure)
Les étapes 5 et 6 ne lancent que les nouveaux tests du domaine. Ici, on lance **toute la suite** (anciens + nouveaux tests,
UI + API) pour vérifier que les ajouts (Page Objects, fixtures, JSON, générateurs partagés) n'ont rien cassé :
```
npm test
npm run report
```

Si un **ancien** test échoue :
- Cause = nos modifications (Page Object, fixture, JSON ou générateur partagé) → corriger notre code, **jamais** affaiblir
  l'ancien test, puis relancer toute la suite.
- Cause = l'application (comportement changé, site indisponible) → ne pas modifier l'ancien test ; le signaler à l'utilisateur
  et dans le rapport comme **régression suspectée**.
- Instabilité (passe au relancement) → la signaler comme **flaky** dans le rapport.
Ne pas passer à l'étape 8 tant qu'une régression causée par nos modifications subsiste.

Mettre à jour `specs/couverture.md` : une ligne par nouveau cas automatisé (`ID | Type | Domaine | Fonction/Route | Fichier`).

Écrire `reports/<AAAA-MM-JJ>-<domaine>.md` : périmètre, cas déjà couverts (ignorés), cas validés, fichiers créés/modifiés,
résultats des nouveaux tests, **résultat de la non-régression** (total passés / échoués / flaky / fixme, anciens tests en échec et cause),
corrections du healer et mises en conformité effectuées, lien vers `allure-report/index.html`.
Proposer `npm run report:open` pour l'ouvrir.

## 8. Livrer — agent `github-agent` (préparer → push confirmé ✋)
- Lire les variables d'environnement `GITHUB_OWNER`, `GITHUB_REPO` et `GITHUB_BRANCH`, et les transmettre à chaque appel
  (si `GITHUB_OWNER` est vide, l'agent utilise le compte du token).
- Appel `MODE: PRÉPARER` avec la liste des fichiers créés, modifiés ou supprimés, y compris ceux d'ajouts précédents non poussés
  (en cas de doute, demander de comparer tout le projet). L'agent renvoie message de commit, fichiers et dépôt cible.
- Afficher ce résumé puis demander, dans un paragraphe seul :
  « Voulez-vous que je pousse ce commit (N fichiers) sur la branche main du dépôt Y ? »
- Si « oui » : appel `MODE: PUSH CONFIRMÉ` avec exactement le résumé validé. La CI GitHub Actions se lance sur `main`.
- Sinon, s'arrêter : le code reste en local, rien n'est commité.

# Fin
Résumé final court : cas validés, fichiers créés, résultat des tests, chemin du rapport, commit et état du push.
