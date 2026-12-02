# Roadmap

## Relais des articles vers le compte principal
- [x] Ajouter et tester le relais automatique, compte articles en priorité, compte principal en secours (15 tests réussis).
- [x] Livrer la fonction pour déploiement automatique, sans modifier les comptes ni les réglages de publication.
- [ ] Vérifier la collecte réelle en administration : session connectée indisponible sur Supabase externe ; relais validé par simulation des réponses Apify.

## Terminé
- [x] Bouton admin pour arrêter/reprendre la synchro Flashscore (interrupteur dans le panneau Import, testé : zéro appel Apify quand arrêté)
- [x] Bascule automatique entre deux comptes Apify (code en place : compte principal puis compte de secours en cas de crédits épuisés)
- [x] FotMob : import des effectifs des équipes ADVERSes (jamais le Real Madrid) + classement LaLiga depuis le panneau admin
- [x] Page Stats : priorité aux données locales pour classement et matchs ; API-Football reste un recours pour les données absentes.
- [x] Réutiliser le compte Apify des articles comme secours des matchs, sans nouvelle connexion ni nouvelle clé (demande du 1 décembre).
- [x] Arrêter Flashscore dans les réglages du site à la demande de l'utilisateur.
- [x] Tester les règles de sélection du compte, d'arrêt et de protection de l'effectif Real Madrid : 4 tests réussis.

## En attente
- [ ] L'admin doit cliquer une fois « Mettre à jour le classement » (onglet Classement) pour remplir le classement LaLiga
- [ ] Vérification du parcours admin connecté : session de test indisponible sur Supabase externe.
- [ ] Notes joueurs / Shotmap : extension du chantier FotMob non livrée à cette étape, à reprendre après validation de l'import en administration.

## Contraintes validées par l'utilisateur
- Effectif Real Madrid : gestion manuelle uniquement, ne jamais importer/écraser via FotMob
- Flashscore : pouvoir l'arrêter depuis l'admin (consomme trop de crédits)
- Deux comptes Apify : bascule automatique possible
