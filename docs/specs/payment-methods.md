# Specs - Choix du mode de paiement et Apple Pay

> Basé sur le template « Specs template » (Google Docs). Les titres du template sont conservés.
> Les points marqués **[À valider]** sont des hypothèses : il n'y avait pas de Product Doc à résumer.

## Context & User Persona

### Le problème

Aujourd'hui, roofood n'accepte qu'un seul moyen de paiement : la carte bancaire, à saisir à la main (nom, 16 chiffres, date, CVV). Cela pose trois problèmes :

1. **C'est long**, surtout sur mobile.
2. **La carte Ticket Resto est refusée**, alors que beaucoup de salariés l'utilisent pour payer leur déjeuner.
3. **Après le paiement, il ne se passe rien.** Le client voit un reçu, puis un bouton « Start New Order ». Il ne sait pas où en est sa commande.

### Le persona **[À valider]**

**Léa, 29 ans, salariée.** Elle commande son déjeuner depuis son iPhone, 2 ou 3 fois par semaine. Elle a une carte Ticket Resto et utilise Apple Pay tous les jours. Elle veut payer en quelques secondes, puis savoir quand son repas arrive.

### L'objectif

Laisser le client payer comme il veut (Apple Pay, carte bancaire, carte Ticket Resto, ou Ticket Resto + un complément), puis l'emmener directement au suivi de sa commande.

### Les KPI **[À valider]**

| KPI | Définition | Sens visé |
| --- | --- | --- |
| **Conversion du paiement** (KPI principal) | Commandes payées ÷ ouvertures de la fenêtre de paiement | Hausse |
| Temps de paiement | Durée médiane entre « Proceed to Payment » et le paiement réussi | Baisse |
| Part des modes de paiement | Répartition des commandes payées par mode | À suivre |
| Ouverture du suivi | Commandes suivies ÷ commandes payées | À suivre |

Il n'y a pas encore de mesure de départ, donc pas d'objectif chiffré.

## Global Workflow: Releases & User Stories

### Release 1 : choisir son mode de paiement

- **US1.** En tant que client, au moment de payer, je vois les modes de paiement disponibles, afin de choisir celui qui me convient.
- **US2.** En tant que client, je peux payer avec ma carte bancaire, comme avant.
- **US3.** En tant que salarié, je peux payer avec ma carte Ticket Resto, afin d'utiliser mon avantage repas.
- **US4.** En tant que salarié, si ma commande dépasse le plafond Ticket Resto, je peux payer le reste avec un autre mode, afin de ne pas être bloqué.

### Release 2 : Apple Pay et Face ID (simulés)

- **US5.** En tant qu'utilisateur Apple, je peux choisir Apple Pay, afin de ne pas saisir ma carte.
- **US6.** En tant qu'utilisateur Apple, je valide le paiement avec Face ID et je vois une animation, afin de savoir que mon paiement est passé.
- **US7.** En tant qu'utilisateur Apple, si Face ID échoue, je peux réessayer ou changer de mode de paiement.

### Release 3 : suivre sa commande

- **US8.** En tant que client, une fois mon paiement réussi, j'ouvre le suivi de ma commande, afin de savoir où elle en est.
- **US9.** En tant que client, je peux retourner au menu puis revenir au suivi, sans perdre ma commande.

### Release 4 : choisir sa carte dans le Wallet (simulé)

- **US10.** En tant qu'utilisateur Apple, je vois les cartes bancaires de mon Wallet et j'en choisis une, afin de payer avec la carte la plus adaptée.
- **US11.** En tant qu'utilisateur Apple, si ma carte est refusée, je peux en choisir une autre, afin de ne pas perdre ma commande.
- **US12.** En tant qu'utilisateur Apple, je vois sur mon reçu la carte utilisée.

### Release 5 : valider son visage avec la caméra

- **US13.** En tant qu'utilisateur Apple, je montre mon visage à la caméra, afin d'approuver mon paiement.
- **US14.** En tant qu'utilisateur Apple, je sais pourquoi la caméra s'ouvre et ce qu'elle fait de mon image, afin de l'autoriser en confiance.
- **US15.** En tant qu'utilisateur sans caméra, je comprends pourquoi Face ID échoue et je peux payer autrement.

Les releases 1 à 3 sont livrées ensemble. Les releases 4 et 5 sont livrées juste après, chacune dans sa propre PR.

### Hors périmètre

- Tout vrai paiement : pas de prestataire de paiement, pas de vrai Apple Pay, aucun débit.
- La lecture du vrai Wallet. Un site web n'y a pas accès : avec le vrai Apple Pay, c'est Apple qui affiche les cartes.
- La reconnaissance de la personne. **L'application voit s'il y a un visage, mais ne sait pas à qui il est.** Une photo peut suffire à la tromper. C'est une démo, pas une sécurité.
- La carte Ticket Resto dans le Wallet. Elle reste une case à part.
- Le partage d'un paiement Apple Pay entre deux cartes du Wallet.
- Une carte conseillée par l'application.
- Le solde de la carte Ticket Resto.
- Les jours où le Ticket Resto n'est pas accepté (dimanche, jours fériés).
- Garder la commande après un rechargement de la page (le panier ne le fait pas non plus).

## Workflow Diagram & Designs

### Parcours

```mermaid
flowchart TD
    A[Panier] --> B[Récapitulatif]
    B --> C{Choix du mode de paiement}
    C -->|Carte bancaire| D[Formulaire carte]
    C -->|Apple Pay| E[Feuille Apple Pay]
    C -->|Ticket Resto| F[Formulaire Ticket Resto]
    F --> G{Reste à payer ?}
    G -->|Non| H[Traitement]
    G -->|Oui, par carte| D
    G -->|Oui, par Apple Pay| E
    D --> H
    E -->|Toucher la carte| M[Liste des cartes du Wallet]
    M -->|Carte choisie, ou retour| E
    E -->|Valider| I[Caméra : recherche d'un visage]
    I -->|Visage trouvé| N{Réponse de la banque}
    N -->|Acceptée| J[Paiement réussi]
    N -->|Refusée| O[Carte refusée]
    O -->|Autre carte| M
    O -->|Autre mode| C
    I -->|Pas de visage, ou pas de caméra| K[Réessayer ou changer de mode]
    K -->|Réessayer| I
    K -->|Changer| C
    H --> J
    J --> L[Suivi de commande]
```

### Écrans

L'interface reste en anglais, comme le reste de l'application.

| Écran | Contenu | Action principale |
| --- | --- | --- |
| Order Summary (existant) | Articles et total | Proceed to Payment |
| **Payment Method** (nouveau) | Case « Ticket Resto card », puis choix entre Apple Pay et Bank card. Le montant pris en charge par chaque mode est affiché. | Continue, ou Pay with Apple Pay |
| **Ticket Resto Card** (nouveau) | Formulaire carte, montant payé par Ticket Resto | Continue, ou Pay |
| Payment Details (existant) | Formulaire carte bancaire, montant à payer | Pay |
| **Feuille Apple Pay** (nouveau) | Carte choisie, montant, bouton Face ID, image de la caméra, animation | Confirm with Face ID |
| **Wallet** (nouveau) | Liste des cartes : nom et quatre derniers chiffres. Les cartes inutilisables sont grisées. | Toucher une carte |
| Payment Successful (modifié) | Reçu, avec le montant payé par chaque mode et la carte du Wallet utilisée | **Track My Order** (remplace « Start New Order ») |
| **Order tracking** (nouveau) | Quatre étapes : Order confirmed, Preparing your food, On its way, Delivered | Back to Menu |

### Animation Face ID

1. **Attente** : bouton « Confirm with Face ID ».
2. **Scan** (1 s avec un visage visible, 10 s au maximum) : l'image de la caméra s'affiche dans un rond.
3. **Traitement** (environ 1,2 s) : un cercle tourne.
4. **Validation** (environ 1,1 s) : une coche se dessine, avec « Done ». Le reçu s'affiche ensuite tout seul.

### Règles de gestion

- **R1.** Apple Pay est présélectionné.
- **R2.** Le Ticket Resto paie au maximum **25,00 € par commande** **[À valider]** : c'est le plafond par jour en France. Il est réglable à un seul endroit, dans `src/utils/payment.js`.
- **R3.** Si le Ticket Resto couvre tout, aucun autre mode n'est demandé.
- **R4.** Les montants sont calculés en centimes. La somme des deux paiements est toujours égale au total.
- **R5.** Le panier se vide dès que le paiement est réussi.
- **R6.** Aucun numéro de carte n'est enregistré.
- **R7.** Un paiement Apple Pay utilise une seule carte du Wallet.
- **R8.** La première carte utilisable est choisie par défaut.
- **R9.** On ne peut pas changer de carte pendant le scan, le traitement et la validation.
- **R10.** Une carte refusée reste grisée jusqu'à la fermeture de la fenêtre de paiement.
- **R11.** Le paiement part tout seul quand un visage reste visible pendant 1 seconde.
- **R12.** La caméra s'ouvre seulement après le clic sur « Confirm with Face ID ». Elle se coupe dès la fin du scan, l'annulation ou la fermeture.
- **R13.** L'image reste dans le navigateur. Rien n'est enregistré, ni envoyé. L'outil de détection est servi par notre site.
- **R14.** L'outil de détection (environ 3,5 Mo) se charge au premier scan seulement.

### Wallet de démo

| Carte | État |
| --- | --- |
| Visa •••• 4242 | Valide, choisie par défaut |
| Mastercard •••• 4444 | Valide |
| Visa •••• 1881 | Expirée |

## Edge Cases

| Cas | Comportement attendu |
| --- | --- |
| Commande égale ou inférieure au plafond, Ticket Resto coché | Le Ticket Resto paie tout. Les autres modes sont masqués. |
| Commande au-dessus du plafond, Ticket Resto coché | 25,00 € en Ticket Resto. Le reste avec le mode choisi. |
| Le client décoche Ticket Resto | Le total entier repasse sur l'autre mode. |
| Le client revient en arrière | Son choix et sa saisie sont conservés. |
| Carte expirée, ou mois invalide (ex. 13/30) | Message d'erreur, et bouton de paiement désactivé. |
| Numéro de carte incomplet | Bouton de paiement désactivé. |
| Aucun visage après 10 secondes | « Face Not Recognized », avec Try Again et Use another method. Aucun débit. |
| Visage perdu pendant le scan | Le compteur de 1 seconde repart de zéro. |
| Caméra refusée | « Camera access is blocked. Allow it in your browser settings. » Mêmes boutons. Aucun débit. |
| Pas de caméra, ou caméra débranchée | « No camera found. » Mêmes boutons. Aucun débit. |
| Caméra utilisée par une autre application | « Your camera is being used by another app. » Mêmes boutons. Aucun débit. |
| Outil de détection non chargé après 30 secondes, ou page sans `https` | « Face ID is not available right now. » Mêmes boutons. Aucun débit. |
| Annulation pendant la demande d'autorisation | La caméra est coupée, même si le client l'autorise ensuite. |
| Annulation de la feuille Apple Pay (Cancel ou touche Échap) | Retour au choix du mode. Aucun débit. Le panier est conservé. |
| Carte du Wallet expirée | Grisée, avec « Expired ». Impossible à choisir. |
| Carte du Wallet refusée par la banque | « Card Declined », avec Choose another card et Use another method. Rien n'est débité, même avec un Ticket Resto. |
| Apple Pay annulé puis rouvert | La carte choisie et les cartes refusées sont conservées. |
| Aucune carte utilisable dans le Wallet | « No card available », bouton Face ID désactivé, et Use another method. |
| Touche Échap dans la liste des cartes | Retour à la feuille Apple Pay, sans changer de carte. |
| Ticket Resto validé, puis Apple Pay annulé | Rien n'est débité : les deux paiements partent ensemble, à la fin. |
| Fermeture pendant le traitement | Impossible, pour éviter un double paiement. |
| Fermeture après le paiement | La commande est gardée, le panier est vide. Le suivi reste accessible depuis l'en-tête. |
| Double clic sur le bouton Face ID | Un seul paiement : le bouton disparaît dès le premier clic. |
| Nouvelle commande pendant une livraison | Le suivi affiche la dernière commande. |
| Appareil sans Apple Pay | Dans la démo, Apple Pay est toujours affiché. Dans une vraie version, il faudrait le masquer. |
| Animations réduites (réglage système) | Les animations sont arrêtées. Le texte indique toujours l'étape en cours. |
| Rechargement de la page | Limite connue : la commande suivie est perdue. |

**Pour tester l'échec Face ID**, ajouter `?faceid=fail` à l'adresse de la page : le premier scan échoue même avec un visage, le suivant est normal.

**Pour tester le refus de la carte**, ajouter `?card=declined` : le premier paiement est refusé, le suivant est accepté. Pour tester les deux : `?faceid=fail&card=declined`.

## Tracking Plan

L'application n'a pas encore d'outil de mesure : ces événements sont définis mais **pas encore codés**.

| Événement | Déclencheur | Propriétés | Ce qu'on apprend |
| --- | --- | --- | --- |
| `payment_started` | Clic sur « Proceed to Payment » | `total`, `item_count` | Départ de la conversion |
| `payment_method_confirmed` | Validation du choix du mode | `methods`, `meal_card_amount`, `rest_amount` | Modes préférés |
| `face_id_result` | Fin du scan | `result` (success, noFace, blocked, noCamera, busy ou unavailable), `attempt` | Fiabilité d'Apple Pay |
| `wallet_card_changed` | Choix d'une autre carte dans le Wallet | `card_position`, `reason` (choice ou declined) | Usage du choix de carte |
| `wallet_card_declined` | Carte refusée par la banque | `attempt` | Part des paiements refusés |
| `payment_cancelled` | Fermeture avant paiement | `step`, `methods` | Où les clients abandonnent |
| `payment_succeeded` | Affichage du reçu | `methods`, `total`, `duration_s` | Conversion et temps de paiement |
| `order_tracking_opened` | Ouverture du suivi | `source` (receipt ou header) | Usage du suivi |

Aucune donnée de carte, ni aucune image, ne doit être envoyée dans ces événements.

## Test Plan & Rollout

*À remplir plus tard, comme demandé par le template.*
