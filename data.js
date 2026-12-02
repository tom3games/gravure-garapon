// グラドル福引: 文言とデータ。ブラウザでも node でも読める（globalThis.GG_DATA）
// グラドルは実在。カードの中身は本人の X の公式ポストの埋め込み
;(function (root) {
  // 玉の色 = カードの刷り。p は出る割合（%）。白はハズレでポケットティッシュ
  const PRINTS = [
    { k: 'tissue', ball: '#f3efe6', rim: '#c9c2b2', p: 30, ja: 'ハズレ', en: 'Miss', bj: '白', be: 'White' },
    { k: 'n', ball: '#3f9b5a', rim: '#2b6e3f', p: 40, ja: 'ノーマル', en: 'Normal', bj: '緑', be: 'Green' },
    { k: 'holo', ball: '#2f6fd0', rim: '#1f4c94', p: 20, ja: 'ホロ', en: 'Holo', bj: '青', be: 'Blue' },
    { k: 'sign', ball: '#d6333a', rim: '#952127', p: 8, ja: 'レア', en: 'Rare', bj: '赤', be: 'Red' },
    { k: 'gold', ball: '#e2b52c', rim: '#9c7a12', p: 2, ja: '金箔', en: 'Gold foil', bj: '金', be: 'Gold' },
  ]
  // グラドル（実在）。本人（菊地姫奈さんだけ写真集の公式）の X の公式ポストを埋め込む。写真・動画はこちらに置かない
  // 全員20歳以上（Wikipedia の生年月日で確認・2026-12-03）。取り下げの依頼が来たらこの表から外す
  const IDOLS = [
    { id: 'aika', ja: '沢口愛華', en: 'Aika Sawaguchi', h: 'sawa_aika827', post: '1954001444530794648' },
    { id: 'hina', ja: '菊地姫奈', en: 'Hina Kikuchi', h: 'hina_third', post: '1902275276744073490', by: 'book' },
    { id: 'runa', ja: '豊田ルナ', en: 'Runa Toyoda', h: 'Runa_Toyoda0717', post: '2062883575108911319' },
    { id: 'rio', ja: '寺本莉緒', en: 'Rio Teramoto', h: 'teramoto_rio', post: '1434425925572038659' },
    { id: 'enako', ja: 'えなこ', en: 'Enako', h: 'enako_cos', post: '2086762256730394764' },
    { id: 'hikaru', ja: '青山ひかる', en: 'Hikaru Aoyama', h: 'hikaru06kon', post: '2104166563968594249' },
    { id: 'tomomi', ja: '森咲智美', en: 'Tomomi Morisaki', h: 'p_tomo0812', post: '1838373892882338163' },
    { id: 'ai', ja: '篠崎愛', en: 'Ai Shinozaki', h: 'shinozakiai_226', post: '1529711897389346816' },
    { id: 'fumina', ja: '鈴木ふみ奈', en: 'Fumina Suzuki', h: 'suzukifumina', post: '2126590275002982798' },
  ]
  // 係のおばちゃんのひとこと
  const STAFF = {
    hi: ['はい、券1枚ね。ぐるっと回してや', 'どうぞ〜。ハンドル持って、ぐるぐるね', 'はいはい、回して回して'],
    spin: ['そうそう、その調子', 'ええ音してるわ〜', 'もうちょい回してや'],
    tissue: ['はい、ティッシュね。鼻かみ放題やで', '白はティッシュ。また来てな', 'ティッシュも大事な景品やで'],
    n: ['緑！カード1枚ね', 'はい、緑。ええ子出たね〜', '緑出たで〜'],
    holo: ['青！キラキラのやつやわ', 'お、青！ええやん', '青やで。光っとるわ'],
    sign: ['赤ぁ！レアや！', '大当たり〜！赤や赤！', '赤！今日いちばんちゃう？'],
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
    sign: ['Red! A rare card!', 'Big win! Red!', 'Red! Best one today?'],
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
      note: 'カードの写真・動画は、ご本人の X の公式ポストを埋め込んで表示しています。',
      takedown: '掲載中のご本人・関係者の方で取り下げをご希望の場合は、X（@ktomo_dev）の DM へご連絡ください。すぐに外します。', viewPost: 'X で見る', follow: 'フォローする', loadingPost: 'ポストを読み込み中', failPost: 'ポストを表示できませんでした', bookBy: '写真集の公式アカウント', tickets: '券', next: '次を回す', toEnd: '結果を見る', newTag: 'NEW',
      endTitle: '本日の福引', again: 'もう一回', other: '他のバカゲーも遊ぶ', tissueN: 'ポケットティッシュ ×{n}', none: 'カードは出ませんでした',
      got: '{a}人中 {b}人', golds: '金箔 {n}枚', age: '{n}歳', fromL: '出身', skL: '特技', locked: '？？？', back: '戻る',
      share: 'グラドル福引で{r}を引いた。', shareNone: 'グラドル福引でティッシュを{n}個もらった。', tissueName: 'ポケットティッシュ', tissueAd: '駅前商店街 夏の大売り出し',
      spinHint: 'ぐるぐる回す', rates: '玉の色',
    },
    en: {
      t1: 'Gravure Idol', t2: 'Lottery', sub: 'Spin the lottery drum with your finger and collect gravure idol cards.', start: 'Draw', zukan: 'Album', howto: 'How to play', close: 'Close', load: 'Counting the balls',
      how: ['Turn the handle of the lottery drum round and round with your finger', 'About one and a half turns drops a ball. The ball color decides the card print', 'Spin hard and two balls may drop. If the staff does not notice, you get both. If she does, she takes a ticket', 'You have 10 tickets. A white ball means pocket tissues'],
      note: 'Photos and videos are official X posts by the idols themselves, shown with the X embed.',
      takedown: 'If you are featured here (or represent someone who is) and want to be removed, DM @ktomo_dev on X. We will remove it right away.', viewPost: 'View on X', follow: 'Follow', loadingPost: 'Loading post', failPost: 'Could not show the post', bookBy: 'Official photobook account', tickets: 'Tickets', next: 'Spin again', toEnd: 'See results', newTag: 'NEW',
      endTitle: 'Today\'s draw', again: 'Play again', other: 'More silly games', tissueN: 'Pocket tissues x{n}', none: 'No cards this time',
      got: '{b} of {a}', golds: 'Gold foil: {n}', age: 'Age {n}', fromL: 'From', skL: 'Skill', locked: '???', back: 'Back',
      share: 'I pulled {r} in the Gravure Idol Lottery.', shareNone: 'I got {n} packs of tissues in the Gravure Idol Lottery.', tissueName: 'Pocket tissues', tissueAd: 'Station Street Summer Sale',
      spinHint: 'Spin it', rates: 'Ball colors',
    },
  }
  root.GG_DATA = { PRINTS, IDOLS, STAFF, STAFF_EN, UI, TICKETS: 10 }
})(typeof window !== 'undefined' ? window : globalThis)
