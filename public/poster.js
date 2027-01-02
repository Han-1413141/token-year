// All graphics and the QR encoder are bundled. No URLs contain report fields.
(() => {
  'use strict';
  const L = window.YearLocale?.pick ?? ((zh) => zh);
  const ink = '#06172e',
    white = '#fff6e6',
    gold = '#ffda94',
    mist = '#c5daef';
  const sans = L(
    '"Microsoft YaHei","PingFang SC",sans-serif',
    'Arial,sans-serif',
    '"Hiragino Sans","Yu Gothic",Meiryo,sans-serif',
  );
  const serif = L(
    'STKaiti,KaiTi,"Songti SC",serif',
    'Georgia,serif',
    '"Hiragino Mincho ProN","Yu Mincho","MS PMincho",serif',
  );
  const modelLabel = L('年度模型', 'Top model', 'トップモデル');

  function inviteCode(origin) {
    const qr = qrcode(0, 'Q');
    qr.addData(origin + '/', 'Byte');
    qr.make();
    return qr;
  }

  // Use whole pixels per module and leave the full four-module quiet zone.
  function paintQR(c, qr) {
    const n = qr.getModuleCount();
    const pitch = Math.floor(296 / (n + 8));
    const size = (n + 8) * pitch;
    const x = Math.floor(976 - size / 2),
      y = Math.floor(1426 - size / 2);
    c.fillStyle = '#fff';
    c.beginPath();
    if (c.roundRect) c.roundRect(x - 6, y - 6, size + 12, size + 12, 18);
    else c.rect(x - 6, y - 6, size + 12, size + 12);
    c.fill();
    c.fillStyle = '#061628';
    for (let r = 0; r < n; r++)
      for (let k = 0; k < n; k++) {
        if (qr.isDark(r, k)) c.fillRect(x + (k + 4) * pitch, y + (r + 4) * pitch, pitch, pitch);
      }
  }

  function credit(id) {
    const art = L('立绘', 'Art', 'イラスト');
    if (id === 'mimo') return art + '  甶丶    /    CC BY-NC';
    const design = id === 'deepseek' ? L('原型', 'Design', '原案') + '  上善无形    ' : '';
    const license = ['deepseek', 'gpt', 'claude', 'grok'].includes(id)
      ? L('透明版', 'Cutout', '透過版') + '  JAdpp    /    CC BY-NC-SA 4.0'
      : L('非商业分享', 'Noncommercial sharing', '非営利での共有のみ');
    return design + art + '  ZipZipPipe    /    ' + license;
  }

  function render(c, { scene, portrait, portraitId, qr, host, fmt, stats, showModel, modelIcon, night, heat }) {
    c.save();
    // Artwork uses absolute left edges. Keep the text direction for shaping and
    // punctuation, but don't let "start" move Arabic and Hebrew off the canvas.
    c.textAlign = 'left';
    function text(value, x, y, font, color = white, width = 1050, direction = 'inherit') {
      c.direction = direction;
      c.fillStyle = color;
      c.font = font;
      const ratio = width / c.measureText(value).width;
      if (ratio < 1) {
        // Let the font shrink first, keeping very long translations legible.
        c.font = font.replace(/\d+px/, size => Math.floor(parseInt(size) * Math.max(0.68, ratio)) + 'px');
      }
      c.fillText(value, x, y, width);
      return Math.min(width, c.measureText(value).width);
    }
    function rule(x1, x2, y, stroke = '#ffda9450') {
      c.strokeStyle = stroke;
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(x1, y);
      c.lineTo(x2, y);
      c.stroke();
    }
    function star(x, y, r, color) {
      c.fillStyle = color;
      c.beginPath();
      c.moveTo(x, y - r);
      c.quadraticCurveTo(x, y, x + r * 0.8, y);
      c.quadraticCurveTo(x, y, x, y + r);
      c.quadraticCurveTo(x, y, x - r * 0.8, y);
      c.quadraticCurveTo(x, y, x, y - r);
      c.fill();
    }
    function route(x, y, length) {
      const line = c.createLinearGradient(x, 0, x + length, 0);
      line.addColorStop(0, '#ffda9480');
      line.addColorStop(1, '#ffda941c');
      rule(x, x + length, y, line);
      for (const t of [0, 0.24, 0.56, 0.8]) {
        c.beginPath();
        c.arc(x + length * t, y, t === 0 ? 6 : 3, 0, Math.PI * 2);
        c.fillStyle = gold;
        c.fill();
      }
      star(x + length, y, 17, gold);
    }
    function ticket() {
      const paper = c.createLinearGradient(30, 0, 800, 0);
      paper.addColorStop(0, '#ffe9bb');
      paper.addColorStop(1, '#fff');
      c.fillStyle = paper;
      c.beginPath();
      if (c.roundRect) c.roundRect(30, 1270, 1140, 312, 26);
      else c.rect(30, 1270, 1140, 312);
      c.fill();
      c.save();
      c.fillStyle = ink;
      for (const y of [1270, 1582]) {
        c.beginPath();
        c.arc(796, y, 16, 0, Math.PI * 2);
        c.fill();
      }
      c.strokeStyle = '#aa835d82';
      c.setLineDash([7, 8]);
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(796, 1295);
      c.lineTo(796, 1557);
      c.stroke();
      c.restore();

      const invite = L('也来看看你的年度报告吧', 'See your year with AI', 'あなたの一年も振り返ろう');
      const instruction = L(
        '微信长按识别二维码，在电脑上生成',
        'Scan in WeChat. Create your report on desktop.',
        'WeChatで長押しして読み取り、PCで作成',
      );
      const onPC = window.YearValueText?.[document.documentElement.lang]?.onPC || 'PC';
      const bronze = '#80522b';
      star(89, 1331, 18, bronze);
      text(invite, 119, 1348, 'bold 47px ' + serif, ink, 636);
      c.strokeStyle = bronze;
      c.lineWidth = 3;
      c.strokeRect(78, 1385, 37, 24);
      c.beginPath();
      c.moveTo(96, 1409);
      c.lineTo(96, 1416);
      c.stroke();
      rule(84, 109, 1417, bronze);
      text(onPC, 132, 1412, 'bold 31px ' + sans, bronze, 624);
      text(host, 73, 1480, 'bold 58px Arial,sans-serif', ink, 682, 'ltr');
      text(instruction, 76, 1546, '31px ' + sans, '#35465a', 681);
      paintQR(c, qr);
    }
    function fade(x1, y1, x2, y2, stops) {
      const fill = c.createLinearGradient(x1, y1, x2, y2);
      for (const [at, color] of stops) fill.addColorStop(at, color);
      c.fillStyle = fill;
      c.fillRect(0, 0, 1200, 1600);
    }
    function background(height, position) {
      const scale = Math.max(1200 / scene.width, height / scene.height);
      c.drawImage(
        scene,
        (1200 - scene.width * scale) * position,
        0,
        scene.width * scale,
        scene.height * scale,
      );
    }
    c.fillStyle = ink;
    c.fillRect(0, 0, 1200, 1600);
    const total = fmt(stats.total);
    const model = showModel && stats.model;
    const days = L(
      `AI 陪我走过 ${stats.days} 天`,
      window.YearLocale.msg`${stats.days} ${stats.days === 1 ? window.YearLocale.msg('day') : window.YearLocale.msg('days')} with AI`,
      `AIと過ごした${stats.days}日間`,
    );
    const nights = L(
      `${stats.nights} 个夜晚`,
      window.YearLocale.msg`${stats.nights} late ${stats.nights === 1 ? window.YearLocale.msg('night') : window.YearLocale.msg('nights')}`,
      `夜の利用は${stats.nights}日`,
    );
    if (portrait) {
      background(1275, 0.6);
      fade(0, 0, 1120, 0, [
        [0, ink + 'eb'],
        [0.36, ink + 'c2'],
        [0.62, ink + '45'],
        [1, ink + '17'],
      ]);
      fade(0, 680, 0, 1264, [
        [0, ink + '00'],
        [0.67, ink + 'bd'],
        [1, ink],
      ]);
      const cx = 869,
        bottom = heat ? 1100 : 1180;
      const scale = Math.min(648 / portrait.width, (bottom - 66) / portrait.height);
      const w = portrait.width * scale,
        h = portrait.height * scale;
      const cy = 64 + (bottom - 64) * 0.49;
      const halo = c.createRadialGradient(cx, cy, 5, cx, cy, 475);
      halo.addColorStop(0, '#ffe2a481');
      halo.addColorStop(1, '#c4e0ff00');
      c.fillStyle = halo;
      c.fillRect(0, 0, 1200, 1220);
      c.strokeStyle = '#ffdf9952';
      c.lineWidth = 2;
      c.beginPath();
      c.ellipse(cx, cy, 355, 498, 0.32, 0, Math.PI * 2);
      c.stroke();
      c.save();
      c.setLineDash([2, 13]);
      c.lineCap = 'round';
      c.lineWidth = 3;
      c.strokeStyle = '#ffe8beab';
      c.beginPath();
      c.ellipse(cx, cy, 378, 519, 0.32, 0, Math.PI * 2);
      c.stroke();
      c.restore();
      star(627, 176, 24, gold);
      star(563, 212, 10, white);
      star(1140, 917, 22, gold);
      c.save();
      c.shadowColor = '#00091abb';
      c.shadowBlur = 42;
      c.shadowOffsetY = 18;
      c.drawImage(portrait, cx - w / 2, cy - h / 2, w, h);
      c.restore();
      const heading = L('和 AI 走过的', 'Days & nights', 'AIと歩んだ');
      text(heading, 68, 316, `bold ${L(81, 67, 81)}px ` + serif, white, 475);
      text(L('那些日夜', 'with AI', 'この一年'), 68, 460, 'bold 104px ' + serif, white, 465);
      route(80, 553, 310);
      text(total, 61, 718, 'italic 133px Georgia, ' + serif, gold, 465, 'ltr');
      text('Tokens', 76, 792, 'italic 55px Georgia', gold, 418);
      text(days, 75, 887, 'bold 44px ' + sans, white, 465);
      if (night) text(nights, 75, 960, '39px ' + sans, white, 465);
      if (model) {
        text(modelLabel, 76, night ? 1034 : 990, '30px ' + sans, mist, 461);
        const y = night ? 1085 : 1043;
        if (modelIcon) c.drawImage(modelIcon, 75, y - 32, 38, 38);
        text(model, modelIcon ? 124 : 74, y, 'bold 38px ' + sans, white, modelIcon ? 416 : 466);
      }
      text(credit(portraitId), 75, heat ? 1138 : 1236, '23px ' + sans, '#c4d1e0', 1030);
    } else {
      background(1024, 0.87);
      fade(0, 466, 0, 915, [
        [0, ink + '00'],
        [0.66, ink + 'ca'],
        [1, ink],
      ]);
      fade(0, 0, 0, 198, [
        [0, ink + '69'],
        [1, ink + '00'],
      ]);
      const offset = (heat ? 0 : 47) + (model ? 0 : 32);
      const heading = L('和 AI 走过的那些日夜', 'Days & nights with AI', 'AIと歩んだこの一年');
      route(81, 658 + offset, 358);
      text(heading, 70, 762 + offset, 'bold 76px ' + serif);
      const tw = text(total, 60, 943 + offset, 'italic 152px Georgia, ' + serif, gold, 787, 'ltr');
      text('Tokens', 91 + tw, 941 + offset, 'italic 56px Georgia', gold, 232);
      text(days + (night ? L('，', ' · ', '　') + nights : ''), 77, 1045 + offset, '44px ' + sans);
      if (model) {
        if (modelIcon) c.drawImage(modelIcon, 77, 1083 + offset, 38, 38);
        text(modelLabel + '    ' + model, modelIcon ? 128 : 77, 1115 + offset, '37px ' + sans, mist, 985);
      }
    }
    star(91, 86, 21, gold);
    text('ModelCost  /  TOKEN YEAR 2026', 128, 99, 'bold 28px Georgia', gold, 480);
    if (stats.demo) text(L('示例数据  ·  SAMPLE', 'SAMPLE DATA', 'サンプルデータ'), 77, 159, 'bold 30px ' + sans);
    if (heat) {
      const max = Math.max(1, ...Object.values(stats.dates));
      for (let i = 0; i < 365; i++) {
        const day = new Date(Date.UTC(2026, 0, i + 1)).toISOString().slice(0, 10);
        const n = stats.dates[day] || 0;
        c.globalAlpha = n ? 0.33 + 0.67 * Math.sqrt(n / max) : 0.13;
        c.fillStyle = n ? '#ffd080' : mist;
        c.fillRect(76 + Math.floor((i + 3) / 7) * 20, 1156 + ((i + 3) % 7) * 15, 15, 12);
      }
      c.globalAlpha = 1;
    }
    ticket();
    c.restore();
  }

  window.openShareCard = function ({
    modal,
    panel,
    asset,
    galleryItems,
    fmt,
    boardOrigin,
    unpublished,
    initialPortrait,
    sharePortrait,
    characterCard,
    stats,
  }) {
    const pending = unpublished
      ? L('预览地址 {host} 尚未上线', '{host} is not live yet.', '{host} はまだ公開されていません。')
          .replace('{host}', new URL(boardOrigin).hostname)
      : '';
    modal(
      L('分享给微信好友', 'Share on WeChat', 'WeChatで友だちにシェア'),
      `
      <div class="shareGrid">
        <canvas id="poster" width="1200" height="1600" aria-label="${L('微信分享卡预览', 'WeChat card preview', 'WeChat用カードのプレビュー')}"></canvas>
        <div class="shareSetup">
          <div class="shareTabs" role="group" aria-label="${L('卡片样式', 'Card style', 'カードのデザイン')}">
            <button id="landscapeCard" aria-pressed="${!characterCard}">${L('月夜列车卡', 'Moonlit train', '月夜の列車')}</button>
            <button id="characterCard" aria-pressed="${characterCard}">${L('AI 伙伴卡', 'AI companion', 'AIパートナー')}</button>
          </div>
          <div class="shareCast" ${characterCard ? '' : 'hidden'}>
            <button type="button" aria-label="${L('上一位 AI 伙伴', 'Previous AI companion', '前のAIパートナー')}" id="castPrev">‹</button>
            <select id="portraitChoice" aria-label="${L('选择经典 AI 娘立绘', 'Choose a character', 'キャラクターを選択')}">${galleryItems.map(([, label], i) => `<option value="${i}" ${i === initialPortrait ? 'selected' : ''}>${label}</option>`).join('')}</select>
            <button type="button" aria-label="${L('下一位 AI 伙伴', 'Next AI companion', '次のAIパートナー')}" id="castNext">›</button>
          </div>
          <p class="fine" id="cardNote"></p>
          <h3>${L('还想分享什么？', 'What else would you like to share?', 'ほかに何を載せますか？')}</h3>
          <div class="shareChecks">
            ${stats.model ? `<label><input type="checkbox" id="withModel">${modelLabel}</label>` : ''}
            <label><input type="checkbox" id="withNights">${L('活跃夜晚', 'Late nights', '夜の利用日数')}</label>
            <label><input type="checkbox" id="withDates">${L('全年热力图', 'Yearly heatmap', 'ヒートマップ')}</label>
          </div>
          <div class="inviteInfo"><b>${L('扫码打开年报生成页', 'Scan to create your own report', 'スキャンして年間レポートの作成ページへ')}</b>
          <span>${L('二维码里只有公开网址，不含个人数据。', 'The QR code contains only the public URL, with no personal data.', 'QRコードは公開URLのみで、個人データは含みません。')}</span>
          ${pending ? `<span class="pendingSite">${pending}</span>` : ''}</div>
          <div class="actions"><button class="primary" id="copyPoster" disabled>${L('复制图片', 'Copy image', '画像をコピー')}</button>
          <button class="textbtn" id="savePoster" disabled>${L('保存 PNG', 'Save PNG', 'PNGで保存')}</button></div>
          <p class="fine shareResult" role="status" id="copyStatus"></p>
        </div>
      </div>`,
      'share',
    );
    const $ = (s) => panel.querySelector(s);
    const canvas = $('#poster'),
      copy = $('#copyPoster'),
      save = $('#savePoster'),
      status = $('#copyStatus');
    const ctx = canvas.getContext('2d'),
      picker = $('#portraitChoice'),
      cast = $('.shareCast');
    const train = $('#landscapeCard'),
      partner = $('#characterCard'),
      note = $('#cardNote');
    if (!ctx) {
      status.textContent = L(
        '当前浏览器无法绘制分享卡。请用新版 Chrome 或 Edge 打开年报。',
        'This browser can’t draw the card. Open the report in a recent version of Chrome or Edge.',
        'このブラウザではカードを作成できません。最新版のChromeかEdgeで開いてください。',
      );
      return;
    }
    const images = new Map();
    const qr = inviteCode(boardOrigin);
    let revision = 0,
      illustrated = characterCard;
    function load(key, src) {
      if (!src) return Promise.reject(new Error('Missing artwork: ' + key));
      if (!images.has(key)) {
        const i = new Image();
        i.src = src;
        images.set(
          key,
          i
            .decode()
            .then(() => i)
            .catch((e) => {
              images.delete(key);
              throw e;
            }),
        );
      }
      return images.get(key);
    }
    // Selecting another character while an image is decoding must invalidate the old export.
    async function refresh() {
      const token = ++revision;
      const current = () => canvas.isConnected && revision === token;
      train.setAttribute('aria-pressed', String(!illustrated));
      partner.setAttribute('aria-pressed', String(illustrated));
      cast.hidden = !illustrated;
      note.textContent = !illustrated
        ? L(
            '默认展示用量和活跃天数。选「AI 伙伴卡」可加立绘。',
            'Your card shows tokens and active days. Choose AI companion to add a character.',
            'トークン数と利用日数を表示します。「AIパートナー」でキャラクターを追加できます。',
          )
        : stats.model
          ? L(
              '立绘可自由搭配，只有勾选年度模型才会显示型号。',
              'Pick any character. Check “Top model” to show the model name.',
              '好きなキャラクターを選べます。「トップモデル」にチェックするとモデル名が表示されます。',
            )
          : L(
              '选择喜欢的立绘作为装饰，卡片不显示模型名称。',
              'Pick any character. The card won’t show a model name.',
              '好きなキャラクターを選べます。モデル名は表示されません。',
            );
      copy.disabled = save.disabled = true;
      canvas.png = null;
      status.textContent = L('正在生成图片…', 'Creating image…', '画像を作成中…');
      const [portraitId, label, sceneId] = galleryItems[picker.selectedIndex];
      const settings = {
        stats,
        fmt,
        qr,
        host: new URL(boardOrigin).hostname,
        portraitId,
        showModel: $('#withModel')?.checked,
        night: $('#withNights').checked,
        heat: $('#withDates').checked,
      };
      try {
        const svg = settings.showModel && stats.modelFamily && window.ModelReel?.mark(stats.modelFamily);
        const image = svg && svg.replaceAll('currentColor', gold).replaceAll('1em', '64');
        const backdrop = illustrated ? sceneId : 'cover';
        const key = 'portrait-' + portraitId;
        const source = illustrated && sharePortrait(key);
        const [scene, portrait, modelIcon] = await Promise.all([
          load(backdrop, asset(backdrop)),
          illustrated ? load(key, source) : null,
          image ? load('model-icon', 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(image)).catch(() => null) : null,
        ]);
        if (!current()) return;
        render(ctx, { ...settings, scene, portrait, modelIcon });
        const subject = portrait ? label : L('月夜列车', 'Moonlit train', '月夜の列車');
        canvas.setAttribute('aria-label', subject + ' · ' + L('微信分享卡', 'WeChat card', 'WeChat用カード'));
        const png = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
        if (!current()) return;
        if (!png) throw Error('PNG');
        canvas.png = png;
        copy.disabled = save.disabled = false;
        status.textContent = L(
          '复制后，在电脑微信聊天窗口按 Ctrl + V 粘贴。',
          'Copy the image, then paste it into WeChat on your computer.',
          'コピー後、PC版WeChatのチャットに貼り付けてください。',
        );
      } catch {
        if (current()) {
          ctx.clearRect(0, 0, 1200, 1600);
          status.textContent = L(
            '卡片生成失败，请重新选择样式或立绘。',
            'Couldn’t create the card. Try a different style or character.',
            'カードを作成できませんでした。デザインかキャラクターを選び直してください。',
          );
        }
      }
    }
    train.onclick = () => {
      illustrated = false;
      refresh();
    };
    partner.onclick = () => {
      illustrated = true;
      refresh();
    };
    function move(step) {
      picker.selectedIndex = (picker.selectedIndex + step + galleryItems.length) % galleryItems.length;
      refresh();
    }
    $('#castPrev').onclick = () => move(-1);
    $('#castNext').onclick = () => move(1);
    picker.onchange = refresh;
    for (const field of panel.querySelectorAll('.shareChecks input')) field.onchange = refresh;
    save.onclick = () => {
      if (!canvas.png) return;
      const link = document.createElement('a');
      link.download = illustrated
        ? 'Token-Year-2026-' + galleryItems[picker.selectedIndex][0] + '.png'
        : 'Token-Year-2026.png';
      link.href = URL.createObjectURL(canvas.png);
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 30000);
      status.textContent = L(
        '已生成 PNG，拖进微信聊天窗口即可发送。',
        'PNG ready. Drag it into a WeChat conversation to send it.',
        'PNGを作成しました。WeChatのチャットにドラッグして送信できます。',
      );
    };
    copy.onclick = async () => {
      const png = canvas.png;
      if (!png) return;
      try {
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': png })]);
        if (canvas.png === png)
          status.textContent = L(
            '图片已复制。在微信聊天窗口中粘贴即可。',
            'Image copied. Paste it into a WeChat conversation.',
            '画像をコピーしました。WeChatのチャットに貼り付けてください。',
          );
      } catch {
        if (canvas.png === png)
          status.textContent = L(
            '浏览器未允许复制图片。请保存 PNG 后拖入微信。',
            'Your browser blocked copying. Save the PNG and drag it into WeChat.',
            'ブラウザでコピーが許可されていません。PNGで保存してWeChatにドラッグしてください。',
          );
      }
    };
    refresh();
  };
})();
