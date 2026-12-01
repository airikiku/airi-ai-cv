(() => {
  const root = document.getElementById('content-intelligence-hub');
  if (!root) return;

  const asset = 'assets/content-hub/feature/';
  const previewAsset = 'assets/content-hub/preview/';
  const data = {
    ja: {
      search: {title:'アカウントの規模を超えて、注目すべき企画を探す。',description:'検索結果から再生数と登録者数などを比較し、規模の小さなチャンネルで伸びた動画も見つけます。気になる動画はライブラリに保存し、後から詳しく調べられます。',image:'search-analysis.png',alt:'Bilibiliの検索結果を分析し、再生数と登録者数を比べる画面',caption:'検索結果を比較し、動画をライブラリへ保存。'},
      channel: {title:'競合チャンネルの投稿リズムと動画構成をつかむ。',description:'登録したチャンネルの週ごとの投稿頻度、長尺動画とShortsの比率、動画の長さをまとめて確認。どの形式やテーマがチャンネル内で伸びているかを比較します。',images:[{image:'channel-analysis-a.png',alt:'競合チャンネルの投稿頻度、動画尺、ヒット動画を表示する画面',caption:'投稿リズム、動画尺、ヒット傾向を確認。'},{image:'channel-analysis-b.png',alt:'別の競合チャンネルの投稿頻度、動画尺、ヒット動画を表示する画面',caption:'別のチャンネルでも同じ指標で比較。'}]},
      followers: {title:'登録者と再生数の変化を、日ごとに追う。',description:'競合チャンネルの登録者数と再生数の推移を記録し、伸びた時期を動画や投稿の動きと照らし合わせます。単発の変化と継続的な成長を見分けるための手がかりにします。',image:'follower-tracking.png',alt:'登録者数と再生数の日別推移を表示する画面',caption:'登録者数・再生数の推移を同じ画面で確認。'},
      comments: {title:'コメントから、視聴者の関心や不満を読む。',description:'動画に寄せられたコメントを収集し、AIで評価傾向と話題を整理。個々の発言を読み返せる形を保ちながら、企画やプロダクト改善の仮説づくりに役立てます。',image:'comment-analysis.png',alt:'コメントの評価傾向と主な話題をAIで整理した画面',caption:'コメントの評価傾向と話題を整理。'},
      video: {title:'一本の動画を、チャンネルの通常水準と比べる。',description:'再生数や反応率に加えて、チャンネル内の再生中央値との比、登録者数に対する再生数、チャンネル内順位を確認。絶対的な再生数だけでは見えにくい成果を読み取ります。',image:'video-analysis.png',alt:'動画の再生数、反応率、チャンネル中央値比、登録者比を表示する画面',caption:'動画単体をチャンネル内の基準と比較。'},
      compare: {title:'同じテーマを、プラットフォームごとの基準で比べる。',description:'規模の違うチャンネルの同一テーマの動画を並べ、再生数の絶対値だけでなく、それぞれのチャンネル内での相対的な伸びと公開後の推移を確認します。',image:'cross-platform.png',alt:'同じテーマのYouTube動画とBilibili動画を並べて相対評価する画面',caption:'YouTubeとBilibiliの動画を、それぞれの基準で比較。'}
    },
    en: {
      search: {title:'Find promising ideas beyond channel size.',description:'Compare views, subscribers, and other available signals in search results to spot videos that outperform on smaller channels. Save relevant videos to the library for closer review.',image:'search-analysis.png',alt:'Bilibili search analysis comparing views and subscriber counts',caption:'Compare search results and save videos to the library.'},
      channel: {title:'Understand competitors’ publishing rhythm and formats.',description:'Review a channel’s weekly publishing frequency, mix of long videos and Shorts, and video lengths. Compare which formats and topics perform well within that channel.',images:[{image:'channel-analysis-a.png',alt:'Competitor channel analysis showing publishing rhythm, video lengths, and high-performing videos',caption:'Review publishing rhythm, video length, and stronger performers.'},{image:'channel-analysis-b.png',alt:'A second competitor channel shown with the same comparison metrics',caption:'Compare another channel using the same metrics.'}]},
      followers: {title:'Track changes in subscribers and views over time.',description:'Record daily subscriber and view trends for competitor channels, then compare periods of growth with their videos and publishing activity. This provides clues about spikes and sustained growth.',image:'follower-tracking.png',alt:'Daily trends for a channel’s subscriber and view counts',caption:'See subscriber and view trends together.'},
      comments: {title:'Read audience interests and frustrations in comments.',description:'Collect video comments and use AI to organize sentiment and discussion topics. Keep the underlying comments available for review while developing content and product hypotheses.',image:'comment-analysis.png',alt:'AI analysis of comment sentiment and discussion topics',caption:'Organize comment sentiment and discussion topics.'},
      video: {title:'Measure one video against its channel’s usual performance.',description:'Alongside views and engagement, review views relative to the channel median, views relative to subscribers, and the video’s rank within the channel. This adds context that absolute views alone cannot show.',image:'video-analysis.png',alt:'Video analysis showing views, engagement, channel median comparison, and subscriber ratio',caption:'Compare an individual video with its channel baseline.'},
      compare: {title:'Compare the same topic using each platform’s baseline.',description:'Place videos on the same topic side by side across channels of different sizes. Compare performance relative to each channel’s usual level and how views develop after publication.',image:'cross-platform.png',alt:'Side-by-side relative comparison of YouTube and Bilibili videos on the same topic',caption:'Compare YouTube and Bilibili videos in context.'}
    }
  };
  const features = data[document.documentElement.lang === 'en' ? 'en' : 'ja'];
  const tabs = [...root.querySelectorAll('[data-tab]')];
  const title = root.querySelector('#feature-title');
  const description = root.querySelector('#feature-description');
  const counter = root.querySelector('#feature-counter');
  const image = root.querySelector('#feature-image');
  const caption = root.querySelector('#feature-caption');
  const switcher = root.querySelector('#example-switch');
  const dialog = root.querySelector('#image-dialog');
  let current = 'search';
  let example = 0;
  const previewSrc = filename => previewAsset + filename.replace(/\.png$/, '.jpg');
  const preloads = [];

  const observer = new IntersectionObserver((entries) => {
    if (!entries.some(entry => entry.isIntersecting)) return;
    observer.disconnect();
    for (const feature of Object.values(features)) {
      for (const screenshot of feature.images || [feature]) {
        const preload = new Image();
        preload.src = previewSrc(screenshot.image);
        preloads.push(preload);
      }
    }
  }, {rootMargin:'1200px'});
  observer.observe(root);

  function render() {
    const feature = features[current];
    const shown = feature.images ? feature.images[example] : feature;
    title.textContent = feature.title;
    description.textContent = feature.description;
    counter.textContent = `${tabs.findIndex(tab => tab.dataset.tab === current) + 1} / ${tabs.length}`;
    image.src = previewSrc(shown.image);
    image.alt = shown.alt;
    caption.textContent = shown.caption;
    switcher.classList.toggle('visible', Boolean(feature.images));
    switcher.querySelectorAll('button').forEach(button => button.setAttribute('aria-pressed', String(Number(button.dataset.example) === example)));
    tabs.forEach(tab => tab.setAttribute('aria-selected', String(tab.dataset.tab === current)));
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => { current = tab.dataset.tab; example = 0; render(); });
    tab.addEventListener('keydown', event => {
      if (!['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(event.key)) return;
      event.preventDefault();
      const direction = event.key === 'ArrowRight' || event.key === 'ArrowDown' ? 1 : -1;
      const next = tabs[(index + direction + tabs.length) % tabs.length];
      next.focus();
      next.click();
    });
  });
  switcher.querySelectorAll('button').forEach(button => button.addEventListener('click', () => { example = Number(button.dataset.example); render(); }));
  function openDialog() {
    root.querySelector('#dialog-title').textContent = features[current].title;
    const expanded = root.querySelector('#dialog-image');
    const feature = features[current];
    const shown = feature.images ? feature.images[example] : feature;
    expanded.src = asset + shown.image;
    expanded.alt = image.alt;
    dialog.showModal();
  }
  root.querySelector('#open-image').addEventListener('click', openDialog);
  root.querySelector('#image-button').addEventListener('click', openDialog);
  root.querySelector('#close-image').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  render();
})();
