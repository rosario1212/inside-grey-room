# Relecture jouabilité des fiches — 28 décembre 2026

## Critère éditorial
Référence : GAMEPLAY_PHILOSOPHY_V2.md et règlement du jeu. Le joueur doit pouvoir identifier rapidement son personnage, la situation, ce qu'il a fait et sait, ce qu'il peut protéger, ainsi qu'une stratégie praticable pendant une vraie conversation. L'objectif ne prescrit pas un aveu, une fausse affirmation obligatoire ou une réussite procédurale nouvelle : il donne une direction, en laissant la liberté de jouer. Un innocent peut défendre son innocence sans prétendre connaître la solution ; un responsable peut protéger ses secrets et défendre son intention. Les critères de victoire et les degrés de responsabilité restent inchangés.

### Passage éditorial dossier par dossier
1. Lire la fiche effective et ses relations, pas seulement le manuscrit source. Vérifier le niveau de responsabilité.
2. Remplacer les buts vagues ou contradictoires par une ou deux actions concrètes : défendre une version, vérifier un fait, protéger une information, expliquer son intention si les faits sont établis.
3. Éviter de révéler un fait inconnu au joueur sous prétexte de lui dire qu'il l'ignore. Les incertitudes neutres restent autorisées.
4. Cible indicative : objectif au plus 25 mots, fiche au plus 160 mots (exceptions 005 et 006 : 220 ; respecter également les contrôles internes des builders). La longueur est une aide, pas une mesure de compréhension.
5. Préserver tous les indices, liens, dates, faits, verdicts et règles ; contrôler les différences exactes du pack. Une modification significative ne passe pas sans relecture et une nouvelle vérification.
6. Ne pas activer un lot quand une salle concernée est active. Ne pas modifier les packs déjà épinglés. Valider avant de poursuivre le lot suivant.

## Corrections réelles de la base
- 20261228005911 — `igr_audit_003_actionable_goals_and_knowledge_20261228`: 9 objectifs, 5 passages de connaissances, 6 liens réécrits. Suppression des formulations qui révélaient ou suggéraient inutilement ce que le personnage n'était pas censé savoir. Trois variantes vérifiées.
- 20261228005955 — `igr_audit_006_actionable_goals_20261228`: 9 objectifs rendus concrets et 1 formulation de secret clarifiée. Trois variantes vérifiées.
- 20261228010157 — `igr_audit_001_strategic_goals_20261228`: 5 objectifs corrigés pour préserver l'intérêt stratégique du suspect et éviter un aveu imposé. Trois variantes vérifiées.

Les migrations sont dans l'historique privé de la base Supabase. Ne pas publier les passages privés dans ce dépôt public. Les mises à jour ont été atomiques, réservées aux empreintes sources vérifiées et contrôlées contre le pack attendu (seuls les champs autorisés peuvent différer, et là où nécessaire, leur miroir cinématique). Verdicts, niveaux, chronologies et indices intacts. Les nouveaux packs ont été relus après activation. Les 27 cartes de 001, 003, 006 ont été examinées dans leur contexte ; 23 objectifs ont été modifiés. Les objectifs des six scénarios à quatre ont été lus, mais cela n'est pas une validation complète du contexte des 27 autres fiches.

## Contrôles read-only réexécutés
| Scénario | Cartes | Objectif max (mots) | Carte max (mots) | Objectifs manquants | Divergence objectif/position |
| --- | ---: | ---: | ---: | ---: | ---: |
| 001 | 9 | 21 | 137 | 0 | 0 |
| 003 | 9 | 22 | 138 | 0 | 0 |
| 004 | 9 | 19 | 159 | 0 | 0 |
| 005 | 9 | 17 | 170 | 0 | 0 |
| 006 | 9 | 18 | 154 | 0 | 0 |
| 009 | 9 | 21 | 151 | 0 | 0 |

Les 54 objectifs sont présents et ≤25 mots ; les six séries sont dans les seuils de longueur. Le test ciblé de certaines expressions qui présupposent un fait inconnu ne signale plus les fiches ou relations de ces six scénarios. Ce filtre peut manquer des fuites et ne remplace pas une relecture humaine.

## Présentation en préversion
Le bloc TON OBJECTIF est placé directement après l'identité, avant l'histoire et les faits ; ni nouveau texte de scénario ni nouvelle tâche. Les autres blocs, les secrets et les missions spéciales restent en place. Le contrôle DOM avec fixture inventée vérifie identité, ordre, unicité de l'objectif, dédoublonnage, conseils facultatifs et conservation des missions. Test local exécuté avec succès ; syntaxe JS et cohérence de la version de ressource avec le service worker validées. La vérification CI et le rendu multi-appareils restent des étapes distinctes.

## Suite sans précipitation
- Lire entièrement les rôles 004, 005, 009 dans leurs variantes ; ne corriger que les véritables défauts de stratégie, clarté ou asymétrie.
- Puis prendre les scénarios 007–020 dans l'ordre du risque (incohérences avant surcharge, non pas raccourcissement automatique). Les 62 fiches au-delà du seuil restent dans la file de l'audit précédent. Refaire la validation des packs réels après chaque lot.
- Revoir les DLC dans leur ordre de lancement, avec leurs conditions de victoire propres. Ne pas activer les variantes en review automatiquement.
- Voir AUDIT_RUNTIME_EDITORIAL_20261228.md pour les limites techniques restantes : tests vidéo réels, portée de la confidentialité Héritage, revue Cartel, commerce et fusion. Aucun nouveau changement de configuration vidéo, commerce ou visibilité du dépôt pendant ce lot. 

### Publication du cache
Le premier lot CI a détecté une discordance des révisions historiques après le changement de présentation. Les quatre tests de version et le finaliseur ont été alignés sur la même révision PWA ; aucune assertion métier ni contrôle de sécurité supprimé. Nouvelle campagne CI déclenchée.
