// The optional model is the family of ONE top model, not a sum over its siblings.
const companions = {
  DeepSeek: [
    ['深海寻鲸人', 'Whale seeker', '深海のクジラ探し'],
    ['你把一个问号投进海里，捞上来一整片会发光的思路。', 'You cast a question into the sea and reeled in a whole school of ideas.', '海に投げた疑問符が、光るアイデアの群れになって帰ってきた。'],
  ],
  GPT: [
    ['万用口袋掌柜', 'Keeper of pockets', '万能ポケットの主'],
    ['别人的口袋里装着钥匙，你的口袋里装着一万种「试试看」。', 'Most pockets carry keys. Yours holds ten thousand ways to start.', 'ポケットの中には鍵の代わりに、一万通りの「やってみよう」。'],
  ],
  Claude: [
    ['长卷执笔人', 'Keeper of chapters', '長編の書き手'],
    ['故事写到「全剧终」，你和搭档对视一眼，又加了一章。', 'You reached “The End”, exchanged a glance and wrote one more chapter.', '「完」と書いたあと、相棒と目を合わせてもう一章。'],
  ],
  Gemini: [
    ['双星领航员', 'Twin-star pilot', '双星の航海士'],
    ['一颗星负责指路，另一颗星专门发现值得绕路的风景。', 'One star charts the course. The other finds the detours worth taking.', '一つの星が道を示し、もう一つが寄り道の景色を見つける。'],
  ],
  Qwen: [
    ['千问收藏家', 'Question collector', '問いの収集家'],
    ['每个答案都藏着一扇小门。你总爱推开它，看看下一问。', 'Every answer hides a door. You open it to find another question.', '答えの奥の小さな扉を開くと、そこには次の問い。'],
  ],
  Kimi: [
    ['月面邮差', 'Lunar courier', '月の郵便屋'],
    ['寄给月亮的每一封信，都多了一行「对了，还有个问题」。', 'Every letter to the moon ends with “Oh, one more thing…”', '月への手紙には、いつも「そうだ、もう一つ」と追伸がつく。'],
  ],
  GLM: [
    ['星图制版师', 'Star cartographer', '星図の職人'],
    ['散落一桌的灵感碎片，连起来刚好是一张新星图。', 'Scattered sparks on your desk line up into a new constellation.', '机の上のひらめきをつなぐと、新たな星図ができた。'],
  ],
  Grok: [
    ['彗星骑手', 'Comet rider', '彗星ライダー'],
    ['你刚说「我有个大胆的想法」，彗星已经在门口等了。', 'You said “wild idea” and a comet pulled up at the door.', '「思いついた」と言った途端、彗星が迎えにきた。'],
  ],
  MiniMax: [
    ['微光放映师', 'Pocket projectionist', '小さな映写技師'],
    ['只递过去一粒小小的灵感，银幕上就亮起了大场面。', 'One tiny spark lights up a cinema-sized scene.', '小さなひらめきが、スクリーンいっぱいに広がった。'],
  ],
  MiMo: [
    ['灵感调音师', 'Idea tuner', 'ひらめきの調律師'],
    ['拧一拧思路的旋钮，杂音里忽然冒出一段好旋律。', 'A turn of the dial brings a melody out of the static.', 'つまみをひねると、雑音の中からメロディーが流れ出す。'],
  ],
  Doubao: [
    ['脑洞烘焙师', 'Idea baker', 'アイデアのパン職人'],
    ['把「要不试试」揉进面团，出炉时已经膨成了一篮子点子。', 'Knead a “what if” into the dough and out comes a basket of ideas.', '「もしも」をこねたら、かごいっぱいのアイデアが焼き上がった。'],
  ],
  Hunyuan: [
    ['云端造景师', 'Cloud sculptor', '雲の造形師'],
    ['天边那朵云，刚才还是草稿，现在已经有了城堡的轮廓。', 'That cloud was a rough sketch. Now you can see the castle.', 'さっきまで下絵だった雲が、もうお城の形をしている。'],
  ],
  Llama: [
    ['山谷驼队长', 'Valley trailblazer', '谷の隊長'],
    ['一路上收集的奇思妙想，一只羊驼已经快驮不下了。', 'One llama can barely carry the ideas you picked up on the trail.', '旅で拾ったアイデアは、もう一頭では運びきれないほど。'],
  ],
  Mistral: [
    ['乘风写信人', 'Wind correspondent', '風の手紙屋'],
    ['让季风带走一句开场白，回信已经飘满了窗台。', 'A breeze carried your opening line. Replies now fill the windowsill.', '風に預けた書き出しに、窓辺いっぱいの返事が届いた。'],
  ],
};
const milestones = {
  seasons: [
    ['四季随行者', 'Four-season rider', '四季の旅人'],
    ['一年有三百多天，你为它盖下了至少三百枚日期章。', 'At least 300 different dates bear your stamp this year.', '一年に少なくとも300個の日付印を集めた。'],
  ],
  hundred: [
    ['百日旅人', 'Hundred-day traveler', '百日の旅人'],
    ['数到第一百个有记录的日子，车窗外的风景也换了几轮。', 'By your hundredth active day, the view had changed more than once.', '百日目を迎えるまでに、車窓の景色も何度か変わった。'],
  ],
  billion: [
    ['银河摆渡人', 'Galaxy ferryman', '銀河の渡し守'],
    ['每一枚 Token 都是星尘，你送过河的已经有十亿枚。', 'A billion grains of stardust have crossed the river on your ferry.', '星屑を十億粒も、向こう岸まで運んだ。'],
  ],
  pass: [
    ['星光持票人', 'Starlight passenger', '星の乗客'],
    ['这一年的 Token 攒成了一张票。下一站，由你来定。', 'A year of tokens makes one ticket. You choose the next stop.', '一年分のトークンが一枚の切符に。次の駅を決めるのはあなた。'],
  ],
};

export const albums = Object.freeze(Object.keys(companions));

export function award(entry, pick) {
  const family = entry.model;
  const id = Object.hasOwn(companions, family) ? family
    : entry.activeDays >= 300 ? 'seasons'
    : entry.activeDays >= 100 ? 'hundred'
    : entry.total >= 1e9 ? 'billion' : 'pass';
  const [name, text] = Object.hasOwn(companions, id) ? companions[id] : milestones[id];
  return { id, title: pick(...name), story: pick(...text) };
}
