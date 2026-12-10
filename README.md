# Voûte connectée

Épreuve finale à caractère synthèse — 420-W50-SF (Programmation mobile et objets connectés)

Le projet comprend deux parties qui ne se parlent jamais directement. **Firestore** fait le lien entre elles :

- **Le montage IoT** : un coffre-fort autonome basé sur un ESP32. Il s'ouvre avec un badge NFC suivi d'un code à 4 chiffres. Il surveille aussi la température et les mouvements à l'intérieur et inscrit chaque événement dans Firestore.
- **L'application mobile (Expo)** : le poste du gestionnaire. Elle sert à enregistrer les coffres, à assigner les badges et à consulter le journal des événements et les mesures de température.

Chaque collection est écrite d'un seul côté. Le montage écrit `evenements` et `mesures`. L'application écrit `coffres`, `badges` et `users`.

---

## Membres de l'équipe

| Membre | Compte GitHub | Partie principale |
|---|---|---|
| _(Khaled Idrissa Adamou)_ | `Khaledidi` | Montage IoT (composants, machine à états, Firestore côté ESP32) |
| _(Pablo Morato Gomez)_ | `pablomgProgOO` | Application mobile (Expo) |

Les deux membres ont assemblé le montage et contribué aux deux projets.

## Dépôt Git

<https://github.com/pablomgProgOO/TP-EFCS-PMO>

| Dossier | Contenu |
|---|---|
| [`TP-EFCS-CONNECT/`](TP-EFCS-CONNECT/) | Projet PlatformIO du montage (correspond au dossier `iot/`) |
| [`TP-EFCS-MOBILE/`](TP-EFCS-MOBILE/) | Projet Expo de l'application (correspond au dossier `mobile/`) |

---

## 1. Montage IoT

### 1.1 Matériel

| Composant | Qté | Rôle |
|---|---|---|
| ESP32 (ESPDuino-32) | 1 | Contrôleur, Wi-Fi |
| Module NFC PN532 + carte et tag | 1 | Lecture des badges |
| Afficheur 4 chiffres TM1637 | 1 | Saisie du code |
| Boutons-poussoirs A et B | 2 | A : chiffre suivant / fermer. B : confirmer le chiffre |
| Matrice 8x8 WS2812B | 1 | État de l'authentification |
| Servomoteur | 1 | Verrou |
| DEL verte, rouge, blanche + résistances 220 Ω | 3 | État du coffre et jumelage |
| Capteur DHT22 | 1 | Température |
| Détecteur de mouvement PIR HC-SR501 | 1 | Mouvement dans le coffre |

### 1.2 Broches utilisées

| Composant | Broche(s) ESP32 | Remarque |
|---|---|---|
| PN532 (I2C) | **SDA = IO21**, **SCL = IO22** | Bus I2C matériel de l'ESP32 |
| TM1637 | **CLK = IO16**, **DIO = IO17** | |
| Bouton A | **IO25** | `INPUT_PULLUP` : appuyé = `LOW` |
| Bouton B | **IO26** | `INPUT_PULLUP` : appuyé = `LOW` |
| Servomoteur (signal) | **IO13** | 0° = ouvert, 180° = fermé |
| Matrice WS2812B (DIN) | **IO27** | Luminosité limitée à 20/255 |
| DEL 1 — coffre ouvert (verte) | **IO19** | |
| DEL 2 — coffre fermé / alerte (rouge) | **IO23** | Clignote lors d'une alerte |
| DEL 3 — coffre jumelé (blanche) | **IO18** | |
| DHT22 (data) | **IO4** | |
| PIR HC-SR501 (OUT) | **IO35** | Broche en entrée seulement, sans pull-up interne |

Ces broches sont aussi listées en commentaire au début de [`src/main.cpp`](TP-EFCS-CONNECT/src/main.cpp). Les constantes de broches se trouvent dans les fichiers `.h` de chaque module ([`include/`](TP-EFCS-CONNECT/include/)).

### 1.3 Branchement détaillé

Toutes les masses (GND) sont reliées ensemble : ESP32, modules, servomoteur et alimentation externe s'il y en a une.

| Composant | Broche du composant | Relié à |
|---|---|---|
| **PN532** | VCC | 3V3 (ou 5V selon le module) |
| | GND | GND |
| | SDA | IO21 |
| | SCL | IO22 |
| | Interrupteurs du module | Position **I2C** (SEL0 = ON, SEL1 = OFF) |
| **TM1637** | VCC | 3V3 |
| | GND | GND |
| | CLK | IO16 |
| | DIO | IO17 |
| **Bouton A** | Patte 1 | IO25 |
| | Patte 2 | GND |
| **Bouton B** | Patte 1 | IO26 |
| | Patte 2 | GND |
| **Servomoteur** | Rouge (V+) | **5V** |
| | Brun/noir (GND) | GND |
| | Orange/jaune (signal) | IO13 |
| **Matrice WS2812B** | 5V | **5V** |
| | GND | GND |
| | DIN | IO27, à travers une résistance d'environ 330 Ω |
| **DEL 1 (verte)** | Anode (+, patte longue) | IO19 |
| | Cathode (−) | Résistance 220 Ω → GND |
| **DEL 2 (rouge)** | Anode (+) | IO23 |
| | Cathode (−) | Résistance 220 Ω → GND |
| **DEL 3 (blanche)** | Anode (+) | IO18 |
| | Cathode (−) | Résistance 220 Ω → GND |
| **DHT22** | VCC (+) | 3V3 |
| | DATA (out) | IO4. Résistance de tirage de 10 kΩ vers 3V3 si le module n'en a pas déjà une |
| | GND (−) | GND |
| **PIR HC-SR501** | VCC | **5V** |
| | OUT | IO35 (le signal de sortie est en 3,3 V) |
| | GND | GND |

> **Précautions**
> - **Matrice :** ses 64 DELs consomment beaucoup de courant à pleine intensité. C'est pourquoi la luminosité est limitée à 20 dans [`matrix.h`](TP-EFCS-CONNECT/include/matrix/matrix.h).
> - **Servomoteur :** il doit être alimenté en 5 V. S'il fait redémarrer l'ESP32 en bougeant, il faut l'alimenter séparément en gardant la masse commune.
> - **PIR :** le détecteur a besoin d'environ une minute après la mise sous tension pour se stabiliser. Ses deux potentiomètres règlent la sensibilité et la durée du signal. Le programme ignore aussi les 5 premières secondes.
> - **PN532 :** si le moniteur série affiche « PN532 introuvable », vérifiez la position des interrupteurs (mode I2C) et les fils SDA/SCL. Le reste du coffre démarre quand même.

### 1.4 Comportement visible

| Élément | Signification |
|---|---|
| Servo 0° / 180° | Coffre ouvert / fermé (verrouillé) |
| DEL 1 (verte) | Coffre ouvert |
| DEL 2 (rouge) | Fixe : coffre fermé. Clignote sans arrêt : température hors limites. 10 clignotements : mouvement détecté coffre fermé |
| DEL 3 (blanche) | Allumée : coffre jumelé (enregistré dans l'application) |
| Afficheur `----` | Coffre non enregistré |
| Matrice rouge fixe | Coffre fermé, en attente d'un badge |
| Matrice 3 × rouge | Badge inconnu, badge refusé ou code erroné |
| Matrice 3 × vert, puis vert fixe | Badge accepté, saisie du code |

**Saisie du code :** A augmente le chiffre courant (9 revient à 0). B confirme le chiffre et passe au suivant. Après 5 secondes sans appui, la saisie est abandonnée.

### 1.5 Machine à états

Le programme est structuré en machine à états ([`stateMachine/`](TP-EFCS-CONNECT/src/stateMachine/)) :

```
NON_ENREGISTRE ──(coffre trouvé dans Firestore)──► OUVERT
OUVERT ──(A)──► FERME                                        [FERMETURE]
FERME ──(badge inconnu / refusé)──► ANIM_REFUS ──► FERME     [BADGE_INCONNU / BADGE_REFUSE]
FERME ──(badge autorisé)──► ANIM_ACCEPTE ──► SAISIE_CODE
SAISIE_CODE ──(bon code)──► OUVERT                           [OUVERTURE]
SAISIE_CODE ──(mauvais code)──► ANIM_REFUS ──► FERME         [CODE_ERRONE]
SAISIE_CODE ──(5 s sans appui)──► FERME                      (aucun événement)
```

`ANIM_ACCEPTE` et `ANIM_REFUS` ont été ajoutés pour les 3 clignotements de la matrice. La surveillance tourne en parallèle de la machine à états :

- **Toutes les 60 s**, le montage :
  - mesure la température et l'écrit dans `mesures` ;
  - relit `coffres/{ID_COFFRE}`, ce qui détecte le jumelage et met à jour le code et les limites ;
  - gère l'alerte de température : un seul `TEMP_ALERTE` est émis au moment où la température sort des limites.
- **Mouvement coffre fermé :** la DEL 2 clignote 10 fois et un événement `MOUVEMENT` est ajouté.

Aucun `delay()` n'est utilisé pour les clignotements, l'inactivité ou les mesures : tout est géré avec `millis()`. Les écritures Firestore sont faites après les actions visibles, pour que les animations ne figent pas. L'heure est synchronisée par NTP au démarrage pour que l'horodatage soit exact.

### 1.6 Organisation du code

| Module | Rôle |
|---|---|
| [`main.cpp`](TP-EFCS-CONNECT/src/main.cpp) | Wi-Fi, NTP, boucle principale, surveillance |
| `stateMachine/` | États du coffre, saisie et vérification du code |
| `firestore/auth` | Authentification anonyme Firebase |
| `firestore/logger` | Écriture des `evenements` et des `mesures` |
| `firestore/reader` | Lecture de `coffres/{id}` et `badges/{uid}` |
| `buttons/` | Boutons A et B avec anti-rebond |
| `display/` | Afficheur TM1637 |
| `matrix/` | Matrice WS2812B (couleur fixe ou N clignotements) |
| `servo/` | Servomoteur (ouvert / fermé) |
| `led/` | DEL 1 à 3, clignotements de la DEL 2 |
| `nfc/` | Lecture de l'UID des badges (PN532) |
| `temp/` | Lecture du DHT22 |
| `mouvement/` | Détection d'un nouveau mouvement (PIR) |

### 1.7 Bibliothèques (PlatformIO)

Elles sont déclarées dans [`platformio.ini`](TP-EFCS-CONNECT/platformio.ini) et installées automatiquement à la compilation :

| Bibliothèque | Version |
|---|---|
| `mobizt/Firebase Arduino Client Library for ESP8266 and ESP32` | ^4.4.17 |
| `adafruit/Adafruit PN532` | ^1.3.4 |
| `adafruit/Adafruit NeoMatrix` (+ NeoPixel, GFX) | ^1.3.3 |
| `smougenot/TM1637` | 0.0.0-alpha+sha.9486982048 |
| `madhephaestus/ESP32Servo` | ^3.0.5 |
| `adafruit/DHT sensor library` | ^1.4.7 |

Plateforme : `espressif32`, carte `esp32dev`, framework Arduino. La bibliothèque Firebase étant volumineuse, le projet utilise la table de partitions `huge_app.csv`.

### 1.8 Configuration : `secrets.h`

Les identifiants ne sont **jamais** versés dans le dépôt : `include/secrets.h` est exclu par le `.gitignore`.

1. Copier [`include/secrets.exemple.h`](TP-EFCS-CONNECT/include/secrets.exemple.h) sous le nom `include/secrets.h`.
2. Remplir les valeurs :

| Constante | Où la trouver |
|---|---|
| `API_KEY` | Console Firebase → Paramètres du projet → Général → « Clé API Web » |
| `PROJECT_ID` | Console Firebase → Paramètres du projet → « ID du projet » |
| `SSID`, `PASSWORD` | Réseau Wi-Fi 2,4 GHz utilisé par l'ESP32 |
| `ID_COFFRE` | Identifiant choisi pour ce coffre (ex. `coffre-alice`). Il doit être saisi **exactement pareil** dans l'application |

Le code d'ouverture n'est jamais écrit dans le moniteur série.

### 1.9 Lancement

1. Ouvrir le dossier `TP-EFCS-CONNECT/` dans VS Code avec l'extension PlatformIO.
2. Créer `include/secrets.h` (section 1.8).
3. Brancher l'ESP32, puis lancer **Upload** et ouvrir le **Monitor** (115200 bauds).
4. Le moniteur doit afficher, dans l'ordre : connexion Wi-Fi, heure NTP, Firebase prêt.

> Sous Windows, si la compilation échoue dans la bibliothèque Firebase à cause de chemins trop longs, placez le projet dans un dossier au chemin court. Si l'édition des liens échoue sur `firmware.elf`, fermez le moniteur série et recommencez.

---

## 2. Application mobile

### 2.1 Fonctionnalités

- **Authentification :**
  - inscription (courriel, mot de passe, prénom, nom, avatar) et connexion avec Firebase Auth, session persistée ;
  - avatar dans la barre du haut, avec un menu : Coffres, Badges, Journal, Se déconnecter.
- **Onglet Coffres :**
  - liste avec l'état (Ouvert/Fermé) et la dernière température, mise en évidence si elle est hors limites ;
  - ajout et modification d'un coffre ;
  - détails avec les 20 dernières mesures.
- **Onglet Badges :**
  - badges enregistrés et badges inconnus (tirés des événements `BADGE_INCONNU`) ;
  - assignation, modification et suppression d'un badge, avec confirmation.
- **Onglet Journal :** les 50 derniers événements, avec une couleur et un libellé par type, et des filtres par coffre et par type.
- **Pas de temps réel :** chaque écran se recharge à l'affichage et quand on tire la liste vers le bas.

### 2.2 Organisation du code

```
TP-EFCS-MOBILE/
├── firebaseConfig.ts        Initialisation Firebase (lit .env)
└── src/
    ├── app/                 Routes Expo Router
    │   ├── _layout.tsx      Stack racine + redirection selon la connexion
    │   ├── login.tsx, register.tsx
    │   ├── (auth)/          Onglets : coffres, badges, journal
    │   ├── coffre/          [id].tsx (détails), formulaire.tsx (ajout/modif)
    │   └── badge/           formulaire.tsx (assigner/modifier)
    ├── components/          Composants réutilisables (AppHeader, CoffreCard, EvenementItem…)
    ├── contexts/, hooks/    Contexte d'authentification
    ├── services/            Accès à Firestore (coffres, badges, evenements)
    ├── types/               Un type TypeScript par collection
    └── utils/               Messages d'erreur, stockage de l'avatar
```

### 2.3 Bibliothèques principales

| Paquet | Rôle |
|---|---|
| `expo` ~58, `expo-router` | Application et navigation (Stack + Tabs) |
| `react-native` 0.88, `react` 19 | Interface |
| `firebase` ^13 | Authentication et Firestore (API modulaire) |
| `@react-native-async-storage/async-storage` | Persistance de la session et de l'URI de l'avatar |
| `expo-image-picker` | Choix de l'avatar |

La liste complète se trouve dans [`package.json`](TP-EFCS-MOBILE/package.json).

### 2.4 Configuration : `.env`

Le fichier `TP-EFCS-MOBILE/.env` n'est pas versé dans le dépôt. Créez-le avec les valeurs de l'application Web de votre projet Firebase (Console Firebase → Paramètres du projet → Vos applications → Configuration du SDK) :

```env
EXPO_PUBLIC_FIREBASE_API_KEY=...
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=...
EXPO_PUBLIC_FIREBASE_PROJECT_ID=...
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=...
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=...
EXPO_PUBLIC_FIREBASE_APP_ID=...
```

Écrivez les valeurs sans guillemets. Après toute modification du fichier, redémarrez Expo.

### 2.5 Lancement

```bash
cd TP-EFCS-MOBILE
npm install
npx expo start
```

Scannez ensuite le code QR avec **Expo Go**. Le téléphone et l'ordinateur doivent être sur le même réseau. Sinon, utilisez `npx expo start --tunnel`.

---

## 3. Configuration du projet Firebase

1. **Authentication → Sign-in method :** activer **Adresse courriel/Mot de passe** pour l'application et **Anonyme** pour le montage.
2. **Firestore Database :** créer la base, puis publier ces règles :

   ```
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /{document=**} {
         allow read, write: if request.auth != null;
       }
     }
   }
   ```

3. **Index composites :** le Journal filtre (`where`) et trie (`orderBy horodatage`) les événements. La première fois qu'un filtre est utilisé, Firestore renvoie une erreur qui contient un lien. Ce lien apparaît dans le terminal Expo et crée l'index. Il faut un index pour chaque combinaison de filtres utilisée (coffre, type, coffre + type).

### Modèle de données

| Collection | Champs | Écrite par |
|---|---|---|
| `coffres/{idCoffre}` | `nom`, `code` (4 chiffres), `tempMin`, `tempMax`, `dateCreation` | Application |
| `badges/{uid}` | `nom`, `coffres` (liste d'ID), `actif` | Application |
| `evenements/{auto}` | `type`, `coffre`, `badge` (si applicable), `horodatage` | Montage |
| `mesures/{auto}` | `coffre`, `temperature`, `horodatage` | Montage |
| `users/{uid}` | `firstName`, `lastName` | Application |

L'UID d'un badge est écrit en hexadécimal majuscule, sans séparateur (ex. `DA9E2607`).

Types d'événements : `OUVERTURE`, `FERMETURE`, `BADGE_INCONNU`, `BADGE_REFUSE`, `CODE_ERRONE`, `TEMP_ALERTE`, `MOUVEMENT`.

---

## 4. Utilisation de l'intelligence artificielle

Conformément à la section 8 de l'énoncé, toutes les utilisations de l'IA sont déclarées ici.

- **Outil :** Claude Code (modèle Claude Opus 5.5, Anthropic), dans VS Code
- **Utilisé par :** `Khaledidi et pablomgProgOO`
- **Période :** du 30 novembre au 9 décembre 2026

### 4.1 Prompts utilisés (Khaledidi et Pablo)

Prompts écrits dans l'ordre chronologique. Les sorties du moniteur série et les messages d'erreur collés sont résumés entre crochets.

1. « je te présente mon tp. voici les pin que J'ai utiliser: » [tableau des broches de la section 1.2]
2. « moi je m'occupe de la partie composant. Regarde le TP2 (C:\cegep_auto_2026\prog_mobile_obj_conecter\TP\TP2_COFFRE-FORT_2354104) pour voir ce que l'on peut importer »
3. « ok »
4. « la matrix n'allume pas »
5. « ok ça marche. Pourquoi tu n'as pas amené les boutons ? »
6. « finalement j'ai ramené tout le code complet de bouton. on va le modifier après. Je test dans main mais ça ne marche pas »
7. « problème : » [journal d'erreur « Guru Meditation / Stack canary watchpoint triggered »]
8. [sortie du moniteur série : Wi-Fi et NTP fonctionnels]
9. « je viens de pull les ajout de mon collegue »
10. « corrige les points 1 à 5 »
11. [erreur de compilation : `'string' does not name a type`]
12. « ça marche, l'UID s'affiche. Pour les led j'aimarais avoir le même truc que la matrix pour le clignotement du led rouge »
13. « je viens de faire à ma façon. Quand je teste le tout dans le main, je ressent une certaine latence quand j'appuie sur les boutons depuis que le detecteur de mouvement est implémenté »
14. « ok maintenant importe la machine à état que j'ai fais au TP2 »
15. « importe le logger Firestore du TP2 »
16. « Token info: ... Token error: code: 400, message: INVALID_EMAIL »
17. « ok ça marche »
18. [moniteur série : « Firestore : erreur - Missing or insufficient permissions. »]
19. « ok ça marche »
20. « oui vas-y »
21. « maintenant on s'attaque au l'app mobile »
22. « J'ai un problème. Disons que quand j'entre dans l'application et que j'essaie de me créer un compte, j'ai une erreur. »
23. « je crois que j'ai tout fais »
24. « Bon, maintenant, dis-moi ce que je dois faire dans l'ordre pour tester le tout. »
25. « Voilà, c'est bon. Maintenant, occupe-toi du readme. En précisant les connexions avec les composants et tout, et tout, et tout. »
26. « Quels sont les fichiers que tu reccomande de garder de ce travail pour ceci, et est-ce que je remplace les fichiers (auth) par les fichiers de coffre badge et evenements »
27. « Est-ce que le moteur doit tourner tout le temps »
28. « Explique moi l'erreur dans le terminal * 10 »
29. « Ce quoi que tu me recommande de faire pour garder les données des badges dans les documents»
30. « Ce quoi que tu me recommande de faire pour garder les données des id de badges dans les documents»
31. « Est-ce que je separe le id avec le reste des données et comment»
32. « Mon application ades problèmes pour ce connecter au firebase, explique moi ce que cette photo veut dire (Screenshot de l'appli mobile)»
33. « Est-ce que je separe le id avec le reste des données et comment»
34. « Pour le dht22 il faut tu mesurer aussi l'humidité»



### 4.2 Ce que l'IA a produit ou modifié

- **Montage IoT :**
  - adaptation des modules du TP2 (servo, afficheur, matrice, boutons, machine à états, authentification et logger Firestore) aux nouvelles broches;
  - écriture du module `firestore/reader` (lecture des coffres et des badges) ;
  - ajout des fonctions d'alerte de la DEL 2 (`setRedLedBase`, `startRedLedAlert`, `stopRedLedAlert`, `redLedBlinking`) ;
  - logique de surveillance dans `main.cpp`.
- **Corrections IoT :**
  - pile de `loop()` augmentée (`SET_LOOP_TASK_STACK_SIZE`) ;
  - broches des boutons ;
  - erreurs de compilation des modules NFC, température et mouvement ;
  - lecture NFC limitée à l'état `FERME` pour supprimer la latence des boutons.
- **Application mobile :**
  - ajout de messages d'erreur dans `utils/authErrors.ts` ;
  - revue des écrans et conseils (redirection après connexion, index Firestore) ;
  - plan de test.
  - Debogage d'erreurs
  - Donner des lignes avec documentation qui aident dans le debogage
- **Documentation :** rédaction de ce `README.md`.