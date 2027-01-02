# Token Year · Votre année 2026 avec l’IA

<details>
<summary>🌐 Langues (39)</summary>

[简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md) · [English](README.en.md) · [Español](README.es.md) · [हिन्दी](README.hi.md) · [العربية](README.ar.md) · **Français** · [বাংলা](README.bn.md) · [Português](README.pt.md) · [Русский](README.ru.md) · [Bahasa Indonesia](README.id.md) · [اردو](README.ur.md) · [Deutsch](README.de.md) · [日本語](README.ja.md) · [ਪੰਜਾਬੀ](README.pa.md) · [मराठी](README.mr.md) · [తెలుగు](README.te.md) · [Türkçe](README.tr.md) · [தமிழ்](README.ta.md) · [Tiếng Việt](README.vi.md) · [한국어](README.ko.md) · [Italiano](README.it.md) · [فارسی](README.fa.md) · [Kiswahili](README.sw.md) · [ગુજરાતી](README.gu.md) · [ไทย](README.th.md) · [Polski](README.pl.md) · [Українська](README.uk.md) · [Bahasa Melayu](README.ms.md) · [Filipino](README.fil.md) · [Nederlands](README.nl.md) · [עברית](README.he.md) · [Hausa](README.ha.md) · [ಕನ್ನಡ](README.kn.md) · [മലയാളം](README.ml.md) · [አማርኛ](README.am.md) · [Română](README.ro.md) · [မြန်မာ](README.my.md) · [नेपाली](README.ne.md)

</details>

[Ouvrir Token Year](https://year.modelcost-ai.com/?lang=fr) · [ModelCost](https://modelcost-ai.com/?lang=fr) · [ModelCost sur GitHub](https://github.com/Han-1413141/ModelCost/blob/main/docs/i18n/README.fr.md)

Jusqu’à quelle heure avez-vous veillé pour discuter avec l’IA ? Quel jour avez-vous consommé le plus de tokens ? Vers quel modèle êtes-vous revenu le plus souvent ? Token Year transforme l’historique des sessions de votre ordinateur en un bilan 2026 à consulter hors ligne.

![Un train au clair de lune](../../public/art/cover.webp)

Le site et le bilan hors ligne choisissent une langue selon les préférences de votre navigateur. Choisissez parmi 39 langues et variantes régionales en haut à droite ou ajoutez `?lang=en`, `?lang=zh` ou `?lang=ja` à l’URL. Vous pouvez changer de langue sans relancer l’analyse. Vos notes restent dans leur langue d’origine.

<details>
<summary>Démarrage rapide</summary>

Utilisez l’ordinateur qui héberge vos sessions. Installez Git, Node.js 24 et npm. L’analyse facultative des premières demandes nécessite Python 3.11 ou une version ultérieure.

L’installation des dépendances requiert un accès à Internet. Vous pourrez ensuite générer le bilan hors ligne sans vous identifier.

```sh
git clone https://github.com/Han-1413141/token-year.git
cd token-year
npm ci
npm start
```

Ouvrez `my-year/token-year-2026.html` dans Chrome ou Edge. Sélectionnez un jour sur la carte thermique pour explorer le détail des heures.

La même analyse crée aussi un rapport de coûts distinct dans `my-year/cost-year-2026.html`.

Pour une deuxième exécution, choisissez un nouveau dossier de sortie. Cet exemple ignore l’analyse des messages, mais lit les événements de session pour compter les tokens.

```sh
node cli.mjs --out ./my-year/second --no-text
```

### Ce qui est comptabilisé

Les totaux incluent les tokens enregistrés en entrée, en sortie et dans le cache, y compris pour les tâches en arrière-plan. Des fichiers supprimés ou des sessions stockées uniquement dans le cloud peuvent laisser des lacunes.

Le coût estimé de l’API peut différer du montant facturé.

### Classement

`my-year/token-year-2026.entry.json` · Uniquement les totaux annuels, par modèle et d’activité admissibles au classement facultatif

### Consigne pour un assistant IA

```text
Suis le guide disponible à l’adresse https://github.com/Han-1413141/token-year pour générer mon bilan Token Year 2026 en local.
Vérifie les dépendances, analyse hors ligne les sessions locales prises en charge et ouvre le fichier token-year-2026.html.
Résume le nombre total de tokens, ma journée la plus active, le modèle le plus utilisé et les éventuelles lacunes du bilan.
Génère token-year-2026.html et cost-year-2026.html en une seule analyse. Donne-moi des liens locaux cliquables vers les deux rapports.
Je déciderai moi-même si je participe au classement.
```

</details>

## Générer votre bilan

**Copier l’invitation** · [Ouvrir sur ordinateur](https://year.modelcost-ai.com/?lang=fr#generate)

Vous pouvez d’abord consulter un exemple. Envoyez-vous ce lien, puis ouvrez-le sur l’ordinateur où votre historique est enregistré.

Sur l’ordinateur qui contient votre historique de sessions, téléchargez ou clonez [Token Year](https://github.com/Han-1413141/token-year). Ouvrez le répertoire du projet dans un terminal. Utilisez Node.js 24 et npm. L’analyse facultative des premières demandes utilise Python 3.11+ et sa bibliothèque standard. L’installation des dépendances nécessite une connexion Internet. La génération du bilan lit les journaux locaux sur place, fonctionne hors ligne et ne nécessite aucune authentification.

```sh
npm ci
npm start
```

Ouvrez `my-year/token-year-2026.html` dans Chrome ou Edge. Passez d’un chapitre à l’autre avec les touches fléchées ou les arrêts en bas de page. Cliquez sur un nombre de tokens pour voir sa valeur exacte. Placez le focus sur la carte thermique et parcourez les dates avec les touches fléchées. Cliquez sur un jour d’activité ou appuyez sur Entrée pour voir le détail, puis survolez le graphique ou utilisez les flèches gauche et droite pour parcourir les heures.

| Fichier dans `my-year/` | Contenu |
| --- | --- |
| `token-year-2026.html` | Rapport d’utilisation · Bilan interactif autonome · Facultatif (`--outcomes`) · Dépenses totales · Coût par tâche validée |
| `cost-year-2026.html` | Estimation des coûts annuels · AgentRates · Facultatif (`--outcomes`) · Dépenses totales · Coût par tâche validée |
| `token-year-2026.json` | Statistiques complètes et notes privées |
| `token-year-2026.entry.json` | Uniquement les totaux annuels, par modèle et d’activité admissibles au classement facultatif |
| `modelcost-summary.json` | 789 champs répartis en 31 rubriques · Résumés de tâches sans données identifiantes · Python 3.11+ |
| `modelcost-summary.local.jsonl` | Tous les résumés et leurs sous-tâches · Usage local uniquement, ne pas envoyer |

**Historique d’utilisation des modèles** · Bilan annuel des Tokens + Rapport annuel des coûts

Modèles　/　Première utilisation　/　Dernière utilisation　/　Jours avec des données　/　Tokens utilisés　/　Coût estimé

Les jours où le modèle a été utilisé sont surlignés. Les heures sont indiquées dans le fuseau horaire local en vigueur lors de la création du rapport.

Choisissez un nouveau répertoire de sortie à chaque exécution. L’interface en ligne de commande empêche l’écrasement des bilans existants.

```sh
node cli.mjs --out ./my-year/second --no-text
node cli.mjs --home /path/to/profile --out ./my-year/another
```

Par défaut, l’analyseur utilise votre répertoire personnel et tient compte de `CODEX_HOME` pour Codex. Choisissez un profil existant avec `--home`. Utilisez `--no-text` pour ignorer l’analyse des messages, y compris le décompte des caractères, les expressions, les catégories de premières demandes et les indicateurs associés du journal. Le décompte des tokens nécessite toujours la lecture des événements de session.

### Partagez vos statistiques sur les tâches d’IA

[600 champs de base + 189 champs supplémentaires.](../../docs/research-fields.csv)

Par défaut, le bilan annuel prépare un récapitulatif de 789 champs sur votre appareil. Aucune commande supplémentaire n’est nécessaire. Chaque session principale admissible dans les journaux locaux de Codex et de Claude Code compte une seule fois. La création de `modelcost-summary.json` nécessite Python 3.11 ou une version ultérieure et au moins 10 sessions admissibles. Les options `--no-text` et `--extra-only` désactivent chacune sa création.

Dans l’un ou l’autre des rapports, cliquez sur « [Aperçu des 789 champs](https://year.modelcost-ai.com/research/?lang=fr) ». Si l’aperçu est vide, sélectionnez `modelcost-summary.json` dans le dossier du rapport. Dépliez « Demander à un agent d’auditer l’envoi » pour copier les consignes d’audit. Vérifiez le JSON.

- **Données transmises** · Type d’entrée, catégorie de tâche, complexité estimée au départ et famille de modèles, ainsi que les décomptes par tranche pour les appels d’outils, les nouvelles tentatives, la consommation, le coût, l’acceptation et d’autres mesures. Les statistiques incluent aussi les décomptes par tranche pour les identifiants publics de version des modèles qui ont pu être reconnus. Les statistiques comprennent les décomptes par tranche pour les sous-types de tâches, les structures du code et les noms d’API publiques reconnus. Les noms des fonctions et des variables définies dans le projet ne sont pas envoyés. **Les résumés de tâches sans données identifiantes que vous conservez dans l’aperçu seront également envoyés.**
- **Données conservées sur votre appareil** · Conversations, code, chemins de fichiers, clés d’API, comptes, identifiants de session, horodatages précis, factures détaillées, enregistrements de chaque tâche et bilan annuel complet. Ne collez ni conversations, ni code, ni clés secrètes, ni chemins, ni liens, ni données de compte. La vérification automatique peut laisser passer des informations sensibles.

Chaque groupe contient au moins 10 enregistrements. Les valeurs sont réparties par tranches. Les effectifs par groupe et par tranche sont arrondis au multiple de 5 inférieur. Les effectifs inférieurs à 5 sont masqués. `[]` indique des données manquantes ou un seuil non atteint.

En v2, le champ facultatif `group.links` ajoute aux 789 colonnes inchangées des décomptes pour 16 paires prédéfinies d’indicateurs de coût, de déroulement et de résultat. Votre appareil ne compte une combinaison que si les deux valeurs sont renseignées pour la même tâche. Dans chaque groupe, seules celles qui atteignent 5 cas sont retenues, avec un effectif arrondi au multiple de 5 inférieur. Ces chiffres ne contiennent ni détail de facturation ni identifiant de tâche et ne renvoient à aucun résumé précis. Les anciens fichiers restent lisibles.

**Résumés de tâches sans données identifiantes** · token-year prépare les brouillons sur votre appareil à partir de formulations prédéfinies en chinois, sans reprendre d’extraits du texte original. Chaque tâche ou session principale retenue a son propre résumé, même si deux textes sont identiques. Les résumés sont uniquement rattachés aux groupes statistiques, sans lien avec les comptes des utilisateurs, les identifiants des tâches ou les données individuelles de chaque tâche. Vous pouvez reformuler les résumés dans votre langue.

Les brouillons décrivent l’objectif précis, les demandes ultérieures et les étapes décisives. Ils distinguent le résultat de la dernière opération, la livraison et la validation indépendante. Ils ne reprennent ni commandes, ni chemins, ni identifiants, ni extraits de rapports ou de journaux.

Les travaux distincts repérables dans les données sont résumés séparément et peuvent être retirés (`units`, de 1 à 64 entrées de 4 à 300 caractères). Les appels d’outils ne créent pas de tâches. Le coût et la validation globale ne comptent qu’une fois pour la tâche principale.

Décrivez l’objectif, les contraintes, les étapes et les résultats des vérifications. Précisez dans quel ordre les outils ont été utilisés, ce qui a échoué, les corrections apportées, l’acceptation du résultat et les retours ultérieurs. Relisez chaque résumé et supprimez les noms des personnes, des clients et des projets internes, ainsi que tout détail permettant de les identifier.

**Ajouter un résultat** · Contrôle de conformité / Utilisation du résultat · Vos choix sont ajoutés en chinois à ce résumé comme déclaration personnelle. Ils ne modifient ni les statistiques de coûts ni les vérifications indépendantes de conformité.

Chaque résumé doit tenir sur une seule ligne de texte brut de 12 à 900 caractères. Le nombre de résumés conservés est visible. Il peut dépasser de 4 le nombre arrondi de tâches par groupe. Les statistiques groupées sont limitées à 256 KiB. Le serveur vérifie chaque nouvel envoi, puis le compresse avec gzip avant de l’enregistrer. [v2 `briefs` · JSON (UTF-8) ≤ 8 MiB](../research.md#data-sources-and-limits)

`modelcost-summary.local.jsonl` conserve tous les résumés sur votre appareil. Ne transmettez pas ce fichier. En dessous de 10 enregistrements, aucun envoi n’est préparé. Au-delà de 8 MiB, seules les statistiques sont incluses.

Vous pouvez modifier, supprimer ou ajouter des résumés dans l’aperçu. Après les avoir relus un par un, confirmez en une seule fois l’envoi des statistiques groupées et des textes conservés à ModelCost pour des travaux de recherche non publics.

☐ J’ai relu tous les résumés à envoyer et je confirme qu’ils ne contiennent aucune information sensible. → **Confirmer et envoyer**

**Retirer tous les résumés** · Vous pouvez aussi envoyer uniquement les statistiques regroupées. Si vous retirez tous les résumés, aucun texte ne sera envoyé.

La participation est volontaire et vos données restent confidentielles. Votre classement annuel ne change pas. Ce navigateur conserve sur cet appareil l’empreinte du JSON envoyé et une clé aléatoire. Une nouvelle tentative avec le même contenu réutilise cette clé. Conservez les données du site dans ce navigateur pour consulter le reçu de votre dernier envoi confirmé.

### Copiez cette consigne dans un assistant IA

> Confidentialité avant tout : crée les rapports en local. Tu peux télécharger le code public et ses dépendances. Vérifie d’abord ce que le programme envoie. Ne transmets pas les conversations, journaux, clés, données d’usage, coûts ou rapports et ne les colle pas dans le chat. Ignore les envois facultatifs et continue en local. Si l’envoi est obligatoire ou son contenu incertain, n’exécute pas cette étape et dis-moi pourquoi. Si des données sont déjà parties, arrête-toi immédiatement et indique seulement leur nature et les destinations connues.
>
> Utilise https://github.com/Han-1413141/token-year pour générer mes bilans annuels de consommation de tokens et de dépenses pour 2026. Suis le README pour configurer Node.js 24 et, en option, Python 3.11+. Exécute node cli.mjs, rassemble les sessions et les archives de tous les outils d’IA disponibles et supprime les doublons. Enregistre les deux bilans au format HTML, les statistiques au format JSON et le fichier token-year-2026.entry.json. Résume ma consommation totale, l’évolution de mon utilisation des modèles et les forfaits qui figurent dans les données. Indique les tâches et le modèle le plus utilisé lors de ma journée la plus chargée, ainsi que le pic d’activité d’hier. Retrouve la date et l’heure du message que j’ai envoyé moi-même le plus tard dans la journée et dis-moi sur quoi je travaillais à ce moment-là. Présente à part les passages de relais entre assistants et les tâches planifiées. À partir du contexte, ajoute de courtes notes sur les tâches avec --memories dans un nouveau dossier. Analyse aussi mes expressions fréquentes, la façon dont je formule mes premières questions, l’intensité du raisonnement et mon profil VBTI. Estime les coûts en yuans chinois à partir des tarifs publics d’AgentRates. Ouvre les deux bilans et donne-moi les liens locaux vers token-year-2026.html et cost-year-2026.html. Je déciderai moi-même si je souhaite figurer au classement.

## Ce que l’analyseur peut détecter

[Tokscale](https://github.com/junhoyeo/tokscale) 4.30.0 fonctionne hors ligne avec des clients tels que Claude Code, OpenCode, DeepSeek Harness, Cursor, Gemini CLI, Copilot, Antigravity, Qwen, Kimi, Trae et WorkBuddy. Pour chaque jour, les agrégats quotidiens et horaires sont comparés et comptés une seule fois. Le canal Synthetic est déduit des données d’autres clients et n’ajoute aucun total distinct. Codex et SClaw disposent chacun d’un analyseur local dédié.

- Pour Codex, l’analyseur parcourt `sessions`, `archived_sessions`, les archives compressées et les répertoires de dates migrés. Il privilégie les enregistrements de réponses, élimine les doublons par identifiant de réponse et ignore les anciens instantanés des conversations contenant ces enregistrements. Pour les sessions uniquement disponibles dans l’ancien format, il utilise `token_count`. La coexistence de formats, les identifiants manquants ou les journaux endommagés peuvent entraîner des omissions ou des doublons.
- Les totaux couvrent les entrées, les sorties et les opérations de cache enregistrées, y compris le travail en arrière-plan et celui des sous-agents. Les tokens de raisonnement et de cache déjà inclus dans un total ne sont comptés qu’une fois. Ces données mesurent la consommation. Pour connaître les montants facturés, consultez les factures des fournisseurs.
- Les historiques disponibles uniquement dans le cloud, les données Cursor absentes du cache, les champs de consommation manquants et les fichiers supprimés peuvent laisser des lacunes. La première analyse peut prendre du temps si les données sont volumineuses. Attendez la fin avant d’ouvrir le bilan.

### Importer les données d’un autre outil

Indiquez un horodatage avec fuseau horaire, le client, le modèle et le total de tokens déjà calculé. Le texte des messages est inutile. Ajoutez uniquement les événements absents de l’analyse. L’importateur ne peut pas éliminer de manière fiable les doublons entre sources.

Pour estimer le coût, ajoutez `tokens`. Les postes ne doivent pas se chevaucher et leur somme doit valoir `total`. Les champs omis valent 0. Un total seul compte pour l’utilisation, sans estimation de coût.

```json
[{
  "timestamp": "2026-12-30T21:20:00+08:00",
  "client": "My CLI",
  "model": "gpt-6.3-astra",
  "subscriptionPlan": "Pro",
  "total": 182900,
  "tokens": {
    "input": 10000,
    "cacheRead": 170000,
    "cacheWrite": 0,
    "output": 2500,
    "reasoning": 400
  }
}]
```

Utilisez la première commande pour combiner les sources ou la seconde pour utiliser uniquement les données importées.

```sh
node cli.mjs --extra usage.json --out my-year/combined
node cli.mjs --extra usage.json --extra-only --out my-year/import
```

## Notes privées

La commande `npm start` génère aussi des notes à partir des messages identifiables comme venant de l’utilisateur dans Codex, Claude Code, WorkBuddy, DSH, OpenCode, MiMo Code et SClaw. Les clients qui fournissent uniquement la consommation contribuent au calendrier et aux pics. Les règles par mots-clés couvrent surtout le chinois et l’anglais. Les notes automatiques utilisent des thèmes prédéfinis, des libellés détaillés et des horaires, avec une chronologie dépliable si possible. Elles peuvent classer une tâche dans la mauvaise catégorie.

- Pour une relance courte comme « continue », l’analyseur peut consulter jusqu’à 12 heures de contexte dans le même client et la même conversation. S’il franchit minuit, il peut remonter jusqu’à 18:00 la veille. Si le sujet reste incertain, le bilan peut afficher uniquement l’heure.
- Le jour le plus chargé, chaque message classable compte pour un seul thème. Les deux thèmes les plus fréquents indiquent les sujets abordés. Le nombre de messages ne permet pas de connaître la consommation de tokens de chaque tâche.
- Les passages de relais entre assistants et les travaux planifiés apparaissent séparément lorsque leurs horaires sont connus.

### Ajouter des détails vérifiés

Comparez les champs `activity.latestMessage`, `activity.background`, `peak` et `dates[peak]` du JSON complet aux données locales. Enregistrez une ou plusieurs notes correspondantes dans un fichier privé tel que `.local/story.memories.json`. L’exemple ci-dessous est fictif.

```json
{
  "latest": {
    "date": "2026-03-08", "minute": 85, "client": "codex",
    "title": "Les derniers pixels",
    "summary": "Le train dépassait le quai. En déplaçant le repère d’arrêt, je l’ai fait s’arrêter sous le lampadaire.",
    "steps": [["01:12", "J’ai ralenti le train pour repérer le décalage."], ["01:25", "J’ai testé le nouveau repère."]]
  },
  "background": {
    "date": "2026-04-06", "minute": 167, "client": "dsh", "kind": "relay",
    "title": "Dernier lot de photos",
    "summary": "Un assistant a transmis l’index de l’album à l’autre. Quelques dates restaient à vérifier.",
    "steps": [["02:47", "Le second assistant a reçu l’index."]]
  },
  "peak": {
    "date": "2026-08-15", "total": 2000000,
    "title": "Un samedi en photos",
    "summary": "J’ai supprimé les doublons et vérifié l’heure de l’appareil à l’aide des billets de train.",
    "steps": [["10:00", "J’ai fusionné les photos en double."], ["15:10", "J’ai choisi une couverture."]],
    "groups": [["Tri des photos", 1200000], ["Pages de l’album", 500000]]
  }
}
```

```sh
node cli.mjs --memories .local/story.memories.json --out my-year/with-notes
```

Reprenez les options `--home` et `--extra` utilisées initialement, le cas échéant. La commande s’arrête si la date, la minute, le client, le type d’activité en arrière-plan ou le total du pic diffère du résultat de la nouvelle analyse. Vous ne pouvez pas combiner `--memories` et `--no-text`.

- `minute` indique le nombre de minutes écoulées depuis minuit, heure locale. Réservez `latest` aux messages saisis directement par l’utilisateur et `background` aux événements de type `relay` ou `schedule`. Revérifiez les anciennes notes contenant `relayed`, supprimez ce champ et reclassez les notes. Aucune des deux chronologies ne peut dépasser l’heure de son événement. Pour les événements antérieurs à 05:00, reprenez à l’identique le préfixe de `前晚 22:40` pour indiquer une heure de la veille à partir de 18:00.
- Les titres sont limités à 24 caractères et les résumés à 110. Le champ facultatif `steps` accepte 1 à 4 entrées de 124 caractères maximum chacune, dans un ordre chronologique strictement croissant. Un pic avec étapes peut comprendre jusqu’à trois `groups` sans chevauchement, chacun portant un nom unique de 20 caractères maximum. Éliminez d’abord les réponses en double, puis rattachez les sous-tâches du jour à leurs fils parents. Laissez les consommations incertaines sans attribution. La validation contrôle le format et le total. Vérifiez les faits dans les données d’origine.
- Les notes restent dans les versions complètes du HTML et du JSON. Les cartes, les participations au classement et les journaux VBTI d’une journée excluent les notes.

## Comprendre les chiffres

1 billion vaut 1 000 B. B, M et K désignent respectivement un milliard, un million et un millier. Les classements utilisent les nombres entiers exacts.

- Les **dates** suivent le fuseau horaire de votre ordinateur. Le bilan couvre 2026. « Hier » désigne la veille de la génération. L’activité de 22:00 à 04:59 forme une seule nuit rattachée à la date où elle commence. Les totaux de tokens suivent les dates civiles, même au changement d’année.
- Les **modèles** sont triés par nombre de tokens. Leurs noms déterminent leur famille de fournisseurs. Les dates enregistrées indiquent la première et la dernière version. Les seules données quotidiennes ne permettent pas d’établir un ordre au sein d’une journée. Les formules sont comptabilisées séparément pour chaque outil à partir des libellés des journaux. Une journée portant plusieurs libellés peut figurer dans plusieurs formules. Ouvrez le détail des formules pour voir les dates et les versions. La constellation change selon le modèle et certains modèles partagent une illustration. La galerie en haut à droite couvre 14 familles. Elle comprend le portrait classique de DeepSeek en robe bleue et blanche avec une queue de baleine à droite. Les modèles non reconnus comptent aussi.
- L’analyse du **texte** utilise les messages identifiables comme venant de l’utilisateur dans les sept clients cités plus haut. Les filtres tentent d’écarter les outils, les instructions injectées et les agents. Des contenus collés et des automatismes non signalés peuvent passer à travers. Le bilan privé conserve le caractère han le plus fréquent et l’expression récurrente composée uniquement de caractères han, avec leurs nombres d’occurrences. Les expressions comportent 2 à 18 caractères dans des messages de 1 000 caractères maximum et comptent une fois par message. Utilisez `--no-text` pour ignorer cette analyse.
- Les **tâches** sont déduites du premier message identifiable de chaque fil principal Codex. Les catégories décrivent l’intention. L’effort de raisonnement et les modes de collaboration exigent des marqueurs explicites dans les tours de conversation principaux. Les appels d’outils et les sous-agents signalés sont comptés séparément.
- Les **messages nocturnes** sont ordonnés de 05:00 à 04:59 le lendemain matin. À heure égale, la date la plus récente l’emporte. Seuls les messages directs horodatés envoyés en 2026 sont retenus. Le bilan affiche la date réelle et compte les dates civiles distinctes comportant des messages entre 00:00 et 04:59. Un modèle Codex apparaît uniquement si les indices du même tour concordent. La page est ignorée en l’absence de message correspondant ou avec `--no-text`. Les horodatages de consommation ne remplacent jamais ceux des messages.
- La rubrique **Travail en arrière-plan** indique le dernier passage de relais ou déclenchement planifié identifiable. L’analyseur vérifie les marqueurs de fil, d’origine et d’automatisation pour exclure des saisies directes les exécutions non interactives de Codex exec, les exécutions sans interface et les sous-agents. Certains outils marquent les instructions reçues comme des messages utilisateur. L’analyseur rapproche en mémoire les instructions envoyées par Codex des messages reçus en tenant compte du client, des identifiants de session disponibles, de l’ordre et d’un intervalle de dix minutes. Il compare les arguments pour les messages courts et le texte intégral normalisé pour les plus longs. Chaque correspondance ne sert qu’une fois. Les identifiants RPC seuls ne suffisent pas. Des relais brefs, des journaux manquants et d’autres scripts peuvent empêcher la détection. Un déclenchement indique que le travail a commencé, sans garantir qu’il a abouti.
- Pour les **jours de pointe**, la consommation d’un même modèle est regroupée tous outils confondus. Les moyennes portent uniquement sur les jours d’activité. En cas d’égalité, le jour ou l’heure qui arrive en premier l’emporte. Explorez les cinq jours les plus chargés ou choisissez une date active sur la carte thermique pour voir son rang, ses modèles et ses outils. Les graphiques horaires exigent que la somme des heures corresponde au total quotidien. Le modèle en tête d’une heure n’est indiqué que si les données couvrent tous les modèles de cette heure. Les totaux quotidiens exacts et les horaires restent dans le bilan privé et le JSON complet. Les cartes à partager peuvent afficher une carte thermique de l’activité relative.

## Estimation du coût équivalent de l’API en CNY

Les deux rapports estiment les coûts au tarif API standard de base à partir du catalogue hors ligne de [AgentRates](https://rates.modelcost-ai.com/) (`agentrates@0.3.0`, `2026-12-28.20`) et des composantes d’utilisation enregistrées. Les écritures en cache suivent le tarif de courte durée. Le rapport de coûts détaille les montants par mois, jour, modèle, outil et poste de coût. Le total annuel inclut toute l’utilisation enregistrée. Le coût total ne couvre que les usages pour lesquels les données permettent de calculer un prix. Les données agrégées ne précisent pas les conditions de chaque requête. Les tarifs de contexte long, horaires ou accélérés sont donc exclus. Les montants renvoyés par les outils et les abonnements ne sont pas ajoutés. Consultez votre facture pour connaître le montant réel.

[cours pivot USD/CNY](https://www1.xinhuanet.com/fortune/20261231/84274289c8bb42bdbfc99fe53ad90667/c.html) · 2026-12-31 · 1 USD = 6.6988 CNY

Le chiffre principal couvre uniquement la consommation dont le tarif est connu. La calculatrice annuelle utilise au départ le tarif moyen de cette consommation, que vous pouvez modifier. La répartition des modèles ou l’utilisation du cache peut différer pour la consommation sans tarif connu.

## Coûts et habitudes

### Classement des tarifs à usage égal · Sur cet appareil uniquement

Comparez les tarifs catalogue en CNY par million de tokens selon la répartition de votre usage à tarif connu entre entrée, lecture et écriture en cache et sortie. Pour l’écriture en cache, le tarif de courte durée par défaut de chaque fournisseur s’applique. Le prix ne reflète pas la qualité des réponses.

**Mes habitudes** · Jours d’activité · Nombre de modèles utilisés · Part du modèle principal dans l’usage · Part du jour le plus actif dans l’usage

**À essayer la prochaine fois** · Placez les longs textes réutilisés au début de la demande et les consignes qui changent à la fin. Comparez ensuite le taux de succès du cache. Confiez les mêmes tâches d’un même type à deux modèles. Appliquez les mêmes critères de validation et notez le nombre de nouvelles tentatives et le coût total.

### [Catégories et complexité des tâches](https://year.modelcost-ai.com/?lang=fr#tasks)

Chaque conversation principale de Codex est classée selon votre première demande de l’année dans cette conversation. La complexité est estimée en amont à partir de la catégorie de tâche, de la profondeur de l’analyse, des étapes, des vérifications nécessaires, de la longueur et du code. Les règles couvrent mieux le chinois et l’anglais.

**Catégorie de tâche** · Programmation · Rédaction · Recherche · Données · Mathématiques · Traduction · Planification · Création · Assistance · Opérations · Recherche d’informations · Autres

**Complexité de la demande initiale** · Faible · Moyenne · Élevée · Non classée

L’utilisation et les tarifs catalogue regroupés par conversation se limitent aux données pouvant être rattachées à une conversation principale. Le sujet peut changer en cours de route. Une conversation faisant appel à plusieurs modèles peut figurer sur plusieurs lignes. Les relances et les demandes de reprise donnent des indications sur vos besoins.

**[Exécution des tâches](https://year.modelcost-ai.com/?lang=fr#execution)** · Durée médiane par tour · Appels d’outils · Erreurs signalées par les outils · Tours des sous-agents · Passages à ce modèle

D’après les événements d’exécution enregistrés par Codex. La durée peut inclure des temps d’attente. La fin d’un tour ne vaut pas validation de la tâche. Une case vide indique un manque de données. Seuls vos messages de suivi dans les conversations principales de Codex sont comptés. Un message peut exprimer plusieurs intentions. Demander une vérification ou donner une confirmation ne prouve pas que la tâche a été validée.

### [Comparaison de tâches similaires](https://year.modelcost-ai.com/?lang=fr#business)

Modèle · Harness · Formule d’abonnement

Un seul paramètre varie à la fois. Les options sont classées par coût croissant par tâche validée, échecs, abandons et nouvelles tentatives compris. Une tâche n’est validée du premier coup que si elle est acceptée dès le premier essai. La comparaison se limite aux résultats enregistrés dans un même groupe. Elle ne garantit pas les résultats après un changement.

- [Importer les relevés de validation de ModelCost](../delivery-boards.md) · `--delivery-boards`
- [Consulter l’utilisation et les coûts par semaine et par mois](../period-report.md) · `scripts/period-report.mjs`
- [ModelCost Stats · 600 (207 + 393)](../feature-report.md) · `scripts/feature-report.py`
- [OpenCost Stats 0.5.0 · pool-v1](../pool-report.md) · `scripts/pool-report.py`

Générez des rapports hebdomadaires et mensuels ainsi que des prévisions d’utilisation à partir du rapport d’utilisation et de coûts stocké sur votre appareil. Aucun fichier n’est envoyé.

### [Classement de la communauté en conditions réelles](https://year.modelcost-ai.com/?lang=fr#community)

Chaque option doit réunir au moins 20 tâches issues d’au moins 5 sources, pour un même mois, un même type de tâche et les mêmes critères d’acceptation. Aucune source ne peut représenter plus de 35% des tâches. Seules les données agrégées et vérifiées de la communauté sont affichées. Seules les données agrégées publiques sont affichées ici. Pour savoir où vous vous situez, sélectionnez « Me comparer aux autres ».

**Me comparer aux autres** · Une fois au moins 20 demandes initiales classées, vous pouvez choisir de transmettre uniquement 3 chiffres agrégés, à savoir le nombre de catégories, la part des demandes de complexité élevée et la taille de l’échantillon. Les noms des catégories, les tâches précises et les discussions ne sont pas transmis. Seules les demandes initiales dont la catégorie et la complexité ont toutes deux été déterminées entrent dans la comparaison.

### Coût par tâche validée · Facultatif

[Importer les relevés de validation de ModelCost](../modelcost-outcomes.md) · `--outcomes`

Comparez uniquement les résultats d’un même groupe. Le coût total, échecs et nouvelles tentatives compris, est divisé par le nombre de tâches validées. Interprétez les résultats avec prudence en dessous de 10 tâches.

```sh
node cli.mjs --out my-year/with-outcomes --outcomes ../ModelCost/.local/outcomes.json
```

### Comment vous formulez vos demandes

Le récapitulatif local couvre jusqu’à 168 champs, dont les 12 champs de base. Le profil des premières demandes présente jusqu’à 10 dimensions selon les données disponibles. L’analyse porte sur votre première demande dans chaque session principale de Codex. Les catégories peuvent se recouper. Les pourcentages ne tiennent compte que des entrées suffisamment documentées.

Vous fournissez des documents ou des exemples · Vous précisez les étapes ou leur ordre · Vous définissez les critères de validation · Vous délimitez les modifications · Vous exigez une confirmation préalable ou limitez les actions · Vous précisez le format du livrable · Vous demandez de vérifier les sources · Vous comparez des options ou pesez le pour et le contre · Vous demandez plusieurs révisions · Vous autorisez les décisions autonomes

[Indicateurs agrégés sur cet appareil](../../src/request-stats.py) · Exporter les indicateurs locaux · `modelcost-local-2026.json`

### [Comparaison annuelle 2026](../../worker/peers.md) · Comparaison anonyme

La participation à la comparaison annuelle de ModelCost est facultative et indépendante du classement annuel public. Seuls les chiffres agrégés sélectionnés ci-dessous sont transmis. Aucune conversation, aucun fichier, aucun identifiant de compte, aucun coût exact ni aucune date ne sont envoyés.

- Obligatoire · Jours d’activité · Nombre de modèles utilisés · Part du modèle principal dans l’usage · Part du jour le plus actif dans l’usage
- Facultatif · Taux de succès du cache en entrée · Votre prix moyen + Part des tokens de sortie + Part de l’usage à tarif connu (≥ 90%) · Vous définissez les critères de validation (%) + Demandes initiales analysées (≥ 10)

**Me comparer aux autres → Aperçu des données de comparaison → Confirmer l’envoi et comparer**

Chaque indicateur nécessite au moins 10 autres entrées. Le prix moyen est comparé uniquement entre les entrées dont au moins 90 % de l’usage a un tarif connu et dont la part de sortie se situe dans la même tranche. Chaque pourcentage indique la part des autres entrées dont la valeur est inférieure à la vôtre, arrondie au multiple de 10 points de pourcentage le plus proche. Cet échantillon de volontaires ne représente pas tous les utilisateurs. Une valeur plus haute ou plus basse ne préjuge pas de la qualité.

Participez pour voir votre position dans le groupe. Vous pouvez mettre à jour ou retirer vos données depuis ce navigateur. Si vous effacez les données du site, vous perdrez les identifiants nécessaires à leur gestion.

Enregistrer le fichier de comparaison · `modelcost-compare-2026.json` · [Gérer ma participation](https://year.modelcost-ai.com/?lang=fr#peers)

## ModelCost et VBTI

Sur la page d’accueil, explorez une tâche fictive dont les données sensibles sont masquées pour voir ce qui distingue le partage d’une tâche pour comparer les coûts de la tenue d’un journal privé. Ouvrir les exemples, changer de catégorie ou enregistrer un journal n’envoie aucune donnée.

[ModelCost Stats](https://github.com/Han-1413141/ModelCost/blob/main/modelcost-stats/i18n/README.fr.md) 0.5.0 utilise `task-features/1.3`. Sur ses 600 champs, 207 peuvent exploiter des éléments disponibles au moment de la demande. L’outil autonome traite aussi les données d’exécution, de coût et de validation du résultat. Pour chaque conversation principale Codex, Token Year transmet à Python par un canal local jusqu’à 8 192 unités de code UTF-16 de la première demande identifiable de 2026 après filtrage. Il conserve les nombres de correspondances et de cas admissibles pour 12 caractéristiques booléennes, les nombres de conversations et de troncatures ainsi que les informations de version. Les caractéristiques peuvent se recouper et ne suffisent pas à établir la réussite d’une tâche. Le bilan fonctionne même si Python est absent ou si l’analyse échoue. L’option `--no-text` ignore cette étape.

Le sous-ensemble [sous licence MIT](../../public/opencost.LICENSE.txt) de `src/modelcost_stats/` s’exécute en local. La version compilée du site exclut Python et les statistiques personnelles. Pour comparer des tâches réelles, choisissez des tâches de portée et de critères de validation similaires, puis examinez les preuves, les coûts et les options de partage dans ModelCost.

Les [règles VBTI](https://github.com/Han-1413141/ModelCost/blob/main/docs/vbti.md) locales utilisent les indices disponibles sur les agents, les tours de conversation, la profondeur et les outils. Pour l’évaluation complète, consultez [VBTI](https://modelcost-ai.com/vbti/test/?lang=fr).

Pour transmettre un retour privé, sélectionnez une journée et relisez le journal avant de l’exporter. Il contient la date, le fuseau horaire et des indicateurs agrégés d’activité Codex. Les catégories de tâches vérifiées sont facultatives et désactivées par défaut. Les conversations, chemins, comptes, identifiants de session, nombres de tokens et montants sont exclus. Validez le JSON en local avec `journal-prepare` dans le [client ModelCost](https://github.com/Han-1413141/ModelCost/blob/main/docs/i18n/README.fr.md#contribute). Procédez à l’envoi séparément après avoir confirmé l’aperçu et les données à conserver. Cette procédure est indépendante du classement.

## Partager une carte ou rejoindre le classement

Le HTML intègre les scripts et les images et bloque les requêtes de données sur le réseau. Le partage est facultatif.

**Cartes.** Ouvrez les options de partage depuis la couverture ou le dernier arrêt. Choisissez le train au clair de lune ou l’un des 14 compagnons IA. Par défaut, le compagnon correspond à votre modèle le plus utilisé si une illustration est disponible. Le choix d’un autre personnage ne donne aucune indication sur votre consommation. Les cartes affichent le total annuel abrégé, le nombre de jours d’activité et un code QR généré en local qui mène uniquement à la page d’accueil de Token Year. Vous pouvez ajouter un modèle ou une famille reconnus, les nuits d’activité et une carte thermique relative. Vérifiez l’aperçu, puis copiez l’image pour la coller dans WeChat ou enregistrez un PNG de 1200 × 1600 pixels. Aucun envoi n’est automatique. Les portraits sont soumis aux conditions distinctes d’utilisation non commerciale indiquées plus bas.

**Classement.** Ouvrez-le depuis la couverture du bilan. Le bilan transmet à la nouvelle fenêtre uniquement les agrégats proposés pour vérification. Si les fenêtres contextuelles sont bloquées, sélectionnez `token-year-2026.entry.json` sur le site. Le navigateur le lit en local. Seule votre confirmation déclenche l’envoi de votre sélection à l’API.

La sélection par défaut comprend le nombre annuel exact de tokens, le modèle individuel le plus utilisé et son nombre de tokens, les jours d’activité et les éventuelles minutes enregistrées pour les tours principaux de Codex. Les minutes incluent les temps d’attente et comptabilisent séparément les tours parallèles. Seuls les noms publics des modèles ou les familles reconnaissables apparaissent. Décochez le modèle et l’activité pour partager uniquement le total. Vos choix sont conservés lors des mises à jour. Le classement exclut les dates, conversations, expressions, prix, analyses de tâches et caractéristiques ModelCost.

Le classement trie les participations volontaires par nombre annuel de tokens. Par défaut, le classement affiche ton pseudonyme et le total annuel exact. L’hébergeur gère le trafic réseau et l’application ne conserve aucune adresse IP. Il est impossible de vérifier l’unicité des participations par personne et l’exactitude de la facturation. Utilisez le même navigateur pour modifier ou retirer votre participation. Effacer les données du site peut vous faire perdre votre identifiant de gestion. Consultez le [guide du classement](../../worker/README.md).

### [Afficher GitHub dans le classement](../../worker/identity.md) · Facultatif

Par défaut, votre participation est anonyme. Si vous confirmez, votre nom d’utilisateur GitHub et vos données au classement seront visibles par tous. Vous pouvez les masquer à tout moment.

Afficher GitHub dans le classement → Se connecter à ModelCost → Vérifier à nouveau après connexion → Confirmer la publication de mon nom d’utilisateur GitHub

**Masquer GitHub** · Masquer ton nom d’utilisateur laisse ta participation en ligne. Après une mise à jour, confirme à nouveau le nom pour l’afficher.

## Développement

```sh
npm test
npm run dev
npm run build
```

Ouvrez `http://127.0.0.1:4326/`. En développement local, SQLite exécute le SQL du Worker en mémoire et la base est réinitialisée à chaque redémarrage. La commande `npm run demo` génère un exemple fictif fixe. La compilation valide Cloudflare Build Output et regroupe le site public et le Worker sans les déployer.

Pour l’[auto-hébergement](../../worker/README.md), indiquez uniquement votre nom d’hôte dans `reportHost` dans `public/site.js`, puis configurez D1 et l’espace de noms de limitation du débit dans `cloudflare.config.ts`. Les noms par défaut sont `modelcost-token-year` pour le Worker et `modelcost-year-2026` pour D1. Appliquez les migrations de `migrations/0001.sql` à `0009.sql` dans l’ordre en ignorant celles déjà appliquées. Compilez, puis publiez avec `cf deploy --prebuilt`. Si le nom d’hôte change, régénérez aussi les bilans et les cartes de partage. Les fichiers HTML et PNG existants conservent l’ancienne destination.

## Crédits et licences

Le code et les paysages originaux générés par IA sont sous [licence MIT](../../LICENSE). Les ressources tierces restent soumises à leurs propres conditions.

- Les portraits classiques proviennent de la [série IA de ZipZipPipe](https://www.pixiv.net/artworks/148186519) et de [sa suite](https://www.pixiv.net/artworks/150718881). 上善无形 a conçu le personnage de la baleine et [甶丶](https://github.com/lmy414/ai-girl-stickers/issues/35) a créé le lapin MiMo. Conservez les mentions d’auteur et les sources. Usage non commercial uniquement. Consultez les [conditions relatives aux portraits](../../public/portraits.LICENSE.txt) pour les autorisations individuelles, les sources à fond transparent, la suppression des arrière-plans et la conversion. La licence MIT ne couvre pas cette collection.
- Le classement VBTI et les illustrations des personnages sont l’œuvre des [contributeurs d’OpenCost](https://github.com/Han-1413141/ModelCost/tree/6cbcbd219098df8e6e33e016e0a159a131f15448/shared), sous [licence MIT](../../public/opencost.LICENSE.txt).
- [qrcode-generator 2.0.4](https://github.com/kazuhikoarase/qrcode-generator) fournit `dist/qrcode.js`, repris sous le nom `public/qrcode.js` sous [licence MIT](../../public/qrcode.LICENSE.txt).
- [Lobe Icons](https://github.com/lobehub/lobe-icons) sous [licence MIT](../../public/icons.LICENSE.txt). Les marques appartiennent à leurs propriétaires respectifs.
