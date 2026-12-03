// グラドル福引: 文言とデータ。ブラウザでも node でも読める（globalThis.GG_DATA）
// グラドルは実在。カードの中身は本人の X の公式ポストの埋め込み
;(function (root) {
  // 玉はどれもカード（ハズレのティッシュは無し・2026-12-03 本人）。玉の色 = その人の色
  const PRINTS = [
    { k: 'card', ball: '#e8577d', rim: '#a3304f', p: 100, ja: 'カード', en: 'Card', bj: '色つき', be: 'Colored' },
  ]
  // グラドル（実在）。本人（菊地姫奈さんだけ写真集の公式）の X の公式ポストを埋め込む。写真・動画はこちらに置かない
  // 投稿は本人が写った水着・ランジェリーのグラビア写真（2026-12-03 本人「これは絶対」）。全員20歳以上（Wikipedia の生年月日で確認・2026-12-03）。スリーサイズ（bwh）とカップは Wikipedia の人物の表（2026-12-03 時点）。青山ひかるは講談社の写真集の紹介と記事、無い人は空（画面は「非公表」）。取り下げの依頼が来たらこの表から外す
  const IDOLS = [
    { id: 'hina', c: '#30ce5e', ja: '菊地姫奈', en: 'Hina Kikuchi', h: 'hina_third', post: '1901410448786010217', bwh: '86/57/83', cup: 'H', by: 'book' },
    { id: 'runa', c: '#8c30ce', ja: '豊田ルナ', en: 'Runa Toyoda', h: 'Runa_Toyoda0717', post: '2062883575108911319', bwh: '91/61/96', cup: '' },
    { id: 'enako', c: '#30b4ce', ja: 'えなこ', en: 'Enako', h: 'enako_cos', post: '2086762256730394764', bwh: '86/59/85', cup: 'F' },
    { id: 'hikaru', c: '#ce3085', ja: '青山ひかる', en: 'Hikaru Aoyama', h: 'hikaru06kon', post: '2104166563968594249', bwh: '95/59/90', cup: 'I' },
    { id: 'fumina', c: '#ce6530', ja: '鈴木ふみ奈', en: 'Fumina Suzuki', h: 'suzukifumina', post: '2126590275002982798', bwh: '96/60/93', cup: 'I' },
    { id: 'sayaka', c: '#30ce93', ja: '都丸紗也華', en: 'Sayaka Tomaru', h: 'tmr_syk_', post: '1745754880088887573', bwh: '88/60/84', cup: 'F' },
    { id: 'yuno', c: '#c130ce', ja: '大原優乃', en: 'Yuno Ohara', h: 'Yuno__official', post: '1599371028006076416', bwh: '', cup: 'F' },
    { id: 'nana', c: '#adce30', ja: '浅川梨奈', en: 'Nana Asakawa', h: 'ASAKAWA_NANA__7', post: '1533320041420439553', bwh: '', cup: '' },
    { id: 'momoka', c: '#307fce', ja: '石田桃香', en: 'Momoka Ishida', h: 'ishidamomoka', post: '1338798218482647040', bwh: '88/63/96', cup: 'F' },
    { id: 'rioy', c: '#ce3051', ja: '吉田莉桜', en: 'Rio Yoshida', h: 'r5i6o7', post: '1493509968162557952', bwh: '', cup: '' },
    { id: 'rina', c: '#30ce3d', ja: '橋本梨菜', en: 'Rina Hashimoto', h: 'rinasketch', post: '1577292084234817536', bwh: '89/59/88', cup: 'G' },
    { id: 'minori', c: '#ce9a30', ja: '犬童美乃梨', en: 'Minori Inudo', h: 'minorin565656', post: '1566344791092121600', bwh: '88/59/84', cup: 'G' },
    { id: 'asuka', c: '#30cec8', ja: '岸明日香', en: 'Asuka Kishi', h: 'asupons02', post: '1544141049487978496', bwh: '92/58/88', cup: 'H' },
    { id: 'risa', c: '#ce30a6', ja: '雪平莉左', en: 'Risa Yukihira', h: 'risa_yukihira', post: '1544547988449550336', bwh: '88/57/87', cup: 'F' },
    { id: 'nitori', c: '#78ce30', ja: '似鳥沙也加', en: 'Sayaka Nitori', h: 'nitori_sayaka', post: '1700101661254193404', bwh: '88/58/88', cup: 'G' },
    { id: 'nashiko', c: '#304ace', ja: '桃月なしこ', en: 'Nashiko Momotsuki', h: 'nashiko_cos', post: '2076506850888188253', bwh: '84/60/87', cup: 'F' },
    { id: 'kanami', c: '#ce4430', ja: '高崎かなみ', en: 'Kanami Takasaki', h: 'Kanami_Takasaki', post: '1661348480932282370', bwh: '82/58/80', cup: 'E' },
    { id: 'nanase', c: '#30ce72', ja: '七瀬なな', en: 'Nana Nanase', h: 'nna_nanase', post: '2122845363308818715', bwh: '90/58/88', cup: '' },
    { id: 'airi', c: '#a030ce', ja: '清水あいり', en: 'Airi Shimizu', h: 'airishimizu', post: '2046907260769902620', bwh: '90/58/85', cup: 'H' },
    { id: 'ayana', c: '#cece30', ja: '西永彩奈', en: 'Ayana Nishinaga', h: 'nishinagaayana', post: '1727824406859370957', bwh: '79/57/87', cup: 'A' },
    { id: 'nanoka', c: '#309fce', ja: '菜乃花', en: 'Nanoka', h: 'nnk_77', post: '1664786113649672194', bwh: '90/58/86', cup: 'I' },
    { id: 'kuriemi', c: '#ce3071', ja: 'くりえみ', en: 'Kuriemi', h: 'kurita__emi', post: '1883434346704724344', bwh: '86/56/82', cup: 'E' },
    { id: 'yuuna', c: '#43ce30', ja: '池田ゆうな', en: 'Yuuna Ikeda', h: 'yuuna_ikeda', post: '1544315434949918721', bwh: '90/62/86', cup: 'H' },
    { id: 'kei', c: '#4b30ce', ja: '風吹ケイ', en: 'Kei Fubuki', h: 'kei_fubuki_', post: '1681952926154235905', bwh: '105/63/95', cup: 'J' },
    { id: 'takara', c: '#ce7930', ja: '鈴木聖', en: 'Takara Suzuki', h: 'takara_suzuki', post: '1589867797110476800', bwh: '87/57/88', cup: 'G' },
    { id: 'toomi', c: '#30cea7', ja: '十味', en: 'Toomi', h: 'toomi_nico', post: '2046725669602898266', bwh: '', cup: '' },
    { id: 'yurina', c: '#ce30c7', ja: '柳ゆり菜', en: 'Yurina Yanagi', h: 'Yngyrn0419', post: '1459068963942383616', bwh: '86/59/85', cup: 'E' },
    { id: 'aika', c: '#8a5a2b', ja: '沢口愛華', en: 'Aika Sawaguchi', h: 'sawa_aika827', post: '2099835425628271077', bwh: '88/60/85', cup: 'F' },
    { id: 'rio', c: '#2b6f8a', ja: '寺本莉緒', en: 'Rio Teramoto', h: 'teramoto_rio', post: '2030935420675207533', bwh: '88/60/88', cup: 'G' },
    // 白濱美兎さんは X の投稿がセンシティブ扱いでログインなしの埋め込みが出ないので、本人の Instagram の公式の埋め込み（ig = 投稿のコード・2026-11-28 の投稿）
    { id: 'miu', c: '#4f7a2b', ja: '白濱美兎', en: 'Miu Shirahama', h: 'shirahama_miu', ig: 'DgRJQ34HwOv', bwh: '93/63/91', cup: 'G' },
    { id: 'ai', c: '#8a2b6a', ja: '篠崎愛', en: 'Ai Shinozaki', h: 'shinozakiai_226', post: '1957660741244490151', bwh: '87/60/88', cup: '' },
  ]
  // 係のおばちゃんのひとこと
  const STAFF = {
    hi: ['はい、券1枚ね。ぐるっと回してや', 'どうぞ〜。ハンドル持って、ぐるぐるね', 'はいはい、回して回して'],
    spin: ['そうそう、その調子', 'ええ音してるわ〜', 'もうちょい回してや'],
    tissue: ['はい、ティッシュね。鼻かみ放題やで', '白はティッシュ。また来てな', 'ティッシュも大事な景品やで'],
    card: ['はい、カード1枚ね', 'おめでとうさん！', 'カードやで。大事にしてな'],
    double: ['……今、2個出たね？', 'ちょっと、2個出てるやん', 'あら、2個転がってきたわ'],
    caught: ['1回1個やで。券1枚もらっとくね', '勢いつけすぎ！券1枚没収ね', 'ズルはあかん。券1枚ね'],
    pass: ['……今日は見んかったことにしとくわ', 'まあええわ。2個とも持ってき', '……内緒やで'],
    slow: ['もうちょい回してや', 'まだ出えへんよ〜'],
    out: ['券、もう無いね。また来てな', 'おしまい！ええの出た？'],
  }
  const STAFF_EN = {
    hi: ['One ticket. Give it a good spin', 'Hold the handle and turn it round and round', 'Go on, spin it'],
    spin: ['That is it, keep going', 'Nice rattle', 'A bit more'],
    tissue: ['White means tissues. Blow your nose all you like', 'White is tissues. Come again', 'Tissues are a prize too'],
    card: ['One card for you', 'Congratulations!', 'A card. Take good care of it'],
    double: ['…Did two balls just come out?', 'Hey, that is two balls', 'Oh my, two of them rolled out'],
    caught: ['One ball per ticket. I am taking a ticket', 'Too much spin! One ticket confiscated', 'No cheating. One ticket, please'],
    pass: ['…I did not see anything today', 'Fine. Keep both', '…Our little secret'],
    slow: ['Spin a bit more', 'Nothing yet'],
    out: ['No tickets left. Come again', 'All done! Get anything good?'],
  }
  const UI = {
    ja: {
      t1: 'グラドル', t2: '福引', sub: 'ガラポンを回して、グラドルのカードを集める。', start: '福引をひく', zukan: '図鑑', howto: '遊び方', close: 'とじる', load: '玉を数えています',
      how: ['ガラポンのハンドルを、指で円を描いて回す', '1周半ほど回すと赤玉が1つ出る。玉はどれもグラドルのカード。誰が出るかはめくるまで分からない', '勢いよく回すと、玉が2個出ることがある。係の人に見つからなければ2枚もらえる。見つかると券を1枚没収', '券は10枚'],
      note: 'カードの写真・動画は、ご本人の X・Instagram の公式の投稿を埋め込んで表示しています。',
      takedown: '掲載中のご本人・関係者の方で取り下げをご希望の場合は、X（@ktomo_dev）の DM へご連絡ください。すぐに外します。', viewPost: 'X で見る', viewIg: 'Instagram で見る', follow: 'フォローする', loadingPost: 'ポストを読み込み中', failPost: 'ポストを表示できませんでした', bookBy: '写真集の公式アカウント', tickets: '券', next: '次を回す', toEnd: '結果を見る', newTag: 'NEW',
      endTitle: '本日の福引', again: 'もう一回', other: '他のバカゲーも遊ぶ', tissueN: 'ポケットティッシュ ×{n}', none: 'カードは出ませんでした',
      got: '{a}人中 {b}人', age: '{n}歳', fromL: '出身', skL: '特技', locked: '？？？', back: '戻る', cupF: '{c}カップ', noSize: 'スリーサイズ非公表', noSizeS: '非公表', atari: '大当たり〜！',
      share: 'グラドル福引で{r}のカードを引いた。', shareNone: 'グラドル福引でティッシュを{n}個もらった。', tissueName: 'ポケットティッシュ', tissueAd: '駅前商店街 夏の大売り出し',
      spinHint: 'ぐるぐる回す', rates: '玉の色',
    },
    en: {
      t1: 'Gravure Idol', t2: 'Lottery', sub: 'Spin the lottery drum with your finger and collect gravure idol cards.', start: 'Draw', zukan: 'Album', howto: 'How to play', close: 'Close', load: 'Counting the balls',
      how: ['Turn the handle of the lottery drum round and round with your finger', 'About one and a half turns drops a red ball. Every ball is an idol card. You will not know who until it flips', 'Spin hard and two balls may drop. If the staff does not notice, you get both. If she does, she takes a ticket', 'You have 10 tickets'],
      note: 'Photos and videos are official X and Instagram posts by the idols themselves, shown with the official embeds.',
      takedown: 'If you are featured here (or represent someone who is) and want to be removed, DM @ktomo_dev on X. We will remove it right away.', viewPost: 'View on X', viewIg: 'View on Instagram', follow: 'Follow', loadingPost: 'Loading post', failPost: 'Could not show the post', bookBy: 'Official photobook account', tickets: 'Tickets', next: 'Spin again', toEnd: 'See results', newTag: 'NEW',
      endTitle: 'Today\'s draw', again: 'Play again', other: 'More silly games', tissueN: 'Pocket tissues x{n}', none: 'No cards this time',
      got: '{b} of {a}', age: 'Age {n}', fromL: 'From', skL: 'Skill', locked: '???', back: 'Back', cupF: '{c} cup', noSize: 'Measurements not public', noSizeS: 'Not public', atari: 'Winner!',
      share: 'I pulled a card of {r} in the Gravure Idol Lottery.', shareNone: 'I got {n} packs of tissues in the Gravure Idol Lottery.', tissueName: 'Pocket tissues', tissueAd: 'Station Street Summer Sale',
      spinHint: 'Spin it', rates: 'Ball colors',
    },
  }
  root.GG_DATA = { PRINTS, IDOLS, STAFF, STAFF_EN, UI, TICKETS: 10 }
})(typeof window !== 'undefined' ? window : globalThis)
