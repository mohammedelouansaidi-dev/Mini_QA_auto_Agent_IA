# Mini-projet QA – Automatisation Playwright

Tests automatisés de [automationexercise.com](https://automationexercise.com) en **Playwright + TypeScript** :
tests d'interface (navigateur) et tests d'API (sans navigateur), lancés en CI par GitHub Actions, avec rapport **Allure**.

## Prérequis

- Node.js 20.12 ou plus récent
- (facultatif) [Claude Code](https://claude.com/claude-code) pour utiliser la procédure `/ajouter-test`

## Installation

```bash
git clone https://github.com/mohammedelouansaidi-dev/Mini_QA_auto_Agent_IA.git
cd Mini_QA_auto_Agent_IA
npm ci
npx playwright install chromium
```

- **Respecter l'ordre** : `npm ci` installe Playwright et les autres dépendances, puis `npx playwright install chromium`
  installe le navigateur. Dans l'ordre inverse, Playwright affiche un avertissement.
- **Agents Playwright** (planner, generator, healer) : rien à installer, ils sont déjà dans [.claude/agents/](.claude/agents/).

## Configuration

Deux fichiers locaux sont à créer soi-même : ils ne sont pas dans le dépôt, car ils peuvent contenir des secrets.
**Ne jamais les envoyer sur GitHub** (ils sont déjà dans [.gitignore](.gitignore)).

| Fichier | Sert à | Obligatoire ? |
|---|---|---|
| `.env` | Adresse et token de l'API testée | Non : valeurs par défaut sans ce fichier |
| `.claude/settings.local.json` | Accès GitHub de l'agent Claude Code | Seulement pour l'agent GitHub de `/ajouter-test` |

L'adresse du site testé par les tests UI se trouve dans [playwright.config.ts](playwright.config.ts) (`baseURL`).

### `.env` (à la racine du projet)

```ini
API_URL=https://automationexercise.com/api
# Facultatif : l'API automationexercise ne demande pas de token
API_TOKEN=
```

**Sans `.env`, les tests fonctionnent quand même**, en local comme sur GitHub Actions : l'adresse publique de l'API est la
valeur par défaut dans [src/fixtures/index.ts](src/fixtures/index.ts). Si `API_URL` est définie, elle la remplace.

Pour utiliser une autre adresse ou un token sur GitHub Actions, ne pas envoyer `.env` :

1. Dans *Settings > Secrets and variables > Actions*, créer `API_URL` (onglet *Variables*) ou `API_TOKEN` (onglet *Secrets*).
2. Les transmettre à l'étape qui lance les tests, dans [playwright.yml](.github/workflows/playwright.yml) :

   ```yaml
   env:
     API_URL: ${{ vars.API_URL }}
     API_TOKEN: ${{ secrets.API_TOKEN }}
   ```

### `.claude/settings.local.json`

```json
{
  "env": {
    "GITHUB_PERSONAL_ACCESS_TOKEN": "votre_token_personnel",
    "GITHUB_OWNER": "proprietaire_du_depot",
    "GITHUB_REPO": "nom_du_depot",
    "GITHUB_BRANCH": "main"
  }
}
```

- `GITHUB_OWNER` et `GITHUB_REPO` se lisent dans l'adresse du dépôt : `github.com/<GITHUB_OWNER>/<GITHUB_REPO>`.
- Chacun crée **son propre token** dans GitHub, *Settings > Developer settings > Personal access tokens* :
  - **pour votre propre dépôt** : token *fine-grained* limité à ce dépôt, avec *Contents* et *Workflows* en
    *Read and write* ;
  - **pour le dépôt d'un collègue** : être ajouté comme collaborateur, puis créer un token *classic* avec les droits
    `repo` et `workflow`.
- Redémarrer Claude Code après avoir créé ou modifié ce fichier, puis accepter les serveurs MCP du projet
  (`playwright-test` et `github`). La commande `/mcp` affiche leur état.
- Sur macOS ou Linux, dans [.mcp.json](.mcp.json), remplacer pour `playwright-test` `"command": "cmd"` par
  `"command": "npx"` et retirer `"/c"` et `"npx"` de `args`.

## Lancer les tests

| Action | Commande |
|---|---|
| Tous les tests (UI + API) | `npm test` |
| Tests d'interface | `npm run test:ui` |
| Tests d'API | `npm run test:api` |
| Un domaine | `npx playwright test tests/ui/auth` |
| Générer le rapport Allure | `npm run report` |
| Ouvrir le rapport Allure | `npm run report:open` |

## Structure

```
src/
  pages/          Page Objects (un dossier par domaine) + BasePage
  api/            ApiClient : client HTTP générique (form-data, lecture de responseCode)
  generators/     générateurs de données dynamiques (Faker)
  fixtures/       fixtures Playwright : Page Objects + client API
data/
  ui/  api/       données de test statiques en JSON, par domaine
tests/
  ui/<domaine>/   tests d'interface   (projet Playwright "ui")
  api/<domaine>/  tests d'API         (projet Playwright "api", sans navigateur)
specs/            plans de test et registre de couverture (couverture.md)
reports/          rapports Markdown des exécutions de /ajouter-test
.claude/          procédure de l'agent (skill + agents)
```

Principes : Page Object Model, fixtures, données séparées du code, découpage par domaine.
Les règles détaillées sont dans l'orchestrateur : [SKILL.md](.claude/skills/ajouter-test/SKILL.md), section « Règles du projet ».

### Dossiers `specs/` et `reports/`

Ils sont remplis par la procédure `/ajouter-test`. Playwright n'en a pas besoin pour lancer les tests.

| Dossier | Quand ? | Contenu |
|---|---|---|
| `specs/` | **Avant** d'écrire les tests | `<domaine>.md` : plan de test du domaine, avec les cas à automatiser |
| | **Après** chaque ajout | [couverture.md](specs/couverture.md) : registre des cas déjà automatisés, relu à chaque demande pour éviter les doublons. **Ne pas supprimer.** |
| `reports/` | **Après** chaque exécution | `<date>-<domaine>.md` : historique des cas validés ou ignorés et des fichiers créés ou modifiés |

À ne pas confondre avec `allure-report/` et `playwright-report/` : ces dossiers contiennent les résultats des tests,
sont générés à chaque exécution et ne sont pas envoyés sur GitHub.

## Intégration continue

Le workflow [.github/workflows/playwright.yml](.github/workflows/playwright.yml) se lance à chaque push
sur `main` et à chaque Pull Request vers `main` :

1. **Tests** : les tests UI et API s'exécutent en parallèle, dans deux jobs séparés.
2. **Rapport Allure** : les résultats des deux jobs sont fusionnés en un seul rapport, même si des tests échouent.
3. **Publication** : depuis `main` uniquement, le rapport Allure est publié sur GitHub Pages (voir ci-dessous).

Les rapports Allure et Playwright restent téléchargeables en artefacts pendant 30 jours. En cas d'échec,
les traces, captures et vidéos se trouvent dans `playwright-report-ui` et `playwright-report-api`.

### Rapport Allure en ligne (GitHub Pages)

**Dernier rapport publié : <https://mohammedelouansaidi-dev.github.io/Mini_QA_auto_Agent_IA/>**

- **Mise à jour** : automatique après chaque exécution sur `main`, même si des tests échouent. Chaque publication remplace
  la précédente ; les anciens rapports restent dans les artefacts du run (30 jours).
- **Pull Requests** : le rapport n'est pas publié, il se télécharge dans l'artefact `allure-report`.
- **Relancer sans pousser de code** : onglet *Actions*, ouvrir le dernier run de `main`, puis *Re-run all jobs*.
- **Activation (une seule fois, par exemple sur un fork)** : *Settings > Pages > Build and deployment > Source :
  GitHub Actions*. Sans ce réglage, le job « Publication GitHub Pages » échoue. L'adresse du rapport est alors
  `https://<proprietaire>.github.io/<depot>/`.

## Ajouter un test avec l'agent : `/ajouter-test`

Procédure réutilisable pour Claude Code : [.claude/skills/ajouter-test/SKILL.md](.claude/skills/ajouter-test/SKILL.md).

```
/ajouter-test connexion utilisateur | API: verifyLogin
```

```mermaid
flowchart TD
    U["Vous<br/>demander, choisir, valider"] <--> O["Orchestrateur<br/>/ajouter-test"]
    O --> R["Rapport Allure + reports/*.md"]
    O --> PW
    subgraph PW["Agents Playwright (UI)"]
        P["Planner"] --> G["Generator"] --> H["Healer"]
    end
    O --> A["Agent API"]
    O --> GH["Agent GitHub<br/>après votre accord"] --> M["MCP GitHub"] --> CI["GitHub Actions<br/>tests UI + API"] --> PG["Rapport Allure en ligne<br/>GitHub Pages"]
    PW --> TU["tests/ui"]
    A --> TA["tests/api"]
```

| # | Étape | Qui | Validation |
|---|---|---|---|
| 1 | Lire la demande, vérifier les tests existants pour éviter les doublons | Orchestrateur | |
| 2 | Explorer la page, proposer les cas UI | Planner | ✋ vous choisissez |
| 3 | Écrire le test brut, puis le mettre au format du framework | Generator, puis Orchestrateur | |
| 4 | Réparer si échec | Healer, puis Orchestrateur | |
| 5 | Choisir les API à tester parmi les 14 routes | Orchestrateur | ✋ vous choisissez les API |
| 6 | Étudier ces API, proposer les cas, puis les automatiser | Agent API | ✋ vous choisissez les cas |
| 7 | Non-régression : lancer **tous** les tests, rapport Allure | Orchestrateur | |
| 8 | Préparer le commit, puis l'envoyer sur `main` | Agent GitHub | ✋ vous confirmez le push |
| 9 | Relancer les tests, puis publier le [rapport Allure en ligne](#rapport-allure-en-ligne-github-pages) | GitHub Actions | automatique après le push |

Une seule branche : `main`. Sans votre accord, rien n'est envoyé sur GitHub.

Les trois agents Playwright sont ceux fournis par Playwright, sans modification. C'est l'orchestrateur qui fait respecter
les règles du framework.

L'agent GitHub a besoin de `.claude/settings.local.json` : voir [Configuration](#configuration).
Les serveurs MCP sont déclarés dans [.mcp.json](.mcp.json).
