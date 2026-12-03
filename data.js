// グラドル福引: 文言とデータ。ブラウザでも node でも読める（globalThis.GG_DATA）
// グラドルは実在。カードの中身は本人の X の公式ポストの埋め込み
;(function (root) {
  // 玉はどれもカード（ハズレのティッシュは無し・2026-12-03 本人）。玉の色 = その人の色
  const PRINTS = [
    { k: 'card', ball: '#e8577d', rim: '#a3304f', p: 100, ja: 'カード', en: 'Card', bj: '色つき', be: 'Colored' },
  ]
  // グラドル（実在）。本人（菊地姫奈さんだけ写真集の公式）の X の公式ポストを埋め込む。写真・動画はこちらに置かない
  // 投稿は本人が写った水着・ランジェリーのグラビア写真（2026-12-03 本人「これは絶対」）。全員20歳以上（Wikipedia の生年月日で確認・2026-12-03）。スリーサイズは出さない（2026-12-03 本人「やめるか」）。取り下げの依頼が来たらこの表から外す
  const IDOLS = [
    { id: 'hina', c: '#30ce5e', ja: '菊地姫奈', en: 'Hina Kikuchi', h: 'hina_third', post: '1901410448786010217', by: 'book' },
    { id: 'runa', c: '#8c30ce', ja: '豊田ルナ', en: 'Runa Toyoda', h: 'Runa_Toyoda0717', post: '2062883575108911319' },
    { id: 'enako', c: '#30b4ce', ja: 'えなこ', en: 'Enako', h: 'enako_cos', post: '2086762256730394764' },
    { id: 'hikaru', c: '#ce3085', ja: '青山ひかる', en: 'Hikaru Aoyama', h: 'hikaru06kon', post: '2104166563968594249' },
    { id: 'fumina', c: '#ce6530', ja: '鈴木ふみ奈', en: 'Fumina Suzuki', h: 'suzukifumina', post: '2126590275002982798' },
    { id: 'sayaka', c: '#30ce93', ja: '都丸紗也華', en: 'Sayaka Tomaru', h: 'tmr_syk_', post: '1745754880088887573' },
    { id: 'yuno', c: '#c130ce', ja: '大原優乃', en: 'Yuno Ohara', h: 'Yuno__official', post: '1599371028006076416' },
    { id: 'nana', c: '#adce30', ja: '浅川梨奈', en: 'Nana Asakawa', h: 'ASAKAWA_NANA__7', post: '1533320041420439553' },
    { id: 'momoka', c: '#307fce', ja: '石田桃香', en: 'Momoka Ishida', h: 'ishidamomoka', post: '1338798218482647040' },
    { id: 'rioy', c: '#ce3051', ja: '吉田莉桜', en: 'Rio Yoshida', h: 'r5i6o7', post: '1493509968162557952' },
    { id: 'rina', c: '#30ce3d', ja: '橋本梨菜', en: 'Rina Hashimoto', h: 'rinasketch', post: '1577292084234817536' },
    { id: 'minori', c: '#ce9a30', ja: '犬童美乃梨', en: 'Minori Inudo', h: 'minorin565656', post: '1566344791092121600' },
    { id: 'asuka', c: '#30cec8', ja: '岸明日香', en: 'Asuka Kishi', h: 'asupons02', post: '1544141049487978496' },
    { id: 'risa', c: '#ce30a6', ja: '雪平莉左', en: 'Risa Yukihira', h: 'risa_yukihira', post: '1544547988449550336' },
    { id: 'nitori', c: '#78ce30', ja: '似鳥沙也加', en: 'Sayaka Nitori', h: 'nitori_sayaka', post: '1700101661254193404' },
    { id: 'nashiko', c: '#304ace', ja: '桃月なしこ', en: 'Nashiko Momotsuki', h: 'nashiko_cos', post: '2076506850888188253' },
    { id: 'kanami', c: '#ce4430', ja: '高崎かなみ', en: 'Kanami Takasaki', h: 'Kanami_Takasaki', post: '1661348480932282370' },
    { id: 'nanase', c: '#30ce72', ja: '七瀬なな', en: 'Nana Nanase', h: 'nna_nanase', post: '2122845363308818715' },
    { id: 'airi', c: '#a030ce', ja: '清水あいり', en: 'Airi Shimizu', h: 'airishimizu', post: '2046907260769902620' },
    { id: 'ayana', c: '#cece30', ja: '西永彩奈', en: 'Ayana Nishinaga', h: 'nishinagaayana', post: '1727824406859370957' },
    { id: 'nanoka', c: '#309fce', ja: '菜乃花', en: 'Nanoka', h: 'nnk_77', post: '1664786113649672194' },
    { id: 'kuriemi', c: '#ce3071', ja: 'くりえみ', en: 'Kuriemi', h: 'kurita__emi', post: '1883434346704724344' },
    { id: 'yuuna', c: '#43ce30', ja: '池田ゆうな', en: 'Yuuna Ikeda', h: 'yuuna_ikeda', post: '1544315434949918721' },
    { id: 'kei', c: '#4b30ce', ja: '風吹ケイ', en: 'Kei Fubuki', h: 'kei_fubuki_', post: '1681952926154235905' },
    { id: 'takara', c: '#ce7930', ja: '鈴木聖', en: 'Takara Suzuki', h: 'takara_suzuki', post: '1589867797110476800' },
    { id: 'toomi', c: '#30cea7', ja: '十味', en: 'Toomi', h: 'toomi_nico', post: '2046725669602898266' },
    { id: 'yurina', c: '#ce30c7', ja: '柳ゆり菜', en: 'Yurina Yanagi', h: 'Yngyrn0419', post: '1459068963942383616' },
    { id: 'aika', c: '#8a5a2b', ja: '沢口愛華', en: 'Aika Sawaguchi', h: 'sawa_aika827', post: '2099835425628271077' },
    { id: 'rio', c: '#2b6f8a', ja: '寺本莉緒', en: 'Rio Teramoto', h: 'teramoto_rio', post: '2030935420675207533' },
    // 白濱美兎さんは X の投稿がセンシティブ扱いでログインなしの埋め込みが出ないので、本人の Instagram の公式の埋め込み（ig = 投稿のコード・2026-11-28 の投稿）
    { id: 'miu', c: '#4f7a2b', ja: '白濱美兎', en: 'Miu Shirahama', h: 'shirahama_miu', ig: 'DgRJQ34HwOv' },
    // 2026-12-03 本人がくれた投稿（水曜日のダウンタウンの画面・字幕の名前）から。20歳以上を確かめた4人（虹咲カリナは18歳なので入れない）
    { id: 'yuu', c: '#2b8a6a', ja: '新田ゆう', en: 'Yuu Nitta', h: 'Yuu_nitta1018', post: '2112116928613589234' },
    { id: 'kaname', c: '#6a2b8a', ja: '要あい', en: 'Ai Kaname', h: 'kanameai', post: '2125859233002623442' },
    { id: 'sona', c: '#8a6a2b', ja: '秋田そな', en: 'Sona Akita', h: 'akita_sona2', post: '2125175319581909095' },
    { id: 'aoi', c: '#2b4f8a', ja: '谷碧', en: 'Aoi Tani', h: 'aoi_tani__', ig: 'DfJOQQCyNDb' },
    // 2026-12-04 増やした7人（Wikipedia の生年月日で20歳以上・本人の X の水着の写真の投稿）
    { id: 'rinT', c: '#8a3a2b', ja: '高橋凛', en: 'Rin Takahashi', h: 'rin_rin_t', post: '2127523965254172784' },
    { id: 'tsubasa', c: '#2b8a8a', ja: '葉月つばさ', en: 'Tsubasa Hazuki', h: 'Hyoro1000', post: '2119332548568645639' },
    { id: 'seiko', c: '#5a2b8a', ja: '霧島聖子', en: 'Seiko Kirishima', h: 'renna1208', post: '2125074349728391622' },
    { id: 'saemi', c: '#8a2b4a', ja: '篠原冴美', en: 'Saemi Shinohara', h: 'shinoharasaemi', post: '2127867571189997729' },
    { id: 'tsukasa', c: '#3a8a2b', ja: '和地つかさ', en: 'Tsukasa Wachi', h: 'tsutam_', post: '2124065626402828425' },
    { id: 'ayano', c: '#2b3a8a', ja: '澄田綾乃', en: 'Ayano Sumida', h: 'AYANO_SUMIDA', post: '2121468128052084791' },
    { id: 'miyu', c: '#8a7a2b', ja: '佐野水柚', en: 'Miyu Sano', h: 'sanomiyuu_8', post: '2124404813471584687' },
    { id: 'ai', c: '#8a2b6a', ja: '篠崎愛', en: 'Ai Shinozaki', h: 'shinozakiai_226', post: '1957660741244490151' },
  ]
  // 係のおばちゃんのひとこと
  const STAFF = {
    hi: ['はい、券1枚ね。ぐるっと回してや', 'どうぞ〜。ハンドル持って、ぐるぐるね', 'はいはい、回して回して'],
    spin: ['そうそう、その調子', 'ええ音してるわ〜', 'もうちょい回してや'],
    tissue: ['はい、ティッシュね。鼻かみ放題やで', '白はティッシュ。また来てな', 'ティッシュも大事な景品やで'],
    card: ['はい、この人やで', 'おめでとうさん！', 'ええ人やろ？よう見てってな'],
    double: ['……今、2個出たね？', 'ちょっと、2個出てるやん', 'あら、2個転がってきたわ'],
    both: ['まあええわ。2人とも見てってな', '今日は特別。2人ともやで', 'サービスや。2人ともどうぞ'],
    pass: ['……今日は見んかったことにしとくわ', 'まあええわ。2人とも見てってな', '……内緒やで'],
    slow: ['もうちょい回してや', 'まだ出えへんよ〜'],
    out: ['券、もう無いね。また来てな', 'おしまい！ええの出た？'],
  }
  const STAFF_EN = {
    hi: ['One ticket. Give it a good spin', 'Hold the handle and turn it round and round', 'Go on, spin it'],
    spin: ['That is it, keep going', 'Nice rattle', 'A bit more'],
    tissue: ['White means tissues. Blow your nose all you like', 'White is tissues. Come again', 'Tissues are a prize too'],
    card: ['Here she is', 'Congratulations!', 'Take a good look'],
    double: ['…Did two balls just come out?', 'Hey, that is two balls', 'Oh my, two of them rolled out'],
    both: ['Fine. Meet them both', 'Special treat today. Both of them', 'On the house. Both of them'],
    pass: ['…I did not see anything today', 'Fine. Meet them both', '…Our little secret'],
    slow: ['Spin a bit more', 'Nothing yet'],
    out: ['No tickets left. Come again', 'All done! Get anything good?'],
  }
  const UI = {
    ja: {
      t1: 'グラドル', t2: '福引', sub: 'ガラポンを回すと、グラドルをひとり紹介します。', start: '福引をひく', zukan: '図鑑', howto: '遊び方', close: 'とじる', load: '玉を数えています',
      how: ['ガラポンのハンドルを、指で円を描いて回す', '1周半ほど回すと赤玉が1つ出て、グラドルをひとり紹介する。誰が出るかはめくるまで分からない', '勢いよく回すと、玉が2個出ることがある。その時は2人とも紹介される', '券は10枚'],
      note: 'カードの写真・動画は、ご本人の X・Instagram の公式の投稿を埋め込んで表示しています。',
      takedown: '掲載中のご本人・関係者の方で取り下げをご希望の場合は、X（@ktomo_dev）の DM へご連絡ください。すぐに外します。', viewPost: 'X で見る', viewIg: 'Instagram で見る', follow: 'フォローする', loadingPost: 'ポストを読み込み中', failPost: 'ポストを表示できませんでした', bookBy: '写真集の公式アカウント', tickets: '券', next: '次を回す', toEnd: '結果を見る', newTag: 'NEW',
      about: '画像について', aboutBody: [{"h": "", "p": ["このゲームは、福引を回すたびにグラドルをひとり、ランダムに紹介するだけのものです。カードを集めたり、図鑑で並べたり、数を競ったりする機能はありません。"]}, {"h": "① 写真の使用について", "p": ["このゲームでは、人物の写真を保存・保有していません。", "カードに表示されるのは、本人がXやInstagramに投稿した公式コンテンツです。各SNSの公式埋め込み機能を利用し、本人のアカウント・投稿をそのまま表示しています。"]}, {"h": "② 投稿の管理について", "p": ["本人がSNSの投稿を削除すれば、ゲーム内のカードからも表示されなくなります。", "写真の公開・削除を決める権利は、常に本人にあります。", "投稿の切り抜きや加工、画像の保存・転載は行っていません。また、広告掲載や課金などの収益化も行っていません。", "なお、トップページに使用している人物画像は、画像生成によって作成した架空の人物です。実在する人物ではありません。"]}, {"h": "③ 掲載を希望されない方へ", "p": ["掲載を希望されないご本人、または関係者の方は、DM（X の @ktomo_dev）にてご連絡ください。確認次第、速やかに対応いたします。"]}], 
      endTitle: '本日の福引', again: 'もう一回', other: '他のバカゲーも遊ぶ', tissueN: 'ポケットティッシュ ×{n}', none: 'カードは出ませんでした',
      introL: '今日ご紹介したグラドル', second: '2人目を見る', nth: '{n}人目', got: '{a}人中 {b}人', age: '{n}歳', fromL: '出身', skL: '特技', locked: '？？？', back: '戻る', atari: '大当たり〜！',
      share: 'グラドル福引を回した。', tissueName: 'ポケットティッシュ', tissueAd: '駅前商店街 夏の大売り出し',
      spinHint: 'ぐるぐる回す', rates: '玉の色',
    },
    en: {
      t1: 'Gravure Idol', t2: 'Lottery', sub: 'Spin the lottery drum and meet one gravure idol at random.', start: 'Draw', zukan: 'Album', howto: 'How to play', close: 'Close', load: 'Counting the balls',
      how: ['Turn the handle of the lottery drum round and round with your finger', 'About one and a half turns drops a red ball and introduces one gravure idol. You will not know who until it flips', 'Spin hard and two balls may drop. Then you meet both of them', 'You have 10 tickets'],
      note: 'Photos and videos are official X and Instagram posts by the idols themselves, shown with the official embeds.',
      takedown: 'If you are featured here (or represent someone who is) and want to be removed, DM @ktomo_dev on X. We will remove it right away.', viewPost: 'View on X', viewIg: 'View on Instagram', follow: 'Follow', loadingPost: 'Loading post', failPost: 'Could not show the post', bookBy: 'Official photobook account', tickets: 'Tickets', next: 'Spin again', toEnd: 'See results', newTag: 'NEW',
      about: 'About the photos', aboutBody: [{"h": "", "p": ["Each spin of the lottery simply introduces one gravure idol at random. There is no way to collect cards, line them up in an album or compete over how many you have."]}, {"h": "1. Use of photos", "p": ["This game does not store or keep any photos of the people shown.", "What appears on each card is official content the person posted on X or Instagram. It is displayed as-is, with her own account and post, through each platform's official embed feature."]}, {"h": "2. Control over posts", "p": ["If she deletes the post, it also disappears from the card in the game.", "The right to publish or remove a photo always belongs to her.", "Posts are not cropped or edited, and images are not saved or reposted. There are no ads, payments or any other monetization.", "The people on the title page were created with image generation. They are fictional, not real persons."]}, {"h": "3. If you do not want to be featured", "p": ["If you, or someone you represent, would rather not be featured, please send a DM (@ktomo_dev on X). We will remove it promptly once confirmed."]}], 
      endTitle: 'Today\'s draw', again: 'Play again', other: 'More silly games', tissueN: 'Pocket tissues x{n}', none: 'No cards this time',
      introL: 'Idols introduced today', second: 'See the second', nth: '#{n}', got: '{b} of {a}', age: 'Age {n}', fromL: 'From', skL: 'Skill', locked: '???', back: 'Back', atari: 'Winner!',
      share: 'I spun the Gravure Idol Lottery.', tissueName: 'Pocket tissues', tissueAd: 'Station Street Summer Sale',
      spinHint: 'Spin it', rates: 'Ball colors',
    },
  }
  root.GG_DATA = { PRINTS, IDOLS, STAFF, STAFF_EN, UI, TICKETS: 10 }
})(typeof window !== 'undefined' ? window : globalThis)
