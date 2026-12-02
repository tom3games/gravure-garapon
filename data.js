// グラドル福引: 文言とデータ。ブラウザでも node でも読める（globalThis.GG_DATA）
// 登場するグラドルは全員架空の人物（20歳以上の設定）
;(function (root) {
  // 玉の色 = カードの刷り。p は出る割合（%）。白はハズレでポケットティッシュ
  const PRINTS = [
    { k: 'tissue', ball: '#f3efe6', rim: '#c9c2b2', p: 30, ja: 'ハズレ', en: 'Miss', bj: '白', be: 'White' },
    { k: 'n', ball: '#3f9b5a', rim: '#2b6e3f', p: 40, ja: 'ノーマル', en: 'Normal', bj: '緑', be: 'Green' },
    { k: 'holo', ball: '#2f6fd0', rim: '#1f4c94', p: 20, ja: 'ホロ', en: 'Holo', bj: '青', be: 'Blue' },
    { k: 'sign', ball: '#d6333a', rim: '#952127', p: 8, ja: '直筆サイン', en: 'Signed', bj: '赤', be: 'Red' },
    { k: 'gold', ball: '#e2b52c', rim: '#9c7a12', p: 2, ja: '金箔', en: 'Gold foil', bj: '金', be: 'Gold' },
  ]
  // グラドル（架空）。q はカードのひとこと
  const IDOLS = [
    { id: 'i01', ja: '汐見なぎさ', en: 'Nagisa Shiomi', age: 24, from: '神奈川', fromEn: 'Kanagawa', sk: '素潜りでウニを数える', skEn: 'Counting sea urchins while free diving', q: 'ウニは数えるだけです。食べません', qEn: 'I only count the sea urchins. I do not eat them.' },
    { id: 'i02', ja: '夏凪りこ', en: 'Riko Natsunagi', age: 26, from: '大阪', fromEn: 'Osaka', sk: '確定申告を2月に出す', skEn: 'Filing taxes in February', q: '領収書は日付順に貼ります', qEn: 'I sort my receipts by date.' },
    { id: 'i03', ja: '南条ひまり', en: 'Himari Nanjo', age: 22, from: '宮崎', fromEn: 'Miyazaki', sk: '早口言葉（3回目で噛む）', skEn: 'Tongue twisters (fails on the third try)', q: 'なまむぎなまごめなまたまご……ま', qEn: 'She sells seashells by the sea… sore.' },
    { id: 'i04', ja: '湯島しずく', en: 'Shizuku Yushima', age: 28, from: '群馬', fromEn: 'Gunma', sk: '水風呂に5分', skEn: 'Five minutes in a cold bath', q: 'ととのうまで帰りません', qEn: 'I am not leaving until I feel reset.' },
    { id: 'i05', ja: '星宮まひろ', en: 'Mahiro Hoshimiya', age: 25, from: '東京', fromEn: 'Tokyo', sk: '腕相撲（いまのところ全勝）', skEn: 'Arm wrestling (undefeated so far)', q: '握手会は、握力を抑えてます', qEn: 'At handshake events I hold back my grip.' },
    { id: 'i06', ja: '稲田のどか', en: 'Nodoka Inada', age: 23, from: '新潟', fromEn: 'Niigata', sk: 'お米の銘柄当て', skEn: 'Guessing rice brands by taste', q: '新米の時期は、実家に帰ります', qEn: 'When the new rice comes in, I go home.' },
    { id: 'i07', ja: '藤代れいな', en: 'Reina Fujishiro', age: 29, from: '兵庫', fromEn: 'Hyogo', sk: '経費の仕分け（前職は経理）', skEn: 'Sorting expenses (used to work in accounting)', q: 'その水着、経費では落ちません', qEn: 'That swimsuit is not a business expense.' },
    { id: 'i08', ja: '鷹野あおい', en: 'Aoi Takano', age: 24, from: '千葉', fromEn: 'Chiba', sk: '草野球で4番', skEn: 'Cleanup hitter in a local baseball team', q: 'グラビアより打率を見てください', qEn: 'Please look at my batting average instead.' },
    { id: 'i09', ja: '白峰ゆき', en: 'Yuki Shiramine', age: 27, from: '北海道', fromEn: 'Hokkaido', sk: '雪かき', skEn: 'Shoveling snow', q: '冬号なので、着込んでます', qEn: 'It is the winter issue, so I am bundled up.' },
    { id: 'i10', ja: '陽向ひより', en: 'Hiyori Hinata', age: 22, from: '山梨', fromEn: 'Yamanashi', sk: '虫取り', skEn: 'Catching bugs', q: 'セミは素手でいけます', qEn: 'I can catch cicadas bare-handed.' },
    { id: 'i11', ja: '宮良さんご', en: 'Sango Miyara', age: 25, from: '沖縄', fromEn: 'Okinawa', sk: 'ゴーヤチャンプルー', skEn: 'Cooking goya champuru', q: 'ゴーヤは苦いほどおいしいです', qEn: 'The more bitter the goya, the better.' },
    { id: 'i12', ja: '黒川ゆずき', en: 'Yuzuki Kurokawa', age: 26, from: '福岡', fromEn: 'Fukuoka', sk: 'カメラマンへのダメ出し', skEn: 'Giving notes to the photographer', q: '今の、もう1枚いきましょう', qEn: 'Let us take that one again.' },
  ]
  // 係のおばちゃんのひとこと
  const STAFF = {
    hi: ['はい、券1枚ね。ぐるっと回してや', 'どうぞ〜。ハンドル持って、ぐるぐるね', 'はいはい、回して回して'],
    spin: ['そうそう、その調子', 'ええ音してるわ〜', 'もうちょい回してや'],
    tissue: ['はい、ティッシュね。鼻かみ放題やで', '白はティッシュ。また来てな', 'ティッシュも大事な景品やで'],
    n: ['緑！カード1枚ね', 'はい、緑。かわいい子やね〜', '緑出たで〜'],
    holo: ['青！キラキラのやつやわ', 'お、青！ええやん', '青やで。光っとるわ'],
    sign: ['赤ぁ！サイン入りや！', '大当たり〜！赤や赤！', '赤！今日いちばんちゃう？'],
    gold: ['金！！特賞！！おめでとう！！', '出たーっ！金や！鐘鳴らすで！', '金！？うちも初めて見たわ！'],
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
    n: ['Green! One card', 'Green. What a cute one', 'Green it is'],
    holo: ['Blue! The shiny one', 'Oh, blue! Nice', 'Blue. Look at it sparkle'],
    sign: ['Red! A signed card!', 'Big win! Red!', 'Red! Best one today?'],
    gold: ['GOLD! First prize! Congratulations!', 'Gold! Let me ring the bell!', 'Gold!? I have never seen one!'],
    double: ['…Did two balls just come out?', 'Hey, that is two balls', 'Oh my, two of them rolled out'],
    caught: ['One ball per ticket. I am taking a ticket', 'Too much spin! One ticket confiscated', 'No cheating. One ticket, please'],
    pass: ['…I did not see anything today', 'Fine. Keep both', '…Our little secret'],
    slow: ['Spin a bit more', 'Nothing yet'],
    out: ['No tickets left. Come again', 'All done! Get anything good?'],
  }
  const UI = {
    ja: {
      t1: 'グラドル', t2: '福引', sub: 'ガラポンを指でぐるぐる。グラドルのカードを集める。', start: '福引をひく', zukan: '図鑑', howto: '遊び方', close: 'とじる', load: '玉を数えています',
      how: ['ガラポンのハンドルを、指でぐるぐる回す', '1周半ほど回すと玉が1つ出る。玉の色でカードの刷りが決まる', '勢いよく回すと、玉が2個出ることがある。係の人に見つからなければ2枚もらえる。見つかると券を1枚没収', '券は10枚。白い玉はポケットティッシュ'],
      note: '登場するグラドルは全員架空の人物です。', tickets: '券', next: '次を回す', toEnd: '結果を見る', newTag: 'NEW',
      endTitle: '本日の福引', again: 'もう一回', other: '他のバカゲーも遊ぶ', tissueN: 'ポケットティッシュ ×{n}', none: 'カードは出ませんでした',
      got: '{a}人中 {b}人', golds: '金箔 {n}枚', age: '{n}歳', fromL: '出身', skL: '特技', locked: '？？？', back: '戻る',
      share: 'グラドル福引で{r}を引いた。', shareNone: 'グラドル福引でティッシュを{n}個もらった。', tissueName: 'ポケットティッシュ', tissueAd: '駅前商店街 夏の大売り出し',
      spinHint: 'ぐるぐる回す', rates: '玉の色',
    },
    en: {
      t1: 'Gravure Idol', t2: 'Lottery', sub: 'Spin the lottery drum with your finger and collect gravure idol cards.', start: 'Draw', zukan: 'Album', howto: 'How to play', close: 'Close', load: 'Counting the balls',
      how: ['Turn the handle of the lottery drum round and round with your finger', 'About one and a half turns drops a ball. The ball color decides the card print', 'Spin hard and two balls may drop. If the staff does not notice, you get both. If she does, she takes a ticket', 'You have 10 tickets. A white ball means pocket tissues'],
      note: 'All idols in this game are fictional.', tickets: 'Tickets', next: 'Spin again', toEnd: 'See results', newTag: 'NEW',
      endTitle: 'Today\'s draw', again: 'Play again', other: 'More silly games', tissueN: 'Pocket tissues x{n}', none: 'No cards this time',
      got: '{b} of {a}', golds: 'Gold foil: {n}', age: 'Age {n}', fromL: 'From', skL: 'Skill', locked: '???', back: 'Back',
      share: 'I pulled {r} in the Gravure Idol Lottery.', shareNone: 'I got {n} packs of tissues in the Gravure Idol Lottery.', tissueName: 'Pocket tissues', tissueAd: 'Station Street Summer Sale',
      spinHint: 'Spin it', rates: 'Ball colors',
    },
  }
  root.GG_DATA = { PRINTS, IDOLS, STAFF, STAFF_EN, UI, TICKETS: 10 }
})(typeof window !== 'undefined' ? window : globalThis)
