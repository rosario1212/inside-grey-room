# Audit de cohérence croisée — scénario 004 (28 décembre 2026)

## Critère éditorial

Une fiche doit donner une ligne d'action brève sans imposer une confession, révéler un fait inaccessible au personnage, contredire les autres joueurs ni neutraliser leurs objectifs. La concision n'est pas un motif pour modifier la vérité canonique, les enjeux ou les règles de découverte. Les indices doivent être compatibles avec les connaissances de départ et le calendrier de révélation.

## Correction effectivement appliquée

Migration Supabase `20261228012634_igr_audit_004_cross_role_coherence_20261228` : A, B et C du scénario 004, après lecture des neuf fiches, des relations, des niveaux, des trames et des 60 enquêtes.

- 8 objectifs stratégiques ajustés (le neuvième conservé).
- 2 passages sur les connaissances partagées précisés.
- 2 résultats d'enquête principale et 3 résultats d'enquête facultative alignés avec les faits établis.
- Aucune modification des relations, des conditions de verdict, de la chronologie, des identités, des trames ou des cycles de découverte.
- Transaction protégée par le contrôle des versions sources, l'absence de partie 004 active et l'égalité exacte entre le pack généré et le pack attendu ne contenant que les changements autorisés. Le tableau facultatif a également été comparé au tableau attendu. Les anciennes parties épinglées ne sont pas réécrites.

## Vérification après migration

| Variante | Fiches | Objectif le plus long | Fiche la plus longue* | Enquêtes principales | Facultatives |
|---|---:|---:|---:|---:|---:|
| A | 3 | 18 mots | 126 mots | 9 | 11 |
| B | 3 | 18 mots | 158 mots | 9 | 11 |
| C | 3 | 18 mots | 160 mots | 9 | 11 |

*Total des zones textuelles principales, hors identité et relations. Zéro objectif manquant ou divergent du champ de compatibilité, zéro résultat vide, zéro identifiant manquant ou dupliqué au sein de chaque catégorie et variante. Requête de contrôle agrégée : `sql/qa/audit-cross-role-004-20261228.sql`.

## Limites

Relecture éditoriale et contrôle des données/runtime généré, pas un test de partie réelle avec des joueurs. Les autres scénarios ne sont pas couverts par cette migration. Le contenu narratif confidentiel et le SQL de modification restent dans l'historique privé de la base ; ce document public ne publie aucun texte de fiches, aucune solution ni aucun indice.
