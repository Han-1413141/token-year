# Token Year · Ang iyong 2026 kasama ang AI

<details>
<summary>🌐 Mga wika (39)</summary>

[简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md) · [English](README.en.md) · [Español](README.es.md) · [हिन्दी](README.hi.md) · [العربية](README.ar.md) · [Français](README.fr.md) · [বাংলা](README.bn.md) · [Português](README.pt.md) · [Русский](README.ru.md) · [Bahasa Indonesia](README.id.md) · [اردو](README.ur.md) · [Deutsch](README.de.md) · [日本語](README.ja.md) · [ਪੰਜਾਬੀ](README.pa.md) · [मराठी](README.mr.md) · [తెలుగు](README.te.md) · [Türkçe](README.tr.md) · [தமிழ்](README.ta.md) · [Tiếng Việt](README.vi.md) · [한국어](README.ko.md) · [Italiano](README.it.md) · [فارسی](README.fa.md) · [Kiswahili](README.sw.md) · [ગુજરાતી](README.gu.md) · [ไทย](README.th.md) · [Polski](README.pl.md) · [Українська](README.uk.md) · [Bahasa Melayu](README.ms.md) · **Filipino** · [Nederlands](README.nl.md) · [עברית](README.he.md) · [Hausa](README.ha.md) · [ಕನ್ನಡ](README.kn.md) · [മലയാളം](README.ml.md) · [አማርኛ](README.am.md) · [Română](README.ro.md) · [မြန်မာ](README.my.md) · [नेपाली](README.ne.md)

</details>

[Buksan ang Token Year](https://year.modelcost-ai.com/?lang=fil) · [ModelCost](https://modelcost-ai.com/?lang=fil) · [ModelCost sa GitHub](https://github.com/Han-1413141/ModelCost/blob/main/docs/i18n/README.fil.md)

Hanggang anong oras ka nagpuyat sa pakikipag-usap sa AI? Saang araw ka gumamit ng pinakamaraming token, at aling modelo ang lagi mong binabalikan? Ginagawang ulat ng Token Year ang kasaysayan ng mga session sa iyong computer para mabalikan mo ang 2026 kahit offline.

![Isang tren sa ilalim ng buwan](../../public/art/cover.webp)

Pumipili ng wika ang website at offline na ulat ayon sa mga kagustuhan mo sa browser. Pumili sa 39 na wika at panrehiyong baryante sa kanang sulok sa itaas o idagdag ang `?lang=en`, `?lang=zh` o `?lang=ja` sa URL. Hindi kailangang mag-scan muli kapag nagpapalit ng wika. Mananatili ang mga tala mo sa wikang ginamit mo sa pagsulat.

<details>
<summary>Mabilis na pagsisimula</summary>

Gamitin ang computer na pinag-imbakan ng mga session mo. I-install ang Git, Node.js 24 at npm. Kung gusto mong suriin ang mga unang kahilingan, kailangan mo ng Python 3.11 o mas bago.

Kailangan ng internet para mai-install ang mga dependency. Pagkatapos, mabubuo mo ang ulat nang offline kahit hindi ka mag-sign in.

```sh
git clone https://github.com/Han-1413141/token-year.git
cd token-year
npm ci
npm start
```

Buksan ang `my-year/token-year-2026.html` sa Chrome o Edge. Pumili ng araw sa heatmap para makita ang detalye kada oras.

Gumagawa rin ang parehong pag-scan ng hiwalay na ulat ng gastos sa `my-year/cost-year-2026.html`.

Sa ikalawang pagpapatakbo, pumili ng bagong folder para sa output. Sa halimbawang ito, lalaktawan ang pagsusuri ng mga mensahe pero babasahin pa rin ang mga kaganapan sa session para mabilang ang mga token.

```sh
node cli.mjs --out ./my-year/second --no-text
```

### Ano ang binibilang

Kasama sa kabuuan ang naitalang paggamit ng input, output at cache, pati sa mga gawaing tumakbo sa background. Maaaring may kulang dahil sa mga naburang file at session na nasa cloud lang.

Maaaring iba ang tinatayang gastos sa API sa aktuwal mong bayarin.

### Leaderboard

`my-year/token-year-2026.entry.json` · Mga kabuuan lang para sa taon, modelo at aktibidad na puwedeng isama sa opsiyonal na ranggo

### Prompt para sa AI assistant

```text
Sundin ang gabay sa https://github.com/Han-1413141/token-year para buuin sa computer ko ang ulat ko sa Token Year para sa 2026.
Suriin ang mga dependency, i-scan nang offline ang mga suportadong lokal na session at buksan ang token-year-2026.html.
Ibuod ang kabuuang bilang ng token, araw na pinakaabala ako, pinakamadalas kong ginamit na modelo at mga puwang sa saklaw ng datos.
Buuin ang token-year-2026.html at cost-year-2026.html sa iisang pag-scan at ibigay sa akin ang mga lokal na link na puwedeng i-click para buksan ang dalawang ulat.
Ako ang magpapasya kung sasali ako sa ranggo.
```

</details>

## Gumawa ng sarili mong ulat

**Kopyahin ang imbitasyon** · [Buksan sa computer](https://year.modelcost-ai.com/?lang=fil#generate)

Puwede mo munang tingnan ang halimbawa. Ipadala sa sarili mo ang link na ito, saka buksan sa computer kung saan naka-save ang mga tala mo.

Sa computer kung saan nakatago ang kasaysayan ng mga session mo, i-download o i-clone ang [Token Year](https://github.com/Han-1413141/token-year). Buksan sa terminal ang direktoryo ng proyekto. Gamitin ang Node.js 24 at npm. Gumagamit ng Python 3.11+ at ng karaniwang library nito ang opsiyonal na pagsusuri sa mga unang kahilingan. Kailangan ng internet para mai-install ang mga dependency. Sa paggawa ng ulat, binabasa ang mga lokal na log sa mismong kinalalagyan ng mga ito. Gumagana ito offline at hindi kailangang mag-sign in.

```sh
npm ci
npm start
```

Buksan ang `my-year/token-year-2026.html` sa Chrome o Edge. Gamitin ang mga arrow key o ang mga hintuan sa ibaba para lumipat ng kabanata. I-click ang bilang ng token para makita ang eksaktong dami. Ituon ang focus sa heatmap at gamitin ang mga arrow key para magpalipat-lipat ng petsa. I-click ang araw na may aktibidad o pindutin ang Enter para makita ang mga detalye. Pagkatapos, itapat ang pointer sa tsart o gamitin ang mga arrow pakaliwa at pakanan para suriin ang bawat oras.

| File sa `my-year/` | Nilalaman |
| --- | --- |
| `token-year-2026.html` | Ulat ng paggamit · Interaktibong ulat na may lahat ng kailangan para gumana nang mag-isa · Opsyonal (`--outcomes`) · Kabuuang gastos · Gastos bawat tinanggap na gawain |
| `cost-year-2026.html` | Tinatayang taunang gastos · AgentRates · Opsyonal (`--outcomes`) · Kabuuang gastos · Gastos bawat tinanggap na gawain |
| `token-year-2026.json` | Kumpletong estadistika at mga pribadong tala |
| `token-year-2026.entry.json` | Mga kabuuan lang para sa taon, modelo at aktibidad na puwedeng isama sa opsiyonal na ranggo |
| `modelcost-summary.json` | 789 field sa 31 seksyon · Mga buod ng gawain na inalisan ng pagkakakilanlan · Python 3.11+ |
| `modelcost-summary.local.jsonl` | Lahat ng buod at bahagi ng gawain · Sa device lang, huwag i-upload |

**Kasaysayan ng paggamit ng mga modelo** · Taunang ulat sa Token + Taunang ulat sa gastos

Mga modelo　/　Unang ginamit　/　Huling ginamit　/　Bilang ng araw na may rekord　/　Nagamit na Token　/　Tinatayang gastos

Naka-highlight ang mga petsang may naitalang paggamit. Ang mga oras ay batay sa lokal na time zone noong ginawa ang ulat.

Pumili ng bagong direktoryo para sa output sa bawat pagpapatakbo. Pinipigilan ng CLI ang pagpatong sa mga dati nang ulat.

```sh
node cli.mjs --out ./my-year/second --no-text
node cli.mjs --home /path/to/profile --out ./my-year/another
```

Bilang default, ginagamit ng scanner ang home directory mo at sinusunod nito ang `CODEX_HOME` para sa Codex. Gamitin ang `--home` para pumili ng dati nang profile. Gamitin ang `--no-text` para laktawan ang pagsusuri ng mga mensahe, kabilang ang bilang ng mga karakter, mga parirala, kategorya ng unang kahilingan at mga kaugnay na sukatan sa talaan. Kailangan pa ring suriin ang mga event ng session para mabilang ang mga token.

### Magbahagi ng estadistika ng mga gawain sa AI

[600 pangunahing field + 189 karagdagang field.](../../docs/research-fields.csv)

Awtomatikong inihahanda sa device na ito ang buod ng 789 field ng taunang ulat. Hindi na kailangang magpatakbo ng ibang command. Isang beses lang binibilang ang bawat kwalipikadong pangunahing session sa mga lokal na log ng Codex at Claude Code. Kailangan ng Python 3.11 o mas bago at hindi bababa sa 10 kwalipikadong session para sa `modelcost-summary.json`. Nilalaktawan ito kapag ginamit ang `--no-text` o `--extra-only`.

I-click ang “[I-preview ang 789 field](https://year.modelcost-ai.com/research/?lang=fil)” sa alinman sa dalawang ulat. Kung blangko ang preview, piliin ang `modelcost-summary.json` sa folder ng ulat. Buksan ang “Ipa-audit sa agent ang pag-upload” para kopyahin ang mga tagubilin sa pag-audit. Suriin ang JSON.

- **Mga ipapadala** · Uri ng input, kategorya ng gawain, paunang tantiya sa pagiging kumplikado at pamilya ng modelo, pati mga bilang ayon sa saklaw para sa pagtawag sa mga tool, muling pagsubok, paggamit, gastos, pagtanggap sa resulta at iba pang sukatan. Kasama rin sa estadistika ang mga bilang ayon sa saklaw para sa mga natukoy na pampublikong kodigo ng bersiyon ng modelo. Kasama ang mga bilang ayon sa saklaw para sa mga subkategorya ng gawain, estruktura ng code at mga natukoy na pangalan ng pampublikong API. Hindi ipinapadala ang mga pangalan ng function o variable na tinukoy sa mismong proyekto. **Ipapadala rin ang mga buod ng gawain na inalisan ng pagkakakilanlan at pinili mong panatilihin sa preview.**
- **Mga mananatili sa device** · Mga chat, code, path ng file, API key, account, session ID, eksaktong oras at petsa, detalyadong singil kada transaksyon, tala ng bawat gawain at ang buong ulat. Huwag mag-paste ng usapan, code, sikretong key, path, link o detalye ng account. Maaaring may sensitibong impormasyong hindi matukoy ng awtomatikong pagsusuri.

May hindi bababa sa 10 tala bawat pangkat. Pinapangkat ang mga halaga ayon sa saklaw. Ang bilang ng mga tala sa bawat pangkat at saklaw ay niro-round down sa pinakamalapit na multiple ng 5. Itinatago ang mga bilang na mas mababa sa 5. Ang `[]` ay nangangahulugang walang datos o kulang ito sa minimum.

Hindi nagbabago ang 789 na column sa v2. Nasa opsyonal na `group.links` ang mga bilang para sa 16 na itinakdang pares ng sukatan ng gastos, proseso at resulta. Binibilang lang ng device mo ang kumbinasyon kapag parehong naitala ang mga halaga sa iisang gawain. Sa bawat grupo, pinapanatili ang mga kumbinasyong may 5 o higit pang kaso at ibinababa ang bilang sa pinakamalapit na multiple ng 5. Walang ipinapadalang indibidwal na singil o ID ng gawain at walang katapat na partikular na buod ang mga bilang. Magagamit pa rin ang mga lumang file.

**Mga buod ng gawain na inalisan ng pagkakakilanlan** · Gumagawa ang token-year ng mga draft sa iyong device gamit ang mga nakatakdang pariralang Tsino nang hindi sumisipi sa orihinal na teksto. May sariling buod ang bawat kasamang gawain o pangunahing session kahit magkapareho ang teksto. Nakaugnay lang ang mga buod sa mga grupo ng istatistika, at walang ugnayan sa account ng gumagamit, ID ng bawat gawain o datos ng indibidwal na gawain. Puwede mong isulat muli ang mga ito sa sarili mong wika.

Inilalarawan ng draft ang tiyak na layunin, mga sumunod na kahilingan at mahahalagang pagbabago. Hiwalay ang resulta ng huling hakbang, ang paghahatid ng gawa at ang pagtanggap matapos ang independiyenteng pagsusuri. Hindi kinokopya ang mga command, path, ID o bahagi ng ulat at log.

May hiwalay na buod ang bawat bahaging matutukoy at puwede mo itong alisin (`units`, 1–64 na entry na may tig-4–300 karakter). Walang bagong gawain sa bawat tawag sa tool. Isang beses lang binibilang ang gastos at pangkalahatang pagtanggap sa pangunahing gawain.

Linawin ang layunin, mga limitasyon, mga hakbang at resulta ng pagsusuri. Isama ang pagkakasunod-sunod ng paggamit ng mga tool, kung ano ang pumalya at paano ito inayos, kung tinanggap ang resulta at ano ang sumunod na nangyari. Suriin ang bawat buod at alisin ang mga pangalan ng tao, kliyente at panloob na proyekto, pati ang mga detalyeng makapagpapakilala sa kanila.

**Magdagdag ng resulta** · Pagsusuri sa pagtanggap / Paggamit ng resulta · Idinaragdag sa buod na ito sa wikang Tsino ang mga pinili mo bilang sarili mong ulat. Hindi nito binabago ang mga istatistika ng gastos o resulta ng hiwalay na pagsusuri sa pagtanggap.

Gumamit ng isang linya ng tekstong walang format na may 12 hanggang 900 karakter sa bawat buod. Makikita ng tatanggap ang bilang ng natirang buod. Puwede itong lumampas nang hanggang 4 sa bilang ng gawain sa bawat grupo matapos i-round down. Hanggang 256 KiB ang pinapayagan para sa nakagrupong estadistika. Sinusuri ng server ang bawat bagong isinumite at sine-save ito nang naka-compress gamit ang gzip. [v2 `briefs` · JSON (UTF-8) ≤ 8 MiB](../research.md#data-sources-and-limits)

Lahat ng buod ay nasa `modelcost-summary.local.jsonl` sa device mo. Huwag i-upload ang file na ito. Kapag wala pang 10 tala, walang gagawing file para ipadala. Kapag lampas 8 MiB, mga estadistika lang ang nasa file na ipapadala.

Puwede kang mag-edit, mag-alis o magdagdag ng mga buod sa preview. Pagkatapos suriin ang bawat isa, isang kumpirmasyon lang ang kailangan para maipadala ang mga istatistika ng grupo kasama ng tekstong pinanatili mo sa ModelCost para sa pananaliksik na hindi bukas sa publiko.

☐ Nasuri ko na ang lahat ng buod na isusumite at kinukumpirma kong walang sensitibong impormasyon sa mga ito. → **Kumpirmahin at ipasa**

**Alisin ang lahat ng buod** · Puwede ring pinangkat na estadistika lang ang isumite. Kapag inalis mo ang lahat ng buod, walang tekstong ipapadala.

Kusang-loob ang pagpapadala ng datos. Mananatili itong pribado at hindi maaapektuhan ang ranggo mo para sa taon. Iniimbak ng browser sa device na ito ang digital fingerprint ng ipinadalang JSON at isang random na key. Kapag sinubukan mong ipadala ulit ang parehong nilalaman, iyon pa rin ang key na gagamitin. Panatilihin ang datos ng site sa browser na ito para makita mo ang huling nakumpirmang katibayan ng pagtanggap.

### Kopyahin ang prompt na ito sa isang AI assistant

> Unahin ang privacy: Gumawa ng mga ulat sa device na ito. Puwedeng mag-download ng pampublikong code at mga dependency. Suriin muna kung ano ang ipinapadala ng programa. Huwag i-upload o i-paste sa chat ang mga usapan, log, lihim na key, paggamit, gastos o ulat. Laktawan ang opsyonal na pag-upload at magpatuloy sa device. Kung kailangan ang pagpapadala o hindi malinaw ang nilalaman, huwag gawin ang hakbang na iyon at sabihin kung bakit. Kung naipadala na, huminto agad at sabihin lang ang uri ng data at mga alam na destinasyon.
>
> Gamitin ang https://github.com/Han-1413141/token-year para gawin ang mga taunang ulat ko sa paggamit ng Token at gastos para sa 2026. Sundin ang README sa paghahanda ng Node.js 24 at, kung kailangan, ng Python 3.11+. Patakbuhin ang node cli.mjs para tipunin ang mga session at naka-archive na tala mula sa lahat ng magagamit na AI tool. Alisin ang mga duplicate at i-save ang dalawang HTML file, ang JSON ng mga istatistika, at ang token-year-2026.entry.json. Ibuod ang kabuuang paggamit ko, ang mga modelong ginamit ko sa paglipas ng panahon, ang mga naitalang subscription plan, ang mga gawain at pangunahing modelo ko noong pinakaabala kong araw, at ang oras ng pinakamataas na paggamit kahapon. Sabihin din kung anong petsa at oras ako mismo nagpadala ng mensahe nang pinakagabi at kung ano ang ginagawa ko noon. Ilista nang hiwalay ang mga ipinasa ng assistant at ang mga nakaiskedyul na gawain. Batay sa konteksto, gamitin ang --memories at isang bagong folder para magdagdag ng maiikling tala tungkol sa mga gawain. Suriin din ang mga pariralang madalas kong gamitin, ang mga katangian ng mga pambungad kong tanong, ang antas ng pangangatwiran, at ang VBTI. Tantiyahin ang gastos sa Chinese yuan batay sa mga presyong inilathala ng AgentRates. Buksan ang dalawang ulat at ibigay sa akin ang mga lokal na link sa token-year-2026.html at cost-year-2026.html. Ako ang magpapasya kung sasali ako sa leaderboard.

## Ano ang nakikita ng scanner

Gumagana offline ang [Tokscale](https://github.com/junhoyeo/tokscale) 4.30.0 para sa mga client gaya ng Claude Code, OpenCode, DeepSeek Harness, Cursor, Gemini CLI, Copilot, Antigravity, Qwen, Kimi, Trae at WorkBuddy. Para sa bawat araw, inihahambing ang mga kabuuan kada araw at kada oras at isang beses lang binibilang ang mga ito. Ang Synthetic ay isang channel na hinango sa ibang mga client at walang idinaragdag na hiwalay na kabuuan. May kani-kaniyang lokal na parser ang Codex at SClaw.

- Sinusuri ng Codex ang `sessions`, `archived_sessions`, mga naka-compress na archive at mga inilipat na direktoryong nakaayos ayon sa petsa. Inuuna nito ang mga tala ng tugon, inaalis ang mga doble batay sa ID ng tugon at nilalaktawan ang mga mas lumang snapshot sa mga pag-uusap na may mga tala ng tugon. Sa mga session na pawang lumang format ang gamit, umaasa ito sa `token_count`. Maaaring may makaligtaan o mabilang nang doble kung halo-halo ang format, may mga nawawalang ID o sira ang mga log.
- Kasama sa mga kabuuan ang naitalang input, output at aktibidad sa cache, pati ang trabaho sa background at ng mga subagent. Isang beses lang binibilang ang mga token para sa pangangatwiran at cache na kasama na sa kabuuan. Mga tala ito ng paggamit. Tingnan ang mga singil sa bill ng provider para malaman ang aktuwal na halaga.
- Maaaring may mga puwang kung nasa cloud lamang ang kasaysayan, walang kopya sa cache ng mga tala ng Cursor, may kulang na field ng paggamit o may naburang file. Maaaring matagalan ang unang pag-scan kung maraming datos. Hintaying matapos ito bago buksan ang ulat.

### Mag-import mula sa ibang tool

Magbigay ng timestamp na may time zone, client, modelo at nakuwenta nang kabuuang bilang ng token. Hindi kailangan ang teksto ng mensahe. Idagdag lamang ang mga event na wala sa resulta ng pag-scan. Hindi maaasahan ang importer na matukoy at maalis ang lahat ng dobleng tala mula sa magkakaibang pinagmulan.

Para matantiya ang gastos, idagdag ang `tokens` na may magkakahiwalay na bilang na walang doble at ang kabuuan ay `total`. Ituturing na 0 ang mga hindi isinamang field. Ang kabuuan lang ay isasama sa paggamit nang walang pagtataya ng gastos.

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

Gamitin ang unang utos para pagsamahin ang mga pinagmulan ng datos o ang pangalawa para gamitin lang ang inangkat na datos.

```sh
node cli.mjs --extra usage.json --out my-year/combined
node cli.mjs --extra usage.json --extra-only --out my-year/import
```

## Mga pribadong tala

Kapag pinatakbo ang `npm start`, gumagawa rin ito ng mga tala mula sa mga mensaheng matutukoy na galing sa user sa Codex, Claude Code, WorkBuddy, DSH, OpenCode, MiMo Code at SClaw. Kasama pa rin sa kalendaryo at mga pinakamataas na antas ng paggamit ang mga client na paggamit lang ang itinatala. Pangunahing saklaw ng mga tuntunin sa keyword ang Tsino at Ingles. Gumagamit ang mga awtomatikong tala ng mga paunang itinakdang paksa, label para sa mga detalye at oras, at may timeline na mapapalawak kung maaari. Puwedeng magkamali sa pag-uuri ng gawain.

- Para sa maikling follow-up gaya ng “ituloy”, maaaring balikan ang hanggang 12 oras na konteksto sa parehong client at pag-uusap. Kapag tumawid sa hatinggabi, maaaring bumalik hanggang 18:00 ng nakaraang gabi. Kung malabo ang paksa, maaaring oras lang ang ipakita ng ulat.
- Sa araw na may pinakamataas na paggamit, sa iisang paksa binibilang ang bawat mensaheng maaaring uriin. Ang dalawang pinakamadalas na paksa ang naglalarawan sa pinag-usapan ninyo. Hindi matutukoy sa bilang ng mensahe kung ilang token ang ginamit sa bawat gawain.
- Hiwalay na ipinapakita ang mga pagpapasa ng gawain ng assistant at mga nakaiskedyul na gawain kapag alam ang oras ng mga ito.

### Magdagdag ng mga detalyeng napatunayan

Ihambing ang `activity.latestMessage`, `activity.background`, `peak` at `dates[peak]` sa kumpletong JSON mo sa mga lokal na tala. Mag-save ng isa o higit pang katugmang tala sa isang pribadong file gaya ng `.local/story.memories.json`. Gawa-gawa ang halimbawa sa ibaba.

```json
{
  "latest": {
    "date": "2026-03-08", "minute": 85, "client": "codex",
    "title": "Mga huling pixel",
    "summary": "Lumampas sa plataporma ang tren. Nang ilipat ang tanda ng hintuan, tumigil ito sa ilalim ng ilaw.",
    "steps": [["01:12", "Pinabagal ang tren para matukoy kung saan ito lumilihis."], ["01:25", "Sinubukan ang bagong tanda."]]
  },
  "background": {
    "date": "2026-04-06", "minute": 167, "client": "dsh", "kind": "relay",
    "title": "Huling pangkat ng kuha",
    "summary": "Ipinasa ng dalawang assistant ang indeks ng album. May ilang petsa pang dapat suriin.",
    "steps": [["02:47", "Natanggap ng ikalawang assistant ang indeks."]]
  },
  "peak": {
    "date": "2026-08-15", "total": 2000000,
    "title": "Sabado ng mga litrato",
    "summary": "Inalis ang mga duplikado at ginamit ang mga tiket sa tren para suriin ang oras sa kamera.",
    "steps": [["10:00", "Pinagsama ang magkakaparehong litrato."], ["15:10", "Pumili ng pabalat."]],
    "groups": [["Pag-ayos ng litrato", 1200000], ["Mga pahina ng album", 500000]]
  }
}
```

```sh
node cli.mjs --memories .local/story.memories.json --out my-year/with-notes
```

Gamitin muli ang anumang orihinal na opsiyong `--home` at `--extra`. Hihinto ang CLI kung hindi tugma sa bagong scan ang petsa, minuto, client, uri ng aktibidad sa background o kabuuan sa araw ng pinakamataas na paggamit. Hindi puwedeng pagsabayin ang `--memories` at `--no-text`.

- Binibilang ng `minute` ang mga minuto mula hatinggabi sa lokal na oras. Gamitin lang ang `latest` para sa direktang input ng user at ang `background` para sa event na `relay` o `schedule`. Suriin muli ang mga lumang tala na may `relayed`, alisin ang field na iyon at uriin muli ang mga tala. Walang alinman sa dalawang timeline ang dapat lumampas sa oras ng kaukulang event. Para sa mga event bago mag-05:00, gamitin ang eksaktong unlapi sa `前晚 22:40` para tukuyin ang nakaraang gabi mula 18:00.
- Hanggang 24 na karakter ang pamagat at 110 ang buod. Ang opsiyonal na `steps` ay tumatanggap ng 1–4 na entry na hanggang 124 na karakter bawat isa. Dapat na mas huli ang oras ng bawat kasunod na entry. Kung may mga hakbang ang tala ng pinakamataas na paggamit, maaari itong magsama ng hanggang tatlong `groups` na walang magkakaparehong miyembro at may magkakaibang pangalang hanggang 20 karakter. Alisin muna ang mga dobleng tugon, saka tuntunin ang mga subtask sa parehong araw pabalik sa mga pinagmulan nitong thread. Huwag italaga sa anumang pangkat ang hindi tiyak na paggamit. Format at kabuuan ang sinusuri sa validation. Tiyakin ang mga detalye gamit ang mga orihinal na tala.
- Nananatili ang mga tala sa kumpletong HTML at JSON. Walang ganitong mga tala sa mga card, entry sa ranggo at pang-isang-araw na talaan ng VBTI.

## Pag-unawa sa mga bilang

Ang 1 trilyon ay katumbas ng 1,000 B. Ang B, M at K ay nangangahulugang bilyon, milyon at libo. Eksaktong buong bilang ang batayan ng ranggo.

- **Mga petsa** ang sumusunod sa time zone ng computer mo. Saklaw ng ulat ang 2026. Ang kahapon ay ang araw bago ginawa ang ulat. Ang aktibidad mula 22:00 hanggang 04:59 ay itinuturing na iisang gabi na nakatala sa petsa ng pagsisimula nito. Sinusunod ng mga kabuuang token ang mga petsa sa kalendaryo kahit sa paglipat ng taon.
- **Mga modelo** ang isinasaayos ayon sa bilang ng token. Batay sa mga pangalan ang pagpapangkat sa mga pamilya ayon sa provider. Nakabatay ang una at huling bersiyon sa naitalang mga petsa. Kung pang-araw-araw na tala lang ang mayroon, walang ipinapalagay na pagkakasunod-sunod sa loob ng isang araw. Hiwalay ang bilang ng mga plan para sa bawat tool batay sa mga label sa log. Maaaring mabilang sa higit sa isang plan ang mga araw na may maraming label. Buksan ang mga detalye ng plan para makita ang mga petsa at bersiyon. Nagbabago ang konstelasyon ayon sa modelo at may mga modelong iisa ang larawang gamit. Saklaw ng galeriya sa kanang sulok sa itaas ang 14 na pamilya, kabilang ang klasikong larawan ng DeepSeek na nakasuot ng asul at puting bestida at may buntot ng balyena sa kanan. Kasama pa rin sa bilang ang mga hindi nakilalang modelo.
- **Teksto** ang sinusuri mula sa mga mensaheng matutukoy na galing sa user sa pitong client sa itaas. Sinisikap ng mga filter na ibukod ang mga tool, isiningit na tagubilin at agent. Maaaring makalusot ang idinikit na materyal at mga awtomatikong prosesong walang marka. Itinatago ng pribadong ulat ang pinakamadalas na karakter na Han at pinakamadalas na inuulit na pariralang puro karakter na Han, pati ang bilang ng bawat isa. Ang mga parirala ay may 2–18 karakter mula sa mga mensaheng hanggang 1,000 karakter at isang beses lang binibilang bawat mensahe. Gamitin ang `--no-text` para laktawan ito.
- **Mga gawain** ang hinihinuha mula sa unang makikilalang mensahe sa bawat pangunahing thread ng Codex. Inilalarawan ng mga kategorya ang layunin. Para matukoy ang antas ng pagsisikap sa pangangatwiran at paraan ng pagtutulungan, kailangan ang mga tahasang marka sa pangunahing palitan. Hiwalay na binibilang ang mga pagtawag sa tool at ang mga subagent na may marka.
- **Mga mensahe sa hatinggabi at madaling araw** ang isinasaayos mula 05:00 hanggang 04:59 ng susunod na umaga. Kung magkatabla, inuuna ang mas kamakailang petsa. Tanging mga direktang mensaheng may timestamp at ipinadala noong 2026 ang kasama. Ipinapakita ng ulat ang aktuwal na petsa at binibilang ang magkakaibang petsa sa kalendaryo na may mensahe mula 00:00 hanggang 04:59. Lalabas lang ang modelo ng Codex kapag nagtutugma ang ebidensiya sa loob ng palitan. Nilalaktawan ang pahina kung walang tumutugmang mensahe o kung ginamit ang `--no-text`. Hindi kailanman ipinapalit sa mensahe ang timestamp ng paggamit.
- **Trabaho sa background** ang seksiyong nagpapakita ng pinakahuling matutukoy na pagpapasa ng gawain o nakaiskedyul na pagsisimula. Sinusuri ng scanner ang mga marka ng thread, pinagmulan at automation. Ibinubukod nito sa direktang input ang di-interaktibong Codex exec, mga pagpapatakbong walang interface at mga subagent. Minamarkahan ng ilang tool ang mga papasok na tagubilin bilang mga mensahe ng user. Sa memorya, ipinapares ng scanner ang mga palabas na tagubilin ng Codex sa mga natanggap na mensahe batay sa client, mga available na session ID, pagkakasunod-sunod, pagitan na hanggang sampung minuto at magkatugmang argumento para sa maiikling mensahe o buong tekstong pinagpareho ang format para sa mahahaba. Isang beses lang ginagamit ang bawat pares. Hindi sapat ang mga RPC ID lang. Maaaring hindi matukoy ang maiikling pagpapasa, mga nawawalang log at iba pang script. Ipinapakita ng trigger na nagsimula ang trabaho. Walang katiyakang natapos ito.
- **Mga araw ng pinakamataas na paggamit** ang pinagbabatayan sa pagsasama ng paggamit ng iisang modelo sa iba't ibang tool. Mga araw lang na may aktibidad ang kasama sa pagkuha ng average. Kung tabla, nangunguna ang mas maagang araw o oras. Suriin ang limang nangungunang araw o pumili ng anumang petsang may aktibidad sa heatmap para makita ang ranggo, mga modelo at tool nito. Para maipakita ang tsart kada oras, dapat na katumbas ng kabuuan sa araw ang pinagsamang bilang ng bawat oras. Matutukoy lang ang nangungunang modelo sa isang oras kung kumpleto ang datos ng mga modelo sa oras na iyon. Nananatili sa pribadong ulat at kumpletong JSON ang mga eksaktong kabuuan bawat araw at mga oras. Ipinapakita ng mga opsiyonal na heatmap sa card ang paghahambing ng antas ng aktibidad.

## Tinatayang katumbas na halaga sa API sa CNY

Ginagamit ng dalawang ulat ang offline na katalogo ng [AgentRates](https://rates.modelcost-ai.com/) (`agentrates@0.3.0`, `2026-12-28.20`) at mga naitalang bahagi ng paggamit para tantiyahin ang gastos sa karaniwang batayang presyo ng API. Panandaliang taripa ang gamit sa pagsulat sa cache. Nakahiwalay ang gastos ayon sa buwan, araw, modelo, tool at uri ng singil. Kasama sa kabuuan para sa taon ang lahat ng naitalang paggamit. Ang kabuuang gastos ay para lang sa paggamit na may sapat na datos para makalkula ang presyo. Hindi makikita sa kabuuan ang kondisyon ng bawat kahilingan kaya hindi ginagamit ang mga taripa para sa mahabang konteksto, oras ng araw o pinabilis na pagproseso. Hindi idinaragdag ang mga halagang mula sa tool o bayad sa subscription. Tingnan ang bill para sa aktuwal na singil.

[gitnang palitan ng USD/CNY](https://www1.xinhuanet.com/fortune/20261231/84274289c8bb42bdbfc99fe53ad90667/c.html) · 2026-12-31 · 1 USD = 6.6988 CNY

Saklaw lang ng pangunahing halaga ang paggamit na may nakatalang presyo. Nagsisimula ang kalkulador para sa buong taon sa average na singil para rito, na maaari mong baguhin. Maaaring iba ang proporsiyon ng mga modelo o paggamit ng cache sa bahaging walang presyo.

## Halaga, pagganap at mga gawi

### Ranggo ng nakalistang presyo sa parehong paggamit · Sa device na ito lang

Ihambing ang nakalistang presyo sa CNY bawat milyong token batay sa proporsyon ng input, pagbasa at pagsulat sa cache, at output na nakuwentahan na ng halaga. Para sa pagsulat sa cache, gamit ang default na panandaliang singil ng bawat provider. Hindi sukatan ng kalidad ng sagot ang presyo.

**Mga gawi ko sa paggamit** · Mga araw na aktibo · Bilang ng modelong nagamit · Bahagi ng paggamit ng pangunahing modelo · Bahagi ng paggamit sa pinakaabalang araw

**Subukan sa susunod** · Ilagay sa unahan ng tanong ang mahahabang materyal na paulit-ulit gamitin at sa dulo ang mga kahilingang nagbabago. Ihambing ang cache hit rate sa susunod. Ibigay sa dalawang modelo ang ilang magkakatulad na gawain. Gamitin ang parehong pamantayan sa pagtanggap at itala ang bilang ng muling pagsubok at kabuuang gastos.

### [Kategorya at antas ng pagiging kumplikado ng gawain](https://year.modelcost-ai.com/?lang=fil#tasks)

Ang bawat pangunahing pag-uusap sa Codex ay inuuri ayon sa unang tanong mo sa pag-uusap na iyon sa loob ng taon. Bago simulan ang gawain, tinataya ang pagiging kumplikado nito batay sa kategorya, lalim ng pagsusuri, paghahati sa mga hakbang, beripikasyon, haba ng teksto at code. Mas malawak ang saklaw ng mga panuntunan para sa mga tanong sa Tsino at Ingles.

**Kategorya ng gawain** · Programming · Pagsulat · Pananaliksik · Datos · Matematika · Pagsasalin · Pagpaplano · Malikhaing gawain · Suporta · Mga operasyon · Paghahanap ng impormasyon · Iba pa

**Gaano kakumplikado ang unang tanong** · Mababa · Katamtaman · Mataas · Wala pang kategorya

Ang paggamit at nakalistang presyo na pinangkat ayon sa pag-uusap ay nakabatay lang sa mga talang maiuugnay sa mga pangunahing pag-uusap. Puwedeng magbago ang paksa. Kung maraming modelong ginamit sa isang pag-uusap, maaari itong lumitaw sa ilang hilera. Ang mga kasunod na tanong at hiling na ulitin ang gawain ay mga palatandaan ng mga pangangailangan mo.

**[Pagpapatupad ng gawain](https://year.modelcost-ai.com/?lang=fil#execution)** · Median na tagal ng bawat palitan · Mga pagtawag sa tool · Mga error na iniulat ng mga tool · Mga palitan ng subagent · Dalas ng paglipat sa modelong ito

Batay ito sa mga pangyayaring itinala ng Codex habang isinasagawa ang gawain. Maaaring kasama sa tagal ang oras ng paghihintay. Ang pagtatapos ng isang palitan ay hindi nangangahulugang pumasa sa pagsusuri ang gawain. Blangko ang mga patlang kapag kulang ang tala. Ang binibilang lang ay ang mga kasunod mong mensahe sa mga pangunahing usapan sa Codex. Maaaring may higit sa isang layunin ang isang mensahe. Ang paghiling na suriin ang isang bagay o ang pagkumpirma nito ay hindi patunay na pumasa sa pagsusuri ang gawain.

### [Paghambingin ang mga katulad na gawain](https://year.modelcost-ai.com/?lang=fil#business)

Modelo · Harness · Plan sa subscription

Iisang kondisyon lang ang binabago sa bawat paghahambing. Nakaayos ang gastos bawat tinanggap na gawain mula pinakamababa hanggang pinakamataas. Kasama sa gastos ang mga nabigo, itinigil at inulit na pagsubok. Para mabilang na tagumpay sa unang subok, kailangang pumasa agad sa pagsusuri ang gawain. Mga naitalang resulta sa loob ng iisang grupo lang ang pinaghahambing. Walang garantiyang pareho ang resulta kapag lumipat ka ng opsyon.

- [Mag-import ng tala ng pagtanggap ng gawain sa ModelCost](../delivery-boards.md) · `--delivery-boards`
- [Balikan ang paggamit at gastos kada linggo at buwan](../period-report.md) · `scripts/period-report.mjs`
- [ModelCost Stats · 600 (207 + 393)](../feature-report.md) · `scripts/feature-report.py`
- [OpenCost Stats 0.5.0 · pool-v1](../pool-report.md) · `scripts/pool-report.py`

Gumawa ng lingguhan at buwanang ulat at pagtataya ng paggamit mula sa ulat ng paggamit at gastos sa iyong device. Walang file na ia-upload.

### [Ranggo batay sa aktuwal na pagsubok ng komunidad](https://year.modelcost-ai.com/?lang=fil#community)

Magkakapareho dapat ang buwan, uri ng gawain at pamantayan sa pagtanggap. Bawat opsyon ay dapat may hindi bababa sa 20 gawain mula sa hindi bababa sa 5 pinagmulan. Hindi dapat lumampas sa 35% ang bahagi ng alinmang pinagmulan. Mga beripikadong buod lang ng komunidad ang ginagamit. Mga pampublikong buod lang ang makikita rito. Para makita ang puwesto mo kumpara sa ibang gumagamit, piliin ang “Ihambing sa iba”.

**Ihambing sa iba** · Kapag nasuri na ang hindi bababa sa 20 unang tanong, puwede mong piliing magbahagi. 3 pinagsama-samang bilang lang ang ipapadala — ang bilang ng mga kategorya, porsiyento ng mga tanong na lubhang kumplikado at laki ng sample. Hindi ipapadala ang mga pangalan ng kategorya, detalye ng gawain o nilalaman ng mga pag-uusap. Ang mga unang tanong lang na natukoy ang kategorya at antas ng pagiging kumplikado ang isasama sa paghahambing.

### Gastos bawat tinanggap na gawain · Opsyonal

[Mag-import ng tala ng pagtanggap ng gawain sa ModelCost](../modelcost-outcomes.md) · `--outcomes`

Maghambing lang sa loob ng iisang grupo. Hatiin ang kabuuang gastos, kasama ang mga bigo at inulit na pagsubok, sa bilang ng tinanggap na gawain. Mag-ingat sa pagbasa ng resulta kung wala pang 10 gawain.

```sh
node cli.mjs --out my-year/with-outcomes --outcomes ../ModelCost/.local/outcomes.json
```

### Paano ka nagbibigay ng gawain

May hanggang 168 field sa lokal na buod, kasama ang 12 pangunahing field. Ipinapakita ang hanggang 10 aspeto ng mga unang kahilingan depende sa datos na mayroon. Batay sa unang tanong na ikaw mismo ang sumulat sa bawat pangunahing session ng Codex. Maaaring pumasok sa ilang kategorya ang isang tala. Mga talang may sapat na batayan lang ang kasama sa pagkukuwenta ng porsiyento.

Nagbibigay ng materyal o halimbawa · Hinahati sa mga hakbang o itinatakda ang pagkakasunod-sunod · Nililinaw ang pamantayan sa pagtanggap · Nililimitahan ang saklaw ng pagbabago · Humihingi muna ng kumpirmasyon o nililimitahan ang pagkilos · Itinatakda ang anyo ng ipapasang resulta · Ipinapasuri ang mga sanggunian · Naghahambing ng mga opsyon o tumitimbang ng mga kalamangan at kahinaan · Humihiling ng ilang ulit na pagrebisa · Pinapayagang magpasya nang mag-isa

[Mga field na binuod sa device](../../src/request-stats.py) · I-export ang mga sukatan sa device · `modelcost-local-2026.json`

### [Taunang paghahambing 2026](../../worker/peers.md) · Paghahambing nang walang pangalan

Boluntaryo ang pagsali sa taunang paghahambing ng ModelCost at hiwalay ito sa pampublikong taunang ranggo. Mga pinili mong numerong buod sa ibaba lang ang ia-upload. Walang ipapadalang chat, file, account, eksaktong gastos o petsa.

- Kinakailangan · Mga araw na aktibo · Bilang ng modelong nagamit · Bahagi ng paggamit ng pangunahing modelo · Bahagi ng paggamit sa pinakaabalang araw
- Opsyonal · Cache hit rate ng input · Karaniwang presyo mo bawat yunit + Bahagi ng output + Bahagi ng paggamit na nakuwentahan ng halaga (≥ 90%) · Nililinaw ang pamantayan sa pagtanggap (%) + Mga sampol ng unang tanong (≥ 10)

**Ihambing sa iba → Silipin ang datos para sa paghahambing → Kumpirmahin ang pag-upload at ihambing**

Kailangan ng hindi bababa sa 10 iba pang tala sa bawat sukatan. Para sa karaniwang presyo, inihahambing lang ang mga talang nakuwentahan ang halaga ng hindi bababa sa 90% ng paggamit at nasa parehong saklaw ang bahagi ng output. Ipinapakita sa ibaba ang porsiyento ng mga tala ng ibang kalahok na mas mababa sa iyo sa bawat sukatan, na ni-round sa pinakamalapit na multiple ng 10 percentage points. Hindi kinakatawan ng boluntaryong sampol ang lahat ng gumagamit. Hindi sukatan ng husay ang taas o baba ng halaga.

Kapag sumali ka, makikita mo ang puwesto mo sa iyong grupo. Maaari mong i-update o bawiin ang datos sa browser na ito. Kapag binura mo ang data ng site, mawawala ang kredensiyal para pamahalaan ang tala mo.

I-save ang file ng paghahambing · `modelcost-compare-2026.json` · [Pamahalaan ang tala ng paghahambing](https://year.modelcost-ai.com/?lang=fil#peers)

## ModelCost at VBTI

Tingnan sa homepage ang isang kathang-isip na gawain na may ilang detalyeng itinago. Makikita mo kung paano naiiba ang pagbabahagi ng gawain para sa paghahambing ng gastos sa pagtatago ng pribadong talaarawan. Walang isinusumite kapag nagbukas ka ng mga halimbawa, lumipat ng kategorya o nag-save ng talaarawan.

Ginagamit ng [ModelCost Stats](https://github.com/Han-1413141/ModelCost/blob/main/modelcost-stats/i18n/README.fil.md) 0.5.0 ang `task-features/1.3`. Sa 600 field nito, 207 ang maaaring gumamit ng ebidensiyang mayroon na noong humiling ang user. Pinoproseso rin ng hiwalay na tool ang datos tungkol sa pagsasagawa, gastos at pagtanggap sa resulta. Sa bawat pangunahing pag-uusap sa Codex, sinasala ng Token Year ang unang makikilalang kahilingan noong 2026 at ipinapasa sa Python ang hanggang 8,192 UTF-16 code unit nito sa pamamagitan ng lokal na pipe. Ang itinatago nito ay ang bilang ng mga tumugma at ng mga maaaring suriin para sa bawat isa sa 12 katangiang Boolean, bilang ng mga pag-uusap at pagputol ng teksto, at mga detalye ng bersiyon. Maaaring magsabay ang mga katangian at hindi sapat ang mga ito para patunayang matagumpay ang gawain. Magagawa pa rin ang ulat kahit walang Python o pumalya ang pag-parse. Nilalaktawan ng `--no-text` ang hakbang na ito.

Lokal na tumatakbo ang bahagi ng tool sa `src/modelcost_stats/` na saklaw ng [lisensiyang MIT](../../public/opencost.LICENSE.txt). Hindi kasama sa build ng site ang Python at mga personal na estadistika. Para sa aktuwal na paghahambing, pumili ng mga gawaing magkatulad ang saklaw at pamantayan sa pagtanggap. Suriin sa ModelCost ang ebidensiya, gastos at mga opsiyon sa pagbabahagi.

Ginagamit ng lokal na [mga tuntunin ng VBTI](https://github.com/Han-1413141/ModelCost/blob/main/docs/vbti.md) ang mga makukuhang palatandaan tungkol sa mga agent, palitan, lalim at mga tool. Para sa buong pagtatasa, bisitahin ang [VBTI](https://modelcost-ai.com/vbti/test/?lang=fil).

Para sa pribadong puna, pumili ng isang araw at suriin ang talaarawan bago ito i-export. Kasama rito ang petsa, time zone at pinagsama-samang sukatan ng aktibidad sa Codex. Opsiyonal ang mga beripikadong kategorya ng gawain at hindi kasama ang mga ito bilang default. Hindi kasama ang mga pag-uusap, path, account, session ID, bilang ng token at halaga ng gastos. Suriin ang bisa ng JSON sa iyong device gamit ang `journal-prepare` sa [client ng ModelCost](https://github.com/Han-1413141/ModelCost/blob/main/docs/i18n/README.fil.md#contribute). Isumite ito nang hiwalay pagkatapos mo lang makumpirma ang preview at saklaw ng pag-iimbak. Hiwalay ang prosesong ito sa leaderboard.

## Magbahagi ng card o sumali sa leaderboard

Naka-embed sa HTML ang mga script at larawan. Hinaharangan nito ang mga kahilingan para sa datos sa network. Opsiyonal ang pagbabahagi.

**Mga card.** Buksan ang mga opsiyon sa pagbabahagi mula sa pabalat o huling hintuan. Piliin ang tren sa liwanag ng buwan o isa sa 14 na kasamang AI. Kung may katugma ang nangunguna mong modelo, iyon ang kasamang awtomatikong pipiliin. Walang ipinahihiwatig tungkol sa paggamit mo ang pagpili ng ibang karakter. Makikita sa card ang pinaikling kabuuan para sa taon, bilang ng mga araw na aktibo ka at QR code na ginawa sa iyong device at tumuturo lang sa homepage ng Token Year. Maaari mong idagdag ang natukoy na modelo o pamilya nito, bilang ng mga gabing aktibo ka at heatmap na naghahambing ng antas ng aktibidad. Suriin ang preview, saka kopyahin ang larawan para i-paste sa WeChat o i-save bilang 1200 × 1600 na PNG. Walang awtomatikong ipinapadala. Tingnan sa ibaba ang hiwalay na mga tuntunin para sa di-komersiyal na paggamit ng mga larawan ng karakter.

**Leaderboard.** Buksan ito mula sa pabalat ng ulat. Ang mga pinagsama-samang datos lang na maaari mong ibahagi ang ipinapasa ng ulat sa bagong window para masuri mo. Kung naka-block ang mga popup, piliin ang `token-year-2026.entry.json` sa site. Binabasa ng browser ang file sa iyong device. Isusumite lang sa API ang mga pinili mo kapag kinumpirma mo ang mga ito.

Kasama sa paunang pagpili ang eksaktong bilang ng token sa buong taon, ang nangungunang indibidwal na modelo at bilang ng token nito, bilang ng mga araw na aktibo ka at anumang naitalang minuto ng mga pangunahing palitan sa Codex. Kasama sa mga minuto ang paghihintay at hiwalay na binibilang ang magkakasabay na palitan. Tanging mga pampublikong pangalan ng modelo o matutukoy na pamilya ng modelo ang lalabas. Alisin ang pagkakapili sa modelo at aktibidad para kabuuan lang ang maibahagi. Naaalala ang mga pinili mo sa mga susunod na pag-update. Hindi lalabas sa leaderboard ang mga petsa, chat, parirala, presyo, pagsusuri ng gawain, katangian mula sa ModelCost.

Niraranggo sa leaderboard ang mga kusang isinumiteng tala ayon sa bilang ng token sa buong taon. Bilang default, makikita ng lahat ang alyas at eksaktong kabuuan para sa taon. Ang host ang nangangasiwa sa trapiko sa network at walang iniimbak na IP address ang application. Hindi matitiyak kung iisa lang ang tala ng bawat tao o kung tama ang pagsingil. Gamitin ang parehong browser para mag-update o magbawi ng tala. Kapag binura mo ang datos ng site, maaari mong mawala ang kredensiyal na kailangan para pamahalaan ang tala. Tingnan ang [gabay sa leaderboard](../../worker/README.md).

### [Ipakita ang GitHub sa ranggo](../../worker/identity.md) · Opsyonal

Nakatago ang pagkakakilanlan mo bilang default. Kapag kinumpirma mo, makikita ng lahat ang username mo sa GitHub at ang datos mo sa ranggo. Maaari mong itago ang mga ito anumang oras.

Ipakita ang GitHub sa ranggo → Mag-sign in sa ModelCost → Suriin muli pagkapasok sa account → Kumpirmahing isasapubliko ang username sa GitHub

**Itago ang GitHub** · Mananatili ang tala kapag itinago mo ang username. Pagkatapos mag-update, kumpirmahin itong muli para lumitaw ang pangalan.

## Pagbuo ng software

```sh
npm test
npm run dev
npm run build
```

Buksan ang `http://127.0.0.1:4326/`. Sa lokal na pagbuo, pinapatakbo ng SQLite sa memorya ang SQL ng Worker at nabubura ang datos sa bawat pag-restart. Gumagawa ang `npm run demo` ng iisang kathang-isip na halimbawa sa bawat pagtakbo. Sinusuri ng build ang bisa ng Cloudflare Build Output at pinapakete ang pampublikong site at Worker nang walang pag-deploy.

Para sa [sariling pagho-host](../../worker/README.md), ilagay lang ang iyong hostname sa `reportHost` sa `public/site.js` at i-configure ang D1 at ang namespace para sa rate limit sa `cloudflare.config.ts`. Ang mga default na pangalan ay `modelcost-token-year` para sa Worker at `modelcost-year-2026` para sa D1. Ilapat nang sunod-sunod ang `migrations/0001.sql` hanggang `0009.sql` at laktawan ang mga nailapat nang migration. Patakbuhin ang build, saka i-publish gamit ang `cf deploy --prebuilt`. Kung magpapalit ng hostname, kailangan ding gumawa ulit ng mga ulat at card na ibabahagi. Sa dating destinasyon pa rin nakaturo ang mga kasalukuyang HTML at PNG file.

## Mga pagkilala at lisensiya

Saklaw ng [lisensiyang MIT](../../LICENSE) ang code at mga orihinal na larawan ng tanawing ginawa gamit ang AI. Nananatiling saklaw ng kani-kanilang tuntunin ang mga materyal mula sa ibang pinagmulan.

- Mula sa [serye ng AI ni ZipZipPipe](https://www.pixiv.net/artworks/148186519) at sa [kasunod na serye](https://www.pixiv.net/artworks/150718881) ang mga klasikong larawan ng karakter. Si 上善无形 ang nagdisenyo ng karakter na balyena at si [甶丶](https://github.com/lmy414/ai-girl-stickers/issues/35) ang lumikha ng kunehong MiMo. Panatilihin ang pagkilala sa mga lumikha at ang mga sanggunian. Para lang sa di-komersiyal na paggamit. Tingnan sa [mga tuntunin sa paggamit ng mga larawan](../../public/portraits.LICENSE.txt) ang mga pahintulot para sa bawat larawan, mga orihinal na may transparent na background, pag-alis ng background at pagpapalit ng format. Hindi saklaw ng lisensiyang MIT ang koleksiyong ito.
- Ang ranggo sa VBTI at mga guhit ng karakter ay gawa ng [mga nag-ambag sa OpenCost](https://github.com/Han-1413141/ModelCost/tree/6cbcbd219098df8e6e33e016e0a159a131f15448/shared) sa ilalim ng [MIT](../../public/opencost.LICENSE.txt).
- Mula sa [qrcode-generator 2.0.4](https://github.com/kazuhikoarase/qrcode-generator) ang `dist/qrcode.js` na ginagamit bilang `public/qrcode.js` sa ilalim ng [MIT](../../public/qrcode.LICENSE.txt).
- Ang [Lobe Icons](https://github.com/lobehub/lobe-icons) ay saklaw ng [MIT](../../public/icons.LICENSE.txt). Pag-aari ng kani-kanilang may-ari ang mga trademark.
