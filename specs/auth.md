# Plan de test - Login (connexion d'un utilisateur existant)

## Application Overview

Cible : https://automationexercise.com/login, formulaire « Login to your account ». Périmètre : connexion, message d'erreur, validation des champs, état connecté « Logged in as ... » et déconnexion. Hors périmètre : inscription, panier, produits, contact, paiement, suppression de compte via l'UI.

Règles communes à tous les scénarios :
- Chaque scénario est indépendant et démarre dans un contexte navigateur neuf (non connecté, sans cookies). Fermer la bannière de consentement si elle apparaît ; ignorer les publicités.
- « Compte de test » : créé en précondition par POST multipart/form-data https://automationexercise.com/api/createAccount (name=QA Planner, email unique en @test.com, password fictif, title, birth_date, birth_month, birth_year, firstname, lastname, company, address1, address2, country, zipcode, state, city, mobile_number). Réponse attendue : {"responseCode": 201, "message": "User created!"} (statut HTTP 200).
- Nettoyage, même en cas d'échec : DELETE https://automationexercise.com/api/deleteAccount (form-data email, password). Réponse attendue : {"responseCode": 200, "message": "Account deleted!"}. Le code métier est dans le corps, pas dans le statut HTTP.

Locators repérés : champ e-mail [data-qa="login-email"] (placeholder « Email Address », type email, required) ; champ mot de passe [data-qa="login-password"] (placeholder « Password », type password, required) ; bouton [data-qa="login-button"] (rôle button « Login ») ; titre rôle heading « Login to your account » ; liens rôle link « Signup / Login », « Logout », « Delete Account » ; texte « Logged in as <nom> » (le nom est dans une balise b). Le placeholder « Email Address » existe aussi dans le formulaire d'inscription : préférer data-qa.

Messages de validation HTML5 : ils sont générés par le navigateur et dépendent de sa langue. Les textes français ci-dessous ont été observés dans le navigateur d'exploration (bien que navigator.language indique en-US). Les textes d'autres langues n'ont pas été vérifiés : automatiser sur l'état validity (valueMissing, typeMismatch) et l'absence de requête plutôt que sur le libellé.

Anomalies observées (hors scénarios, à signaler à l'équipe) :
1. Après un échec de connexion, le serveur réécrit le mot de passe saisi en clair dans l'attribut value du HTML de la réponse (risque de sécurité).
2. GET https://automationexercise.com/logout sans session renvoie une erreur HTTP 500, page « KeyError at /logout » (page de débogage Django).
3. La comparaison de l'e-mail est sensible à la casse : l'e-mail du compte saisi en majuscules est refusé avec « Your email or password is incorrect! ».
4. Après déconnexion, le retour arrière du navigateur revient sur l'accueil, affiché déconnecté (aucune session restaurée).

Non vérifié : blocage après plusieurs tentatives (rate limiting), expiration de session, saisie de caractères spéciaux ou injections, navigateurs autres que Chromium.

## Test Scenarios

### 1. Connexion et déconnexion - nominal

**Seed:** `tests/ui/seed.spec.ts`

#### 1.1. UI-AUTH-01 [nominal] Connexion avec des identifiants valides — ✅ validé

**File:** `tests/ui/auth/login-valide.spec.ts`

**Steps:**
  1. Précondition : créer un compte de test par l'API. Ouvrir la page d'accueil puis cliquer sur « Signup / Login ».
    - expect: URL : https://automationexercise.com/login
    - expect: Titre de page : « Automation Exercise - Signup / Login »
    - expect: Le titre « Login to your account » est visible
  2. Saisir l'e-mail et le mot de passe du compte puis cliquer sur « Login ».
    - expect: URL : https://automationexercise.com/
    - expect: Titre de page : « Automation Exercise »
    - expect: La barre de navigation affiche « Logged in as QA Planner », « Logout » et « Delete Account » (ne pas cliquer sur ce dernier)
    - expect: Le lien « Signup / Login » n'est plus affiché
  3. Nettoyage : supprimer le compte par l'API.
    - expect: Réponse « Account deleted! »

#### 1.2. UI-AUTH-02 [nominal] La session persiste après rechargement et accès direct à /login — ⏸ non retenu

**File:** `tests/ui/auth/ui-auth-02-session-persistante.spec.ts`

**Steps:**
  1. Précondition : créer un compte de test par l'API, puis se connecter via /login.
    - expect: « Logged in as QA Planner » est visible
  2. Recharger la page.
    - expect: « Logged in as QA Planner » et « Logout » restent visibles
  3. Ouvrir directement https://automationexercise.com/login.
    - expect: Redirection vers https://automationexercise.com/ (titre « Automation Exercise »)
    - expect: Le formulaire « Login to your account » n'est pas affiché
    - expect: L'utilisateur reste connecté
  4. Nettoyage : supprimer le compte par l'API.
    - expect: Réponse « Account deleted! »

#### 1.3. UI-AUTH-03 [nominal] Déconnexion après connexion — ✅ validé

**File:** `tests/ui/auth/deconnexion.spec.ts`

**Steps:**
  1. Précondition : créer un compte de test par l'API, puis se connecter via /login.
    - expect: « Logged in as QA Planner » est visible
  2. Cliquer sur « Logout » dans la barre de navigation.
    - expect: URL : https://automationexercise.com/login
    - expect: Titre de page : « Automation Exercise - Signup / Login »
    - expect: Le formulaire « Login to your account » est affiché avec des champs vides
    - expect: « Signup / Login » est visible ; « Logged in as », « Logout » et « Delete Account » sont absents
  3. Ouvrir la page d'accueil.
    - expect: L'utilisateur est toujours déconnecté : « Signup / Login » visible, « Logged in as » absent
  4. Nettoyage : supprimer le compte par l'API.
    - expect: Réponse « Account deleted! »

### 2. Connexion - négatif

**Seed:** `tests/ui/seed.spec.ts`

#### 2.1. UI-AUTH-04 [négatif] Mot de passe incorrect pour un compte existant — ⏸ non retenu

**File:** `tests/ui/auth/ui-auth-04-mot-de-passe-incorrect.spec.ts`

**Steps:**
  1. Précondition : créer un compte de test par l'API. Ouvrir /login.
    - expect: Le formulaire « Login to your account » est affiché
  2. Saisir l'e-mail du compte, un mot de passe erroné (ex. « mauvais ») puis cliquer sur « Login ».
    - expect: Message en rouge : « Your email or password is incorrect! »
    - expect: URL : https://automationexercise.com/login, titre « Automation Exercise - Signup / Login »
    - expect: L'e-mail saisi reste dans le champ
    - expect: L'utilisateur reste déconnecté : « Signup / Login » visible, « Logged in as » absent
  3. Nettoyage : supprimer le compte par l'API.
    - expect: Réponse « Account deleted! »

#### 2.2. UI-AUTH-05 [négatif] E-mail inconnu — ⏸ non retenu

**File:** `tests/ui/auth/ui-auth-05-email-inconnu.spec.ts`

**Steps:**
  1. Précondition : aucun compte à créer. Ouvrir /login.
    - expect: Le formulaire « Login to your account » est affiché
  2. Saisir un e-mail unique jamais inscrit en @test.com, un mot de passe quelconque puis cliquer sur « Login ».
    - expect: Message : « Your email or password is incorrect! » (identique à UI-AUTH-04 : ne révèle pas si le compte existe)
    - expect: URL : https://automationexercise.com/login
    - expect: « Logged in as » absent

#### 2.3. UI-AUTH-06 [négatif] Champs obligatoires vides — ⏸ non retenu

**File:** `tests/ui/auth/ui-auth-06-champs-vides.spec.ts`

**Steps:**
  1. Ouvrir /login, laisser les deux champs vides et cliquer sur « Login ».
    - expect: Aucune requête POST /login ; URL inchangée
    - expect: Focus sur le champ e-mail, validity.valueMissing vrai, message du navigateur : « Veuillez renseigner ce champ. »
  2. Saisir « user@test.com » dans l'e-mail, laisser le mot de passe vide et cliquer sur « Login ».
    - expect: Aucune requête POST /login
    - expect: Focus sur le mot de passe, message : « Veuillez renseigner ce champ. »
  3. Vider l'e-mail, saisir un mot de passe et cliquer sur « Login ».
    - expect: Aucune requête POST /login
    - expect: Focus sur l'e-mail, message : « Veuillez renseigner ce champ. »
    - expect: Le message « Your email or password is incorrect! » n'apparaît jamais

#### 2.4. UI-AUTH-07 [négatif] Format d'e-mail invalide — ⏸ non retenu

**File:** `tests/ui/auth/ui-auth-07-format-email.spec.ts`

**Steps:**
  1. Ouvrir /login, saisir un mot de passe quelconque, puis l'e-mail « abc » et cliquer sur « Login ».
    - expect: Aucune requête POST /login ; validity.typeMismatch vrai
    - expect: Message : « Veuillez inclure "@" dans l'adresse e-mail. Il manque un symbole "@" dans "abc". »
  2. Remplacer l'e-mail par « abc@ » et cliquer sur « Login ».
    - expect: Aucune requête POST /login
    - expect: Message : « Veuillez saisir la partie manquante après le symbole "@". L'adresse "abc@" est incomplète. »
  3. Remplacer l'e-mail par « @test.com » et cliquer sur « Login ».
    - expect: Aucune requête POST /login
    - expect: Message : « Veuillez saisir la partie manquante avant le caractère "@". L'adresse "@test.com" est incomplète. »
