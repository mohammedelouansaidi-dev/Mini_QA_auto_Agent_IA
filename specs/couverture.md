# Couverture des tests automatisés

Registre tenu à jour par l'orchestrateur `/ajouter-test` (étape 7) et lu avant chaque nouvelle demande (étape 1 bis)
pour éviter les doublons.

| ID | Type | Domaine | Fonction / Route | Fichier |
|---|---|---|---|---|
| UI-AUTH-01 | UI | auth | Connexion avec identifiants valides | `tests/ui/auth/login-valide.spec.ts` |
| UI-AUTH-03 | UI | auth | Déconnexion | `tests/ui/auth/deconnexion.spec.ts` |
| API-AUTH-02 | API | auth | POST `verifyLogin` – mot de passe incorrect | `tests/api/auth/mot-de-passe-incorrect.spec.ts` |
| API-PRODUCTS-01 | API | products | GET `productsList` – liste des produits | `tests/api/products/liste-produits.spec.ts` |
| API-BRANDS-01 | API | brands | GET `brandsList` – liste des marques | `tests/api/brands/liste-marques.spec.ts` |
