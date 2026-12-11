# Audit éditorial — 11 décembre 2026

## Portée réelle
Inventaire en lecture seule des sources Supabase, puis examen des champs de fiches privées et revue manuelle des formulations d'ignorance détectées. Les données de jeu sont restées dans la base privée. Les 44 packs de base, 144 manuscrits v99 (48 identifiants), 15 variantes Omertà autonomes, 3 releases Casino, 9 brouillons Terreur et 15 profils Cartel 029 ont été recensés ; ces ensembles se recoupent et ne représentent pas tous les mêmes runtimes. Le dossier 028 n'est pas dans v99, 031 utilise une structure différente. Les campagnes Héritage autonomes et les sources spécialisées ne sont pas certifiées par le comptage ci-dessous.

## Comptage des champs
Les mots ont été comptés par séparation des espaces dans identité, histoire, chronologie, connaissances, secrets et objectif ; relations et conseils exclus, ponctuation et heures peuvent modifier le résultat. Les exceptions 005/006 sont exclues de la mesure >160, sans certification du plafond de 220 relations comprises.

| Source et statut | Entrées | >160 hors exceptions | Marqueurs d'ignorance dans connaissances | Objectifs à formulation orale (heuristique) |
|---|---:|---:|---:|---:|
| Omertà autonome ready | 105 | 0 | 39 | 0 |
| v99 ready | 222 | 95 | 25 | 76 |
| v99 review | 351 | 21 | 14 | 38 |

Les 678 entrées ne sont pas 678 cartes jouables uniques. Aucun verdict éditorial global ne découle du comptage. Trente entrées en statut review ont des phrases identiques entre connaissances et secrets ; les paraphrases nécessitent une lecture humaine.

## Correctifs
- Identité affichée même si son intitulé figure dans l'histoire ; pas de faux récit dérivé du titre.
- Objectif avant relations ; conseils de défense/conversation repliés à part, missions privées officielles préservées.
- Déduplication du fait d'ouverture de la carte enquêteur.
- Tests comportementaux sur des exemples fictifs.
- 64 propositions de révision du champ de connaissances (39 Omertà, 25 v99, 15 dossiers) stockées dans une table interne non reliée au runtime, avec texte original, empreinte, proposition et statut candidate. Vérification SQL : 64 correspondances à l'original, aucun marqueur ciblé résiduel, RLS active, aucun SELECT accordé à anon/authenticated/service_role. Aucun texte de manuscrit dans GitHub.
- Aucun changement des versions jouables en base, des preuves, de la vérité, des scores ou des parties existantes.

## Validation encore nécessaire
Comparer chaque proposition à la totalité du manuscrit et aux preuves qui l'alimentent ; vérifier les règles de score et les empreintes d'approbation avant toute activation. Traiter ensuite les 95 dépassements et les objectifs oraux, contrôler les relations et l'ordre des faits, et relire chaque source spécialisée (Terreur, Cartel, Régime, Cendres, Kuroi, Maître, Casino). Contrôler que les ignorances ne sont pas transmises au client, pas seulement masquées. Faire des tests réels sur plusieurs appareils. La qualité littéraire, la jouabilité et l'absence de fuite ne sont pas certifiées par des heuristiques.
