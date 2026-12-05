# Roadmap

## Sécurité — alertes sélectionnées du 2 décembre
- [x] Protéger les courriels de modération et leurs mises à jour.
- [x] Protéger les appels payants de matchs et les quantités de paiement ; préserver la tâche planifiée et les statistiques publiques locales.
- [x] Restreindre les fonctions sensibles et l’historique de connexion ; préserver les réactions publiques sans exposer celles d’un visiteur.
- [ ] Réinitialisation de saison et restrictions uploads : attente de confirmation des changements d’usage.
- [x] Vérifier les protections publiques, la connexion invalide dans le navigateur et les tests ciblés ; actualiser uniquement les alertes sélectionnées.
- [ ] Vérifier paiement, notifications et historique après connexion admin : session de test indisponible sur Supabase externe.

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

## Présentation des matchs — références FotMob
- [x] Appliquer les quatre icônes fournies, les badges autour des portraits, les notes et le capitaine ; vérifier téléphone et ordinateur (Alavés réel et cas visuels contrôlés ; capitaine affiché seulement si renseigné dans le match).
- [x] Compacter résumé, compositions, événements et classements sur mobile et ordinateur.
- [x] Utiliser des icônes Flaticon cohérentes, avec attribution, et les portraits dans les événements.
- [x] Afficher les statistiques blanc Real Madrid / couleur adverse, à domicile comme à l'extérieur.
- [x] Vérifier les écrans publics sur téléphone et ordinateur : match Alavés, portrait Bellingham, couleurs et navigation ; 2 tests réussis. Classement LaLiga non vérifiable en données réelles : source actuellement indisponible.

## Corrections matchs et analytique — 4 décembre
- [ ] Réparer les icônes fournies sur les compositions, événements et live blogs.
- [ ] Compacter les cartes de matchs ; séparer les buteurs domicile/extérieur.
- [ ] Retirer les numéros de maillot des live blogs.
- [ ] Corriger le plafond de lecture à 1 000 et les calculs audience/engagement/contenu.
- [ ] Ajouter une vraie carte et le détail de chaque article (vues, visiteurs, clics).
- [ ] Tester les règles de calcul et les écrans téléphone/ordinateur.
