# Démarche

## Point de départ

J'ai travaillé avec **Claude Code** dans VS Code. Je suis parti d'un projet Playwright vide (`npm init playwright`), avec les
trois agents fournis par Playwright (planner, generator, healer, via `npx playwright init-agents`). J'ai ensuite dessiné
l'architecture : un orchestrateur qui pilote les agents, et moi qui valide à chaque étape importante.

## Comment j'ai travaillé avec l'agent

1. **Je fixe le cadre, l'agent construit.** J'ai donné à Claude mon schéma d'architecture et mes règles (POM, fixtures,
   données en JSON, découpage par domaine, code simple). Il a monté le socle et l'a vérifié avec un test de base.
2. **Je corrige ses choix.** Il avait modifié les trois agents Playwright pour leur apprendre le framework. J'ai refusé :
   ils doivent rester tels que fournis. C'est l'orchestrateur qui met leur test brut au format du projet et le vérifie
   avec une liste de contrôle.
3. **Je lui demande une relecture critique.** À partir de l'énoncé, il a listé les manques, sans rien changer. J'ai alors
   ajouté deux règles : vérifier les tests existants avant d'en créer (`specs/couverture.md`), et lancer **tous** les
   tests à la fin pour détecter les régressions.

## Choix techniques

- **Deux projets Playwright** : `ui` (navigateur) et `api` (sans navigateur), lancés ensemble en CI.
- **API** : le statut HTTP vaut souvent 200 même en erreur, donc les tests vérifient le `responseCode` de la réponse.
- **Allure 3** : le rapport fonctionne avec Node seul, sans Java.
- **Validation humaine** obligatoire avant d'écrire du code (choix des cas) et avant tout push.

## Test réalisé avec la procédure `/ajouter-test`

**Test : [`UI-AUTH-01`](tests/ui/auth/login-valide.spec.ts), connexion avec des identifiants valides.**

- **Analyse et choix** : l'agent planner a proposé 7 cas UI ; j'ai retenu `UI-AUTH-01` et `UI-AUTH-03` (déconnexion).
- **Mise au format** : locators et actions dans `LoginPage`, textes attendus en JSON, identifiants en dur remplacés par la
  fixture `newUser` (compte créé puis supprimé par l'API).
- **Résultat** : un échec pendant la mise au point, car le site était surchargé (« queue full »), puis 3 réussites sur 3.
- **Avec la même procédure** : `UI-AUTH-03`, `API-AUTH-02`, `API-PRODUCTS-01` et `API-BRANDS-01`.
- **Détails** : [plan de test](specs/auth.md) et [rapport d'exécution](reports/2026-12-23-auth.md).

## Limites et pistes

- Site public, parfois surchargé et avec publicités : les tests peuvent être instables. Piste : bloquer les publicités.
- Le serveur MCP Playwright utilise une commande Windows (adaptation macOS / Linux dans le README).
