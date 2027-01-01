# Token Year · Français

<details>
<summary>🌐 Langues (39)</summary>

[简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md) · [English](README.en.md) · [Español](README.es.md) · [हिन्दी](README.hi.md) · [العربية](README.ar.md) · **Français** · [বাংলা](README.bn.md) · [Português](README.pt.md) · [Русский](README.ru.md) · [Bahasa Indonesia](README.id.md) · [اردو](README.ur.md) · [Deutsch](README.de.md) · [日本語](README.ja.md) · [ਪੰਜਾਬੀ](README.pa.md) · [मराठी](README.mr.md) · [తెలుగు](README.te.md) · [Türkçe](README.tr.md) · [தமிழ்](README.ta.md) · [Tiếng Việt](README.vi.md) · [한국어](README.ko.md) · [Italiano](README.it.md) · [فارسی](README.fa.md) · [Kiswahili](README.sw.md) · [ગુજરાતી](README.gu.md) · [ไทย](README.th.md) · [Polski](README.pl.md) · [Українська](README.uk.md) · [Bahasa Melayu](README.ms.md) · [Filipino](README.fil.md) · [Nederlands](README.nl.md) · [עברית](README.he.md) · [Hausa](README.ha.md) · [ಕನ್ನಡ](README.kn.md) · [മലയാളം](README.ml.md) · [አማርኛ](README.am.md) · [Română](README.ro.md) · [မြန်မာ](README.my.md) · [नेपाली](README.ne.md)

</details>

[Site web](https://year.modelcost-ai.com/?lang=fr) · [Code source](https://github.com/Han-1413141/token-year) · [Guide complet · en](../../README.md) · [Licence · MIT](../../LICENSE)

Token Year transforme l’historique local de vos sessions d’IA en bilan interactif de 2026.

Retrouvez votre journée la plus intense, explorez votre consommation heure par heure et découvrez quels modèles vous avez le plus utilisés.

## Démarrage rapide

Utilisez l’ordinateur qui héberge vos sessions. Installez Git, Node.js 24 et npm. L’analyse facultative des premières demandes nécessite Python 3.11 ou une version ultérieure.

L’installation des dépendances requiert un accès à Internet. Vous pourrez ensuite générer le bilan hors ligne sans vous identifier.

```sh
git clone https://github.com/Han-1413141/token-year.git
cd token-year
npm ci
npm start
```

Ouvrez `my-year/token-year-2026.html` dans Chrome ou Edge. Sélectionnez un jour sur la carte thermique pour explorer le détail des heures.

Pour une deuxième exécution, choisissez un nouveau dossier de sortie. Cet exemple ignore l’analyse des messages, mais lit les événements de session pour compter les tokens.

```sh
node cli.mjs --out ./my-year/second --no-text
```

## Ce qui est comptabilisé

Les totaux incluent les tokens enregistrés en entrée, en sortie et dans le cache, y compris pour les tâches en arrière-plan. Des fichiers supprimés ou des sessions stockées uniquement dans le cloud peuvent laisser des lacunes.

Le coût estimé de l’API peut différer du montant facturé.

## Confidentialité

Gardez le fichier HTML et le JSON complet confidentiels. Si vous décidez de participer au classement, vérifiez et envoyez uniquement `my-year/token-year-2026.entry.json`.

## Invite pour un assistant IA local

Utilisez un assistant qui conserve le contenu des fichiers et les sorties du terminal sur votre ordinateur. Sinon, exécutez les commandes vous-même.

```text
Suis le guide disponible à l’adresse https://github.com/Han-1413141/token-year pour générer mon bilan Token Year 2026 en local.
Vérifie les dépendances, analyse hors ligne les sessions locales prises en charge et ouvre le fichier HTML.
Résume le nombre total de tokens, ma journée la plus active, le modèle le plus utilisé et les éventuelles lacunes du bilan.
N’envoie mes données nulle part et ne m’inscris pas au classement.
```

## Projet associé

[ModelCost](https://modelcost-ai.com/?lang=fr) · [Code source](https://github.com/Han-1413141/ModelCost)
