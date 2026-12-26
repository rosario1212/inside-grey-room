# Playtest terrain à quatre — préparation de la sortie mobile

Ce protocole est réservé aux parties humaines. Un résultat CI vert ne certifie pas la jouabilité sur quatre téléphones. Les choix de scénarios ci-dessous proviennent du contrat `scripts/four-player-contract-qa.mjs`; leur disponibilité réelle doit être confirmée dans le catalogue avant le début des tests.

## Choix de dossiers sans spoiler

| Dossier | Classique : enquêteur + 3 suspects | Équipe : enquêteur + analyste + 2 suspects |
| --- | --- | --- |
| 001 — La Chambre 222 | Oui | Oui |
| 003 — Le Dernier Protocole | Oui | Non certifié |
| 004 — Les Trois Absents | Oui | Oui |
| 005 — Le Masque Blanc | Oui | Non certifié |
| 006 — Les Cendres du Chalet | Oui | Non certifié |
| 009 — Le Sujet 17 | Oui | Oui |

Ne pas abaisser les minima des autres dossiers, forcer de licence, ou sélectionner une composition non certifiée. Un même joueur ne devrait pas rejouer la même variante connue pour mesurer la difficulté à froid.

## Préparation

- Pour le paquet Android installé, conserver le manifeste de l’artefact CI (version publique, build, commit, SHA-256). Pour iOS, noter le build TestFlight et le manifeste correspondant. Ne pas mélanger des builds différents au cours d’une partie.
- Noter la version affichée, l'appareil / OS / navigateur de chacun et le type de réseau (pas d'identifiants de compte, jetons, codes de cellule ni adresses IP).
- Ouvrir le jeu sur quatre téléphones indépendants, vérifier le chargement et les commandes tactiles. Prévoir Wi-Fi et réseau mobile fiables ; ne pas présumer que la PWA ou le mode local peut charger un scénario sans connexion.
- Prévoir si possible des appareils iOS et Android. Ne pas forcer l'installation d'un paquet non signé.
- Un participant crée la cellule, trois la rejoignent. Une partie complète doit être clôturée avant de lancer la suivante. Éviter le partage des fiches privées.
- Choisir un dossier classique (006 ou 001 par exemple), puis un dossier distinct en équipe (004 ou 009 par exemple), et inverser les rôles. Une troisième partie en local sur un téléphone est recommandée si le temps le permet. Alterner qui explique les règles : au moins une fois, laisser l'application guider les joueurs.

## Vérifications pendant chaque partie

| Étape | Critère |
| --- | --- |
| Démarrage | Code de cellule accepté ; quatre joueurs distincts ; chaque rôle correspond à la composition choisie. |
| Fiches privées | Une carte par joueur, lisible, objectif identifiable, pas de carte d'un autre joueur ni de secret révélé. |
| Enquête | Les trois cycles et les transitions prévues sont possibles ; aucune attente d'un rôle absent ; chronos et quotas identiques sur les appareils concernés ; preuves communes accessibles au bon moment. |
| Reprise | Tester sur un seul appareil volontaire : arrière-plan puis retour, coupure réseau brève hors phase critique. Le joueur retrouve ses rôles, cartes et phase sans lancer une nouvelle cellule. |
| Finale | Tous les acteurs prévus peuvent terminer ; révélation et résultat sont cohérents avec les votes/actions autorisés ; aucune étape bloquée. |
| Nouveau départ | Une autre cellule peut être créée normalement ; le mode local respecte le choix classique/équipe indépendamment du dernier lobby en ligne. |

Si une procédure ou une étape n'est pas disponible dans le dossier, la noter « non applicable » plutôt que de modifier le scénario. Ne pas provoquer de double connexion ou de perte réseau pendant une action irréversible.

## Fiche de retour (par partie)

- ID de dossier, composition, mode et nombre de joueurs :
- Version et plateformes :
- Partie terminée (oui/non), durée réelle :
- Phase et étape exacte du problème, comportement observé, comportement attendu, récupération :
- Chacun note de 1 à 5 : compréhension, immersion, intérêt du rôle, rythme, envie de rejouer.
- Quelle règle était difficile à comprendre ? Quel moment était trop lent ? Quelle action était impossible ? Que changer en priorité ?
- Si seul l'hôte devait payer une extension, quelle valeur accorderiez-vous à l'expérience ?

Ne publier ni fiche privée, ni solution, ni pseudonyme identifiable, ni code de cellule. Les captures doivent être expurgées des données privées et ne pas divulguer les variantes.

## Critères de sortie

- P0 : fuite de secret, impossibilité de terminer, perte de progression, droits erronés.
- P1 : rôle inadapté, blocage récupérable, désynchronisation notable, erreur de chronomètre.
- P2 : lisibilité, friction de navigation, confort, équilibre et retours éditoriaux.

Corriger et rejouer les P0/P1 avant la bêta externe. Compléter ensuite les tests à 7–8 et 10+ joueurs, ainsi que les tests iOS/Android physiques et de paiement/restauration en sandbox. La décision de publication payante ne dépend jamais uniquement de ce playtest à quatre.
