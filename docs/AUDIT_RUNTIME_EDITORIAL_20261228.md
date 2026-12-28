# Audit éditorial des packs réels – 28 décembre 2026

## Correctifs activés dans la base connectée

| Migration distante | Résultat |
| --- | --- |
| 20261228004530 `igr_audit_009_editorial_activation_20261228` | 16 champs relus, six fiches, trois variantes ; toutes les modifications correspondent au résultat prévalidé ; chronologies, objectifs et autres éléments du pack identiques. |
| 20261228004846 `igr_audit_004_short_card_activation_20261228` | Une redondance supprimée, variante C, fiche 2. Seul le texte de présentation de la fiche a changé dans le pack. |
| 20261228005159 `igr_audit_007_short_cards_activation_20261228` | Six champs relus dans deux fiches (A/C) ; indices et secrets concis, chronologies et objectifs inchangés ; projection cinématique cohérente. |

Les correctifs ont été appliqués transactionnellement, après vérification qu'aucune salle concernée n'était active. Les packs épinglés n'ont pas été réécrits. Les migrations distantes sont enregistrées dans Supabase ; les deux scripts sans texte de scénario sont archivés dans `sql/applied/`. Ils dépendent d'un état préexistant précis (dont les propositions privées de 009) et ne doivent pas être rejoués automatiquement sur une base vide ou déjà activée. Le script de 007 contient les textes privés et demeure dans l'historique privé Supabase, pas dans le dépôt public.

## Vérification read-only : 60 variantes, 186 fiches de suspects

Les builders interrogés sont ceux listés dans `sql/qa/audit-runtime-cards-001-020-20261228.sql`. Le contrôle compte les mots sur présentation, connaissances, secret, chronologie et objectif ; seuil éditorial de 160 mots, sauf 005/006 à 220. Il ne constitue pas une validation humaine des faits, indices ou traductions.

| Scénario | Variantes | Fiches | Maximum | Seuil | Hors seuil |
| --- | ---: | ---: | ---: | ---: | ---: |
| 001 | 3 | 9 | 139 | 160 | 0 |
| 002 | 3 | 12 | 144 | 160 | 0 |
| 003 | 3 | 9 | 138 | 160 | 0 |
| 004 | 3 | 9 | 159 | 160 | 0 |
| 005 | 3 | 9 | 170 | 220 | 0 |
| 006 | 3 | 9 | 153 | 220 | 0 |
| 007 | 3 | 9 | 160 | 160 | 0 |
| 008 | 3 | 9 | 157 | 160 | 0 |
| 009 | 3 | 9 | 151 | 160 | 0 |
| 010 | 3 | 9 | 189 | 160 | 6 |
| 011 | 3 | 9 | 177 | 160 | 5 |
| 012 | 3 | 9 | 176 | 160 | 6 |
| 013 | 3 | 9 | 189 | 160 | 4 |
| 014 | 3 | 9 | 170 | 160 | 3 |
| 015 | 3 | 9 | 184 | 160 | 5 |
| 016 | 3 | 9 | 193 | 160 | 8 |
| 017 | 3 | 9 | 183 | 160 | 6 |
| 018 | 3 | 9 | 159 | 160 | 0 |
| 019 | 3 | 9 | 186 | 160 | 9 |
| 020 | 3 | 12 | 195 | 160 | 10 |

**Contrôle complémentaire des 60 packs :** aucun contexte, résumé de vérité, ensemble de trames, distribution de rôles ni ensemble de relations manquant. Ce sont des contrôles de présence, pas de cohérence sémantique.

**Résultat :** aucune fiche incomplète, aucun objectif manquant, aucune égalité exacte entre connaissances et secrets. 124/186 respectent les seuils, 62 restent à revoir.

**Sélection quatre joueurs** (001, 003, 004, 005, 006, 009) : 18 variantes, 54 fiches de suspects ; 54/54 respectent ces critères. Ce résultat ne prouve pas un parcours complet à quatre appareils ni la qualité littéraire de chaque ligne.

## File de relecture restante (ordre déterministe)

1. 020 : 10 fiches, maximum 195 mots.
2. 019 : 9 fiches, maximum 186 mots.
3. 016 : 8 fiches, maximum 193 mots.
4. 010 : 6 fiches, maximum 189 mots.
5. 017 : 6 fiches, maximum 183 mots.
6. 012 : 6 fiches, maximum 176 mots.
7. 015 : 5 fiches, maximum 184 mots.
8. 011 : 5 fiches, maximum 177 mots.
9. 013 : 4 fiches, maximum 189 mots.
10. 014 : 3 fiches, maximum 170 mots.

Pour chaque fiche, comparer les données d'origine, les indices, la vérité, les réactions et la chronologie ; proposer des formulations plus brèves sans supprimer de faits distinctifs. Tester le pack exact avant/après (aucune différence non autorisée), verrouiller l'activation si une salle est active, vérifier les résultats réels après activation. Ne pas convertir les variantes encore en revue en variantes approuvées automatiquement.

## Autres limites de l'audit

- 105 fiches sources Omertà prêtes : aucune longueur excessive selon les cinq champs mesurés, aucun objectif/champ essentiel manquant ni doublon exact connaissances/secret. Ce n'est pas une preuve complète du rendu client.
- 69 variantes V99 encore en statut review (351 fiches) ne sont pas validées. Les scénarios 030/032–034 ne sont pas couverts par le test des builders 001–020 ; leur chaîne réelle doit être identifiée séparément.
- Cartel 029 : revue humaine indépendante non réalisée.
- Héritage : projection serveur testée en préversion ; le dépôt public et les actifs hors-ligne demeurent une voie de divulgation des secrets. Ne pas présenter la confidentialité comme intégrale.
- Vidéo : configuration TURN de production déjà présente sous forme de secrets chiffrés ; la préversion n'a pas ses propres secrets, et des tests multi-appareils sont encore requis.
- Commerce : les achats natifs ne sont pas activés. Pas de changement de facturation ni d'abonnement externe.
- Le code de production principal n'est pas fusionné ici. Seuls les correctifs éditoriaux de base explicités ci-dessus sont déjà activés pour les nouvelles parties.
