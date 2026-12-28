{
const $ = i => document.getElementById(i), im = (n, a = '', c = '') => `<img src="img/${n}.webp" alt="${a}"${c && ` class="${c}"`}>`;
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, wait = t => new Promise(r => setTimeout(r, t));
// ---------- dil: seçim yoksa cihazın dili; metinler $t('Türkçe', 'English') ile yazılır ----------
const ITCH = 'https://huaje16-ops.itch.io/dukkan-macerasi', OLD = /\.github\.io$/.test(location.hostname); // tek adres itch.io
// ---------- telefona kurma ----------
// itch.io oyunu çerçeve içinde açar, oradan kurulamaz; kurulan sürüm kendi adresinde (GitHub Pages) çalışır ve ilerleme #kur koduyla gelir.
const APPURL = 'https://huaje16-ops.github.io/dm-market/', KUR = (location.hash.match(/[#&]kur=([\w.-]+)/) || [])[1], ALONE = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1), PHONE = IOS || /Android/.test(navigator.userAgent), INAPP = /Instagram|FBAN|FBAV|FB_IAB|Line\/|TikTok|musical_ly|; wv\)/.test(navigator.userAgent);
const isApp = () => { if (!OLD) return false; try { return ALONE || !!KUR || !!localStorage.getItem('dm-app'); } catch { return ALONE || !!KUR; } };
let kurEv = null; addEventListener('beforeinstallprompt', e => { e.preventDefault(); kurEv = e; });
if (OLD && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
const KEY = 'raf-ustasi-1', LANG = (() => { let l; try { l = (JSON.parse(localStorage.getItem(KEY)) || {}).lang; } catch {} return l || (location.hash.match(/^#(tr|en)(?=&|$)/) || [])[1] || (/^tr/i.test(navigator.language || '') ? 'tr' : 'en'); })(), $t = (tr, en) => LANG === 'tr' ? tr : en;
document.documentElement.lang = LANG;
if (LANG !== 'tr') {
  const A = { 'Marketçi fare': 'Shopkeeper', 'Para, mağazayı aç': 'Coins, open the shop', 'Yıldız': 'Stars', 'Ayarlar': 'Settings', 'Harita': 'Map', 'Mağaza': 'Store', 'Dükkân': 'My shop', 'Süsle': 'Decorate', 'Günlük hediye': 'Daily gift', 'Görevler': 'Quests', 'Ana menü': 'Main menu', 'Para': 'Coins', 'Markete dön': 'Main menu', 'Durdur': 'Pause', 'Süre': 'Time', 'Maskot': 'Mascot', 'Mini oyunlar': 'Mini games', 'Başarımlar': 'Achievements', 'Rank ve rütbe': 'Rank and title', 'Sıralama': 'Ranking' };
  document.querySelectorAll('[aria-label],[alt]').forEach(e => ['aria-label', 'alt'].forEach(k => { const v = A[e.getAttribute(k)]; if (v) e.setAttribute(k, v); }));
  document.querySelector('#shop2 h1').textContent = 'Store'; [['bMy', 'My shop'], ['bLb', 'Ranking'], ['bShop', 'Store'], ['bDeco', 'Decorate'], ['bMini', 'Games'], ['bGift', 'Gift'], ['bQuest', 'Quests'], ['bAch', 'Awards']].forEach(([i, t]) => { $(i).querySelector('.nm').textContent = t; }); [['bHint', 'Hint'], ['bMag', 'Magnet'], ['bShuf', 'Shuffle']].forEach(([i, t]) => { $(i).childNodes[1].data = t; });
}
// ---------- içerik: yeni ürün, reyon, müşteri veya mekân eklemek için burayı düzenle ----------
const BASE = ['elma', 'sut', 'ekmek', 'muz', 'yumurta', 'havuc', 'peynir', 'meyvesuyu'];
// ---------- EKONOMİ: her fiyat ve ödül buradan çıkar ----------
// Ölçü: 1 bölüm = 100 para (ortalama oyuncunun simülasyonla ölçülen kazancı). B(3) = 3 bölümlük para.
const B = n => Math.round(n * 20) * 5;
// Bölümde en çok 10 müşteri gelir; böylece uzun bölümler de kısa bölümlere yakın kazandırır.
const PAY = { match: 1, star: 15, tipFast: 3, tipSlow: 2, custMax: 10, hard: 2, dep: .02, replay: .5, ord: 25, cus: 20, big: 20, hot: 5, quad: 25 };
// Zorluk: m hamle ve süre çarpanı, p kazanç çarpanı, w haftalık sıralama puanı çarpanı. Fiyatlar her zorlukta aynıdır.
const DIF = [{ n: $t('Kolay', 'Easy'), d: $t('%12 fazla hamle, %15 az para', '12% more moves, 15% fewer coins'), m: 1.12, p: .85, w: .8 }, { n: $t('Orta', 'Medium'), d: $t('Dengeli, önerilen', 'Balanced, recommended'), m: 1, p: 1, w: 1 }, { n: $t('Zor', 'Hard'), d: $t('%8 az hamle, %40 fazla para', '8% fewer moves, 40% more coins'), m: .92, p: 1.4, w: 1.4 }], dif = () => S.dif ?? 1;
const CHEST = B(.5), FINAL = B(8), REVIVE = B(.7), QUEST = B(.35), DAYS = [.1, .2, .3, .4, .5, .6, 1].map(B);
const DEPTS = [
  { id: 'manav', n: $t('Manav', 'Greengrocer'), p: B(1), it: ['uzum', 'karpuz', 'misir', 'brokoli'] },
  { id: 'firin', n: $t('Fırın', 'Bakery'), p: B(2), it: ['kruvasan', 'simit', 'donut', 'kurabiye'] },
  { id: 'kahvalti', n: $t('Kahvaltı', 'Breakfast'), p: B(3), it: ['bal', 'tereyagi', 'konserve', 'krep'] },
  { id: 'dondurma', n: $t('Tatlı', 'Desserts'), p: B(4), it: ['dondurma', 'kulah', 'buzlu', 'pasta'] },
  { id: 'atistir', n: $t('Atıştırmalık', 'Snacks'), p: B(5), it: ['patlamis', 'cikolata', 'seker', 'lolipop'] },
  { id: 'temizlik', n: $t('Temizlik', 'Cleaning'), p: B(6), it: ['sabun', 'sunger', 'kagit', 'losyon'] }];
const POS = {"manav":[[22.53,43.6],[38.74,43.6],[31.02,40.18],[17.93,48.52],[43.96,37.17]],"firin":[[61.26,43.6],[77.47,43.6],[68.98,40.18],[56.04,48.52],[82.06,37.17]],"kahvalti":[[18.06,51.15],[36.91,51.15],[28.0,47.01],[12.82,56.71],[43.0,43.55]],"dondurma":[[63.09,51.15],[81.94,51.15],[72.0,47.01],[57.0,56.71],[87.18,43.55]],"atistir":[[11.86,61.62],[34.37,61.62],[23.85,56.43],[5.76,68.01],[41.67,52.35]],"temizlik":[[65.63,61.62],[88.14,61.62],[76.15,56.43],[58.33,68.01],[94.23,52.35]]}, DESK = 72.11;
const ZONES = [['bakkal', $t('Mahalle Bakkalı', 'Corner Shop'), 'dust'], ['firin', $t('Taş Fırın', 'Stone Bakery'), 'spark'], ['sahil', $t('Sahil Büfesi', 'Beach Kiosk'), 'gull'], ['buz', $t('Buz Deposu', 'Ice Depot'), 'snow'], ['gece', $t('Gece Pazarı', 'Night Market'), 'twink'], ['uzay', $t('Uzay Marketi', 'Space Market'), 'meteor'],
  ['koy', $t('Köy Pazarı', 'Farm Market'), 'petal'], ['lunapark', $t('Lunapark', 'Funfair'), 'party'], ['deniz', $t('Deniz Altı', 'Under the Sea'), 'bubble'], ['saray', $t('Sihirli Saray', 'Magic Castle'), 'magic']];
// mekâna özel ürünler: reyon açmadan da o mekânda çıkar
const ZG = [[], ['pizza', 'baget', 'waffle', 'sandvic'], ['hindistan', 'ananas', 'yengec', 'kabuk'], ['balik', 'karides', 'kardanadam', 'eldiven'], ['susi', 'dango', 'noodle', 'fener'], ['roket', 'gezegen', 'uzayli', 'robot'], ['aycicegi', 'mantar', 'patlican', 'biber'], ['ayicik', 'cadir', 'hedef', 'atli'], ['ahtapot', 'mercan', 'capa', 'kaplumbaga'], ['anahtar', 'elmas', 'asa', 'parsomen']];
// mekân numaraları: [simge, ad, anlatım]; kuralları engine.js içinde
const TW = {
  hot: ['fire', $t('Sıcak ürün', 'Hot items'), $t(`Alevli ürünü üstündeki sayı bitmeden eşleştir, her biri +${PAY.hot} para. Soğursa bir şey kaybetmezsin.`, `Match a flaming item before its number runs out for +${PAY.hot} coins each. You lose nothing if it cools down.`)],
  wave: ['dalga', $t('Dalga', 'Waves'), $t('Her 6 hamlede bir dalga gelir ve iki komşu rafın yerini değiştirir. Hangi raflar olduğu 3 hamle önceden görünür.', 'Every 6 moves a wave swaps two neighbouring shelves. You can see which ones 3 moves ahead.')],
  frost: ['ice', $t('Kalın buz', 'Thick ice'), $t('Buradaki buzlar daha kalın. Yanındaki, altındaki ya da üstündeki rafta üçlü yap, buz bir anda kırılsın.', 'The ice is thicker here. Make a match on the shelf beside, below or above it to shatter it at once.')],
  dark: ['ay', $t('Karanlık raf', 'Dark shelves'), $t('Karanlıkta ürünlerin sadece gölgesi görünür. Komşu rafta üçlü yapınca ışık yanar.', 'In the dark you only see the outlines. Make a match on a neighbouring shelf to turn on the light.')],
  swap: ['ufo', $t('Yerçekimi yok', 'Zero gravity'), $t('Her 7 hamlede bir iki ürün havalanıp yer değiştirir. Hangileri olduğu 3 hamle önceden görünür.', 'Every 7 moves two items float up and swap places. You can see which ones 3 moves ahead.')] };
// ---------- yılbaşı: 20 Aralık - 15 Ocak arası kendiliğinden açılır ve kapanır ----------
const NOW = new Date(), NY = (NOW.getMonth() === 11 && NOW.getDate() >= 20) ? NOW.getFullYear() + 1 : NOW.getMonth() === 0 && NOW.getDate() <= 15 ? NOW.getFullYear() : 0, NYG = ['agac', 'corap', 'atki', 'mum'], NYGIFT = B(2);
// mini oyunlar yolun üstünde: 3, 6 ve 9 ile biten bölümlerden sonra sırayla gelir; ilk oynayışta en çok MINI para
const MINI = B(.3), MGO = ['yakala', 'hafiza', 'kule', 'balon', 'fark', 'sira', 'para'], miniAt = l => l % 10 && l % 10 % 3 === 0 ? MGO[(Math.floor(l / 10) * 3 + l % 10 / 3 - 1) % MGO.length] : undefined, miniLvl = k => { const i = MGO.indexOf(k); return Math.floor(i / 3) * 10 + (i % 3 + 1) * 3; };
// başarımlar: [kimlik, simge, ad, anlatım, bronz/gümüş/altın hedefi, şu anki değer]
// Ödül, hedefin kaç bölümlük emek istediğine göredir: her ek bölüm için yaklaşık 5 para.
const ACHR = { win: [.5, 2, 4], star: [.5, 2, 4], match: [.5, 1.5, 3], best: [.3, 1, 3], cust: [.3, 1.5, 3], box: [.3, 1.5, 3], dep: [.5, 1.5, 4], deco: [.3, 1.5, 4], mini: [.5, 1.5, 3], day: [.3, .8, 3] }, achPay = (k, i) => B(ACHR[k][i]), ACH = [
  ['win', 'trophy', $t('Esnaf', 'Shopkeeper'), n => $t(`${n} bölüm bitir`, `Finish ${n} levels`), [10, 50, 100], () => S.lvl - 1],
  ['star', 'star', $t('Yıldız avcısı', 'Star hunter'), n => $t(`${n} yıldız topla`, `Collect ${n} stars`), [30, 120, 250], () => starSum()],
  ['match', 'elma', $t('Raf ustası', 'Shelf master'), n => $t(`${n} eşleştirme yap`, `Make ${n} matches`), [150, 700, 1600], () => S.sa.match],
  ['best', 'fire', $t('Durdurulamaz', 'Unstoppable'), n => $t(`${n}’li seri yap`, `Reach a ${n}x streak`), [4, 7, 12], () => S.sa.best],
  ['cust', 'bell', $t('Güler yüz', 'Friendly face'), n => $t(`${n} müşteri sevindir`, `Serve ${n} customers`), [30, 200, 600], () => S.sa.cust],
  ['box', 'box', $t('Meraklı', 'Curious'), n => $t(`${n} sürpriz kutu aç`, `Open ${n} mystery boxes`), [10, 60, 180], () => S.sa.box],
  ['dep', 'cart', $t('Büyük dükkân', 'Big shop'), n => $t(`Reyonlarda toplam ${n} seviye`, `${n} department tiers in total`), [3, 9, 18], () => Object.values(S.dep).reduce((a, b) => a + b, 0)],
  ['deco', 'kalp', $t('Dekoratör', 'Decorator'), n => $t(`${n} süs, maskot ya da efekt al`, `Own ${n} decorations, mascots or effects`), [1, 5, 12], () => Object.values(S.own).reduce((a, b) => a + b.length, 0)],
  ['mini', 'oyun', $t('Oyuncu', 'Gamer'), n => $t(`${n} mini oyun oyna`, `Play ${n} mini games`), [3, 12, 30], () => S.sa.mini],
  ['day', 'gift', $t('Sadık esnaf', 'Loyal keeper'), n => $t(`${n} gün üst üste hediye al`, `Collect gifts ${n} days in a row`), [3, 7, 30], () => S.sa.day]];
const WHO = ['kedi', 'kopek', 'panda', 'tavsan', 'tilki', 'koala', 'aslan', 'kaplan', 'inek', 'ayi', 'maymun', 'kurbaga', 'civciv'];
const QUESTS = [{ k: 'match', n: 40, t: $t('40 eşleştirme yap', 'Make 40 matches'), r: QUEST, i: 'elma' }, { k: 'win', n: 3, t: $t('3 bölüm bitir', 'Finish 3 levels'), r: QUEST, i: 'trophy' }, { k: 'box', n: 4, t: $t('4 sürpriz kutu aç', 'Open 4 mystery boxes'), r: QUEST, i: 'box' }, { k: 'combo', n: 2, t: $t('2 kez 4’lü seri yap', 'Reach a 4x streak twice'), r: QUEST, i: 'fire' }, { k: 'star', n: 6, t: $t('6 yıldız kazan', 'Earn 6 stars'), r: QUEST, i: 'star' }, { k: 'cust', n: 10, t: $t('10 müşteriyi sevindir', 'Serve 10 customers'), r: QUEST, i: 'bell' }];
const BST = { hint: ['bHint', B(.3)], mag: ['bMag', B(.6)], shuf: ['bShuf', B(.4)], frz: ['bFrz', B(.4)] }, WORD = ['', '', $t('Güzel!', 'Nice!'), $t('Harika!', 'Great!'), $t('Süper!', 'Super!'), $t('Müthiş!', 'Amazing!'), $t('Efsane!', 'Legendary!')];
// Mağaza: yalnızca oyun parasıyla. Fiyat veya ürün eklemek için bu listeleri düzenle.
const GOODS = [['hint', 'bulb', $t('İpucu', 'Hint'), $t('En iyi hamleyi gösterir', 'Shows a good move'), B(.3)], ['mag', 'magnet', $t('Mıknatıs', 'Magnet'), $t('Bir takımı anında toplar', 'Clears one match instantly'), B(.6)], ['shuf', 'shuffle', $t('Karıştır', 'Shuffle'), $t('Rafları yeniden dizer', 'Rearranges the shelves'), B(.4)], ['frz', 'hand', $t('Ek hamle', 'Extra moves'), $t('+3 hamle, süreli bölümde 20 sn dondurma', '+3 moves, or a 20 sec freeze in timed levels'), B(.4)], ['jok', 'joker', $t('Başlangıç jokeri', 'Starting joker'), $t('Bölüme bir jokerle başlarsın', 'Start a level with a joker'), B(.8)], ['kal', 'shield', $t('Seri kalkanı', 'Streak shield'), $t('Kaybedince galibiyet serini bir kez korur', 'Saves your win streak once when you lose'), B(1)]];
// paket fiyatı = içindekilerin toplamı eksi indirim
const PACKS = [[$t('Başlangıç paketi', 'Starter pack'), { hint: 2, mag: 1, shuf: 1, frz: 1 }, .2], [$t('Usta paketi', 'Master pack'), { hint: 5, mag: 3, shuf: 3, frz: 3, jok: 2 }, .3]].map(([t, o, off]) => [t, o, Math.round(Object.entries(o).reduce((a, [k, v]) => a + v * GOODS.find(g => g[0] === k)[4], 0) * (1 - off) / 5) * 5, off]);
const DECO = {
  mas: [$t('Maskot', 'Mascot'), [['hamster', $t('Fare', 'Mouse'), 0], ['kedi', $t('Kedi', 'Cat'), B(3)], ['tavsan', $t('Tavşan', 'Rabbit'), B(4)], ['panda', $t('Panda', 'Panda'), B(5)], ['tilki', $t('Tilki', 'Fox'), B(6)], ['koala', $t('Koala', 'Koala'), B(8)], ['kaplan', $t('Kaplan', 'Tiger'), B(10)], ['aslan', $t('Aslan', 'Lion'), B(12)], ['ejder', $t('Ejderha', 'Dragon'), 0, 4]]],
  tema: [$t('Market teması', 'Shop theme'), [['klasik', $t('Klasik', 'Classic'), 0], ['seker', $t('Şeker', 'Candy'), B(6)], ['okyanus', $t('Okyanus', 'Ocean'), B(9)], ['luks', $t('Lüks', 'Luxury'), B(15)]]],
  tabela: [$t('Tabela', 'Sign'), [['klasik', $t('Ahşap', 'Wooden'), 0], ['cicek', $t('Çiçekli', 'Flowers'), B(4)], ['neon', $t('Neon', 'Neon'), B(7)], ['altin', $t('Altın', 'Golden'), B(12)], ['tac', $t('Taçlı', 'Crowned'), 0, 5]]],
  duvar: [$t('Duvar', 'Walls'), [['klasik', $t('Düz boya', 'Plain paint'), 0], ['cizgili', $t('Çizgili', 'Stripes'), B(4)], ['tugla', $t('Tuğla', 'Bricks'), B(7)], ['yildizli', $t('Yıldızlı gece', 'Starry night'), B(10)]]],
  zemin: [$t('Zemin', 'Floor'), [['klasik', $t('Karo', 'Tiles'), 0], ['pastel', $t('Pastel karo', 'Pastel tiles'), B(4)], ['ahsap', $t('Ahşap', 'Wood'), B(6)], ['dama', $t('Dama', 'Checkers'), B(9)]]],
  fx: [$t('Patlama efekti', 'Match effect'), [['konfeti', $t('Konfeti', 'Confetti'), 0], ['balon', $t('Baloncuk', 'Bubbles'), B(3)], ['kalp', $t('Kalp', 'Hearts'), B(4)], ['star', $t('Yıldız', 'Stars'), B(5)]]] };
// Maskot özellikleri. p: her üçlüde çıkma şansı, max: bölüm başına en çok kaç kez. p yoksa özellik hep açık.
const POWER = {
  hamster: { n: $t('Peynir avcısı', 'Cheese hunter'), d: $t('+10 para bulur', 'finds +10 coins'), p: .04, max: 1 },
  kedi: { n: $t('Çevik pati', 'Quick paws'), d: $t('+2 hamle veya +10 saniye verir', 'gives +2 moves or +10 seconds'), p: .05, max: 1 },
  tavsan: { n: $t('Zaman zıplayışı', 'Time hop'), d: $t('+20 saniye veya +3 hamle verir', 'gives +20 seconds or +3 moves'), p: .04, max: 1 },
  panda: { n: $t('Huzur', 'Calm'), d: $t('Müşteriler 4 hamle daha sabırlı bekler', 'Customers wait 4 moves longer') },
  tilki: { n: $t('Kurnaz joker', 'Sly joker'), d: $t('Rafa bir joker bırakır', 'drops a joker on a shelf'), p: .08, max: 2 },
  koala: { n: $t('Sıkı tutunuş', 'Tight grip'), d: $t('Bölüme +1 hamle veya +5 saniyeyle başlarsın, seri de 4 hamle sürer', 'Start levels with +1 move or +5 seconds, and streaks last 4 moves') },
  kaplan: { n: $t('Pençe', 'Claw'), d: $t('Bir engeli kırar, +3 hamle veya +15 saniye verir', 'breaks an obstacle and gives +3 moves or +15 seconds'), p: .1, max: 2 },
  aslan: { n: $t('Kral hazinesi', 'Royal treasure'), d: $t('+40 para yağdırır', 'rains +40 coins'), p: .04, max: 1 },
  ejder: { n: $t('Alev nefesi', 'Fire breath'), d: $t('Rafa özel bir joker bırakır', 'drops a special joker on a shelf'), p: .1, max: 2 } };
const powTxt = k => { const q = POWER[k]; return q.p ? $t(`Her eşleştirmede %${Math.round(q.p * 100)} şansla ${q.d[0].toLowerCase() + q.d.slice(1)}. Bölümde en çok ${q.max} kez.`, `${Math.round(q.p * 100)}% chance per match: ${q.d}. Up to ${q.max === 1 ? 'once' : 'twice'} per level.`) : $t(q.d + '. Hep açık.', q.d + '. Always on.'); }, masName = k => DECO.mas[1].find(x => x[0] === k)[1];
const is = k => S.use.mas === k, comboLim = () => is('koala') ? 4 : 3;
// ---------- RANK: bölüm geçtikçe gelir, hep açık küçük bir güç verir ----------
// 100'den sonra her 25 bölümde bir yenisi gelir ve para verir.
const RANKS = [0, 10, 25, 50, 75, 100], RKPAY = B(2.5);
const rankAt = i => RANKS[i] ?? 100 + 25 * (i - 5), rankOf = n => n >= 100 ? 5 + Math.floor((n - 100) / 25) : RANKS.filter(a => n >= a).length - 1, rankNo = () => rankOf(S.lvl - 1);
const rankName = i => i < 3 ? [$t('Çırak', 'Apprentice'), $t('Kalfa', 'Helper'), $t('Usta', 'Master')][i] : `${$t('Usta', 'Master')} ${i - 2}`;
const rankMv = (i = rankNo()) => (i >= 1) + (i >= 4), rankPay = (i = rankNo()) => .05 * ((i >= 3) + (i >= 5));
// özel jokerler: [ad, anlatım, kaçıncı rankta açılır]
const JOK = {
  bomba: [$t('Bomba joker', 'Bomb joker'), $t('Joker gibi kullan. Eşleşince yanındaki buz, kutu ve kepenkleri kırar.', 'Use it like a joker. When matched, it breaks the ice, boxes and shutters next to it.'), 2],
  cift: [$t('Çift joker', 'Double joker'), $t('Tek başına iki ürün yerine geçer.', 'Counts as two items all by itself.'), 3],
  hamle: [$t('Hamle jokeri', 'Move joker'), $t('Joker gibi kullan. Eşleşince +3 hamle, süreli bölümde +15 saniye verir.', 'Use it like a joker. When matched, it gives +3 moves, or +15 seconds in timed levels.'), 4],
  altin: [$t('Altın joker', 'Gold joker'), $t('Joker gibi kullan. Eşleşince 25 para kazandırır.', 'Use it like a joker. When matched, it earns you 25 coins.'), 5] }, JGOLD = 25;
const rankPerks = i => i === 1 ? [['hand', $t('Her bölümde +1 hamle (süreli bölümde +5 sn)', '+1 move every level (+5 sec if timed)')]] : i === 2 ? [['j_bomba', JOK.bomba[0]]] : i === 3 ? [['j_cift', JOK.cift[0]], ['coin', $t('Bölüm kazancı %5 fazla', '5% more level earnings')]] : i === 4 ? [['j_hamle', JOK.hamle[0]], ['hand', $t('+1 hamle daha (toplam +2)', '+1 more move (+2 in total)')]] : i === 5 ? [['j_altin', JOK.altin[0]], ['coin', $t('%5 fazla kazanç daha (toplam %10)', '5% more earnings (10% in total)')]] : i > 5 ? [['coin', $t(`${RKPAY} para`, `${RKPAY} coins`)]] : [];
// sıradaki joker: açılmış türlerden biri; engel yoksa bomba gelmez
const jokKind = own => { const a = Object.keys(JOK).filter(k => rankNo() >= JOK[k][2] && (k !== 'bomba' || G.cells.some(c => c.lock || c.layers[0].some(x => x && (x.ice || x.box))))), o = own ? a : ['', ...a]; return o.length ? o[Math.floor(Math.random() * o.length)] : ''; };
// ---------- RÜTBE: ilk 100 bölümün yıldızlarıyla gelir (en çok 300), ödülü bir kez verilir ----------
const RUT = [[$t('Bronz', 'Bronze'), 50, B(2)], [$t('Gümüş', 'Silver'), 120, B(4), 'frame', $t('Gümüş çerçeve', 'Silver frame')], [$t('Altın', 'Gold'), 200, B(10), 'frame', $t('Altın çerçeve', 'Gold frame')], [$t('Elmas', 'Diamond'), 260, 0, 'mas', $t('Özel maskot: Ejderha', 'Exclusive mascot: Dragon')], [$t('Efsane', 'Legend'), 300, 0, 'tabela', $t('Taçlı D♥M tabelası ve parlayan maskot', 'Crowned D♥M sign and a glowing mascot')]];
const rutStars = () => { let n = 0; for (let l = 1; l <= 100; l++) n += S.st[l] || 0; return n; }, rutNo = () => RUT.filter(a => rutStars() >= a[1]).length;
const NZ = ZONES.length, STORY = NZ * 10, zone = l => Math.floor((l - 1) / 10) % NZ;

// ---------- kayıt ----------
const day = (d = new Date()) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
const S = Object.assign({ lvl: 1, coins: 0, b: {}, dep: {}, snd: true, mus: true, vib: true, gift: '', streak: 0, q: null, seen: {}, st: {}, ws: 0, own: {}, use: {}, deal: '', run: null, fin: 0, fest: 0, sa: null, ac: {}, an: {}, mg: 0, mb: {}, nys: 0, nyg: 0, rk: 0, rt: 0, dif: null, e7: null, wk: null, nick: '', wp: 0, kur: 3 }, (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } })());
if (S.run && S.run.v !== 2) S.run = null; // eski kuralların yarım bölümü
S.b = Object.assign({ hint: 3, mag: 2, shuf: 2, frz: 2, jok: 0, kal: 0 }, S.b);
S.use = Object.assign({ mas: 'hamster', tema: 'klasik', fx: 'konfeti', tabela: 'klasik', duvar: 'klasik', zemin: 'klasik' }, S.use);
// eski oyuncunun üçlü sayısı bitirdiği bölümlerden hesaplanır
if (!S.sa) { S.sa = { match: 0, best: 0, cust: 0, box: 0, mini: 0, day: S.streak || 0 }; for (let l = 1; l < S.lvl; l++) S.sa.match += Engine.config(l).triples; }
const owns = (k, id) => DECO[k][1][0][0] === id || (S.own[k] || []).includes(id), homeArt = t => `art/home${t === 'klasik' ? '' : '_' + t}.webp`;
// dükkân katmanları: üstten alta yılbaşı, tabela, duvar, zemin, tema
const homeBg = (o = {}, plain) => { const u = { ...S.use, ...o }; return [!plain && NY && 'art/yilbasi.webp', ...['tabela', 'duvar', 'zemin'].map(k => u[k] !== 'klasik' && `art/${k}_${u[k]}.webp`), homeArt(u.tema)].filter(Boolean); }, bgCss = a => a.map(x => `url(${x})`).join(',');
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
function quests() {
  if (!S.q || S.q.d !== day()) { const n = Math.floor(Date.now() / 864e5); S.q = { d: day(), l: [0, 1, 2].map(i => ({ i: (n + i * 2) % 6, p: 0, c: false })) }; save(); }
  return S.q.l;
}
const track = (k, n = 1) => { if (k in S.sa) S.sa[k] += n; quests().forEach(q => { if (QUESTS[q.i].k === k) q.p = Math.min(QUESTS[q.i].n, q.p + n); }); };
const tier = a => a[4].filter(n => a[5]() >= n).length, achDot = () => ACH.some(a => tier(a) > (S.ac[a[0]] || 0));
const buzz = p => { try { S.vib && navigator.vibrate && navigator.vibrate(p); } catch {} };
const starSum = () => Object.values(S.st).reduce((a, b) => a + b, 0);

// ---------- parçacıklar ----------
const cv = $('fx'), cx = cv.getContext('2d'); let P = [], raf = 0; const coinI = new Image(), starI = new Image(); coinI.src = 'img/coin.webp'; starI.src = 'img/star.webp'; const fxI = {}; ['kalp', 'balon'].forEach(k => { fxI[k] = new Image(); fxI[k].src = `img/${k}.webp`; }); fxI.star = starI;
const COL = ['#ffcf33', '#ff5a5f', '#ffffff', '#3ddbc9', '#ff8fd0', '#8ee35b'], mid = e => { const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; };
const run = () => { if (!raf) raf = requestAnimationFrame(paint); };
function burst(x, y, n = 18, pow = 6, star) { if (calm) return; for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = pow * (.4 + Math.random()); P.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 3, r: star || fxI[S.use.fx] ? 14 + Math.random() * 12 : 5 + Math.random() * 7, c: COL[i % 6], l: 1, a, img: fxI[S.use.fx] || (star && i % 2 ? starI : null), o: i % 3 }); } P.push({ x, y, ring: 1, l: 1, vx: 0, vy: 0, a: 0, r: pow * 9 }); run(); }
function coins(x, y, to, n, done) { if (calm) { done && done(); return; } const [tx, ty] = mid(to); for (let i = 0; i < n; i++) P.push({ fly: 1, x0: x, y0: y, mx: x + (Math.random() - .5) * 180, my: y + (Math.random() - .5) * 160, tx, ty, t: -i * .05, l: 1, i, done: i === n - 1 && done }); run(); }
let lt = 0;
function paint(now) { const d = Math.min(2, devicePixelRatio || 1), k = Math.min(2.5, (now - (lt || now)) / 16.7 || 1); lt = now; if (cv.width !== Math.round(innerWidth * d)) cv.width = innerWidth * d; if (cv.height !== Math.round(innerHeight * d)) cv.height = innerHeight * d; cx.setTransform(d, 0, 0, d, 0, 0); cx.clearRect(0, 0, innerWidth, innerHeight);
  P = P.filter(p => p.l > 0); P.forEach(p => {
    if (p.fly) { p.t += .022 * k; if (p.t < 0) return; const t = Math.min(1, p.t), e = t * t * (3 - 2 * t), u = 1 - e, x = u * u * p.x0 + 2 * u * e * p.mx + e * e * p.tx, y = u * u * p.y0 + 2 * u * e * p.my + e * e * p.ty; cx.drawImage(coinI, x - 14, y - 14, 28, 28); if (t >= 1) { p.l = 0; if (p.i % 2 === 0) Snd.coin(0); p.done && p.done(); } return; }
    if (p.ring) { p.l -= .05 * k; cx.globalAlpha = Math.max(0, p.l) * .7; cx.strokeStyle = '#fff'; cx.lineWidth = 6 * p.l; cx.beginPath(); cx.arc(p.x, p.y, p.r * (1.3 - Math.max(0, p.l)), 0, 7); cx.stroke(); cx.globalAlpha = 1; return; }
    p.x += p.vx * k; p.y += p.vy * k; p.vy += .32 * k; p.vx *= .98; p.l -= .019 * k; p.a += .15 * k; cx.save(); cx.globalAlpha = Math.max(0, Math.min(1, p.l * 2)); cx.translate(p.x, p.y); cx.rotate(p.a);
    if (p.img) cx.drawImage(p.img, -p.r / 2, -p.r / 2, p.r, p.r); else { cx.fillStyle = p.c; if (p.o) cx.fillRect(-p.r / 2, -p.r / 3, p.r, p.r * .66); else { cx.beginPath(); cx.arc(0, 0, p.r / 2.2, 0, 7); cx.fill(); } } cx.restore(); });
  if (P.length) raf = requestAnimationFrame(paint); else { raf = lt = 0; } }

// ---------- pencere ve geçiş ----------
let open = false, wiping = false;
// yatay ekran (bilgisayar çerçevesi): raflar 2 satıra dizilir, komşuluk aynı kalır
const wide = () => innerWidth > innerHeight * 1.15, orient = () => document.body.classList.toggle('land', wide()); orient();
function dlg(title, html, acts) { open = true; $('box').innerHTML = `<h2>${title}</h2><div class="in">${html}<div class="acts"></div></div>`; $('box').style.animation = 'none'; void $('box').offsetWidth; $('box').style.animation = ''; const w = $('box').querySelector('.acts');
  acts.filter(Boolean).forEach(([t, f, cls = '', off]) => { const b = document.createElement('button'); b.className = cls === 'lnk' ? 'lnk' : 'btn ' + cls; b.innerHTML = t; b.disabled = !!off; b.onclick = () => { Snd.tap(); f(); }; w.append(b); }); $('dlg').hidden = false; }
const close = () => { open = false; $('dlg').hidden = true; }, cost = n => `<span class="c">${im('coin')}${n}</span>`;
function wipe(f) { if (wiping) return; if (calm) return f(); wiping = true; const w = $('wipe'); w.classList.remove('go'); void w.offsetWidth; w.classList.add('go'); Snd.wipe(); setTimeout(f, 460); setTimeout(() => { wiping = false; w.classList.remove('go'); }, 960); }
const show = id => ['home', 'map', 'game', 'splash', 'shop2', 'mini'].forEach(i => $(i).hidden = i !== id);

// ---------- market (ana ekran) ----------
const pool = () => BASE.concat(...DEPTS.filter(d => S.dep[d.id]).map(d => d.it));
const bonus = () => 1 + Object.values(S.dep).reduce((a, b) => a + b, 0) * PAY.dep + rankPay();
const depCost = d => { const l = S.dep[d.id] || 0; return l >= 3 ? null : Math.round(d.p * [1, 1.5, 2][l]); };
// ilerleme yolu: rakam yok; üstte 6 mekân, altta bu mekândaki 10 durak
const TICK = '<svg viewBox="0 0 20 20"><path d="M4 10.5l4 4 8-9" fill="none" stroke="#fff" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const lerp = (a, b, t) => a + (b - a) * t;
// dükkân: reyonlar ve süsler
function myshop() {
  G = null; show('home'); $('hc').textContent = S.coins; Snd.theme(0); $('crown').hidden = !S.fin || !!NY; $('crown').style.top = $('hat').style.top = DESK + 1 + '%'; $('hat').hidden = !NY;
  $('w1').src = `img/${WHO[S.lvl % 13]}.webp`; $('w2').src = `img/${WHO[(S.lvl + 5) % 13]}.webp`;
  // sahneyi ekrana oturt: tezgâh her ekran boyunda altta görünsün
  const W = $('home').clientWidth, H = $('home').clientHeight, h = W * 1690 / 780, st = $('stage'), wd = wide();
  if (wd) { const w = st.offsetWidth, sh = w * 1690 / 780; st.style.top = Math.min(0, Math.max(H - sh, H * .5 - sh * .5)) + 'px'; } else st.style.top = Math.min(0, Math.max(H - h, H - 26 - h * (DESK + 8) / 100)) + 'px';
  $('mouse').src = `img/${S.use.mas}.webp`; st.style.backgroundImage = bgCss(homeBg()); $('mouse').style.top = DESK + 1 + '%';
  $('deps').innerHTML = DEPTS.map((d, k) => { const lv = S.dep[d.id] || 0, c = depCost(d), [a, b, s, lo, hi] = POS[d.id], x0 = Math.min(lo[0], hi[0]), y0 = hi[1] - 1, w = b[0] - a[0], n = lv ? lv + 1 : 3, bw = hi[0] - lo[0], bh = lo[1] - y0;
    const X = x => (x - x0) / bw * 100 + '%', Y = y => (y - y0) / bh * 100 + '%';
    return `<button class="dep ${lv ? '' : 'off'} ${c && S.coins >= c ? 'can' : ''}" data-d="${d.id}" aria-label="${d.n}" style="left:${x0}%;top:${y0}%;width:${bw}%;height:${bh}%;z-index:${k >> 1}">${d.it.slice(0, n).map((t, i) => `<img class="p" src="img/${t}.webp" alt="" style="left:${X(n < 2 ? (a[0] + b[0]) / 2 : lerp(a[0] - 1, b[0] + 1, i / (n - 1)))};top:${Y(a[1])};width:${w / bw * (n > 3 ? 40 : 44)}%">`).join('')}<b style="left:${X(s[0])};top:${Y(s[1])}">${d.n}${lv ? im('star').repeat(lv) : im('coin') + c}</b></button>`; }).join('');
}
$('deps').onclick = e => { const b = e.target.closest('.dep'); if (!b) return; Snd.tap(); const d = DEPTS.find(x => x.id === b.dataset.d), l = S.dep[d.id] || 0, c = depCost(d);
  dlg(d.n, `<div class="sts" style="grid-template-columns:repeat(4,1fr);margin-top:14px">${d.it.map(i => `<div>${im(i)}</div>`).join('')}</div><p>${l ? $t(`Reyon ${l}. seviyede. `, `Tier ${l}. `) : $t('Bu 4 ürün raflara eklenir. ', 'Adds these 4 items to the shelves. ')}${c ? $t('Her seviye bölüm kazancını %2 artırır.', 'Each tier raises level earnings by 2%.') : $t('En üst seviyeye ulaştın.', 'You reached the top tier.')}</p>`, [c && [(l ? $t('Büyüt', 'Upgrade') : $t('Reyonu aç', 'Open department')) + cost(c), () => { S.coins -= c; S.dep[d.id] = l + 1; save(); close(); myshop(); Snd.win(); burst(...mid(document.querySelector(`[data-d=${d.id}]`)), 46, 9, 1); }, 'green', S.coins < c], [$t('Kapat', 'Close'), close, 'plain']]); };
$('play').onclick = () => { Snd.tap(); walkId++; S.mg && !S.run ? bonusAsk(() => pre(S.lvl)) : S.run ? wipe(() => start(S.run.level)) : kurAsk(() => pre(S.lvl)); };
function settings(game) { dlg(game ? $t('Mola', 'Paused') : $t('Ayarlar', 'Settings'), `<div style="height:14px"></div>${game ? '' : `<div class="lang" role="radiogroup" aria-label="Dil / Language">${[['tr', 'Türkçe'], ['en', 'English']].map(([k, n]) => `<button class="${LANG === k ? 'on' : ''}" role="radio" aria-checked="${LANG === k}" data-l="${k}">${n}</button>`).join('')}</div><div class="lang df" role="radiogroup" aria-label="${$t('Zorluk', 'Difficulty')}">${DIF.map((q, k) => `<button class="${dif() === k ? 'on' : ''}" role="radio" aria-checked="${dif() === k}" data-df="${k}">${q.n}</button>`).join('')}</div><p class="how dft">${DIF[dif()].d}</p>`}${[['mus', 'music', $t('Müzik', 'Music')], ['snd', 'sound', $t('Ses efektleri', 'Sound effects')], ['vib', 'vib', $t('Titreşim', 'Vibration')]].map(([k, i, t]) => `<button class="set ${S[k] ? 'on' : ''}" data-k="${k}" role="switch" aria-checked="${S[k]}">${im(i)}${t}</button>`).join('')}`,
  game ? [[$t('Devam et', 'Continue'), close, 'green'], [S.ws && G.level === S.lvl ? $t(`Baştan başla (${S.b.kal ? 'kalkan harcanır' : 'seri biter'})`, `Restart (${S.b.kal ? 'uses your shield' : 'ends your streak'})`) : G.level === S.lvl && e7live() && e7().n ? $t('Baştan başla (7’de 7 sıfırlanır)', 'Restart (7 in a Row resets)') : $t('Baştan başla', 'Restart'), () => { close(); breakStreak(G.level); wipe(() => start(G.level, true)); }, 'plain'], [$t('Ana menü', 'Main menu'), () => { close(); save(); wipe(() => home()); }, 'plain']] : [[$t('Tamam', 'OK'), close, 'green'], PHONE && !OLD && [$t('Telefona ekle', 'Add to phone'), () => { S.kur = Math.min(S.kur, S.lvl); close(); kurAsk(); }, 'green'], [$t('İlerlemeyi taşı', 'Move progress'), moveDlg, 'plain'], [$t('İlerlemeyi sıfırla', 'Reset progress'), resetAsk, 'lnk'], [$t('Lisanslar', 'Licenses'), lic, 'lnk']]);
  $('box').querySelectorAll('[data-l]').forEach(b => b.onclick = () => { if (b.dataset.l === LANG) return; Snd.tap(); S.lang = b.dataset.l; save(); wipe(() => location.reload()); });
  $('box').querySelectorAll('.set').forEach(b => b.onclick = () => { S[b.dataset.k] = !S[b.dataset.k]; b.classList.toggle('on', S[b.dataset.k]); b.setAttribute('aria-checked', S[b.dataset.k]); save(); Snd.set(S.snd, S.mus); Snd.tap(); buzz(30); }); }
// her şeyi siler; yalnızca müzik, ses ve titreşim tercihi kalır
function resetAsk() { dlg($t('Emin misin?', 'Are you sure?'), `<img class="big" style="margin-top:16px" src="img/sad.webp" alt="">${$t(`<p>Bölüm ${S.lvl}, ${S.coins} para, ${starSum()} yıldız ve aldığın her şey silinir. Bu geri alınamaz.</p>`, `<p>Level ${S.lvl}, ${S.coins} coins, ${starSum()} stars and everything you bought will be deleted. This cannot be undone.</p>`)}`, [[$t('Vazgeç', 'Cancel'), close, 'green'], [$t('Evet, sıfırla', 'Yes, reset'), () => { close(); wipe(() => {
  const b = { hint: 3, mag: 2, shuf: 2, frz: 2, jok: 0, kal: 0 }; Object.assign(S, { lvl: 1, coins: 0, b, dep: {}, gift: '', streak: 0, q: null, seen: {}, st: {}, ws: 0, own: {}, use: { mas: 'hamster', tema: 'klasik', fx: 'konfeti', tabela: 'klasik', duvar: 'klasik', zemin: 'klasik' }, deal: '', inc: [], run: null, fin: 0, fest: 0, sa: { match: 0, best: 0, cust: 0, box: 0, mini: 0, day: 0 }, ac: {}, an: {}, mg: 0, mb: {}, rk: 0, rt: 0, e7: S.e7 && { ...S.e7, n: 0 } }); save(); start(1); }); }, 'red']]); }
$('mouse').onclick = () => { Snd.tap(); dlg(masName(S.use.mas), `<img class="big" style="margin-top:16px" src="img/${S.use.mas}.webp" alt=""><p><b>${POWER[S.use.mas].n}</b><br>${powTxt(S.use.mas)}</p>`, [[$t('Tamam', 'OK'), close, 'green'], [$t('Diğer maskotlar', 'Other mascots'), () => { close(); wipe(() => { shop('mas'); back = myshop; }); }, 'plain']]); };
// ---------- ilerlemeyi taşıma ----------
// Tarayıcı kaydı her sitede ayrı tutar; bu kod bir linkteki ilerlemeyi diğerine götürür.
const MVSKIP = ['lang', 'snd', 'mus', 'vib', 'run', 'wk', 'kur'], sum = t => { let h = 7; for (let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) >>> 0; return h.toString(36); };
const b64 = u => btoa(Array.from(u, c => String.fromCharCode(c)).join('')).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''), unb = t => Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const pipe = async (u, T, k) => new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new T(k))).arrayBuffer());
async function moveCode() { const o = Object.fromEntries(Object.entries(S).filter(([k]) => !MVSKIP.includes(k))), u = new TextEncoder().encode(JSON.stringify(o)); let k = 'DM0', d = u; try { d = await pipe(u, CompressionStream, 'deflate-raw'); k = 'DM1'; } catch {} const t = b64(d); return `${k}.${t}.${sum(t)}`; }
async function readCode(x) { const m = /(DM[01])\.([\w-]+)\.([0-9a-z]+)/.exec(String(x).replace(/\s+/g, '')); if (!m || sum(m[2]) !== m[3]) return null; try { let u = unb(m[2]); if (m[1] === 'DM1') u = await pipe(u, DecompressionStream, 'deflate-raw'); const o = JSON.parse(new TextDecoder().decode(u)); return Number.isInteger(o.lvl) && o.lvl > 0 && Number.isFinite(o.coins) && o.st && typeof o.st === 'object' ? o : null; } catch { return null; } }
function moveDlg() {
  dlg($t('İlerlemeyi taşı', 'Move progress'), `<p>${$t('İlerlemen oynadığın sitede ve tarayıcıda saklanır. Başka linkten ya da telefondan devam etmek için kodu götür.', 'Your progress is kept on this site and browser. Take the code with you to continue from another link or phone.')}</p>`, [[$t('Kodumu al', 'Get my code'), getCode, 'green'], [$t('Kod yapıştır', 'Paste a code'), () => putCode(), 'gold'], [$t('Kapat', 'Close'), close, 'plain']]);
}
// eski adres: kaydı olan önce kodunu alır, sonra yeni adrese geçer
async function moved() {
  $('load').parentNode.hidden = true; const c = await moveCode();
  dlg($t('Yeni adresimiz var!', 'We have moved!'), `<p>${$t(`İlerlemen duruyor: <b>bölüm ${S.lvl}, ${S.coins} para</b>. Kodunu kopyala, yeni adreste yapıştır.`, `Your progress is safe: <b>level ${S.lvl}, ${S.coins} coins</b>. Copy your code and paste it at the new address.`)}</p><textarea class="mvc" id="mvc" readonly rows="3">${c}</textarea><p class="how" id="mvi">${$t('Yeni adreste "Daha önce oynadım, ilerlememi getir"e bas. Görünmezse: Ayarlar → İlerlemeyi taşı → Kod yapıştır.', 'At the new address tap "I played before, bring my progress". If you do not see it: Settings → Move progress → Paste a code.')}</p>`, [[$t('1. Kodu kopyala', '1. Copy the code'), () => copyCode(c), 'green'], [$t('2. Yeni adrese git', '2. Go to the new address'), () => { location.href = ITCH; }, 'gold']]);
}
async function copyCode(c) {
  const t = $('mvc'); let ok = false; try { await navigator.clipboard.writeText(c); ok = true; } catch { t.focus(); t.select(); t.setSelectionRange(0, c.length); try { ok = document.execCommand('copy'); } catch {} }
  $('mvi').textContent = !ok ? $t('Kutudaki yazıya uzun basıp kopyala.', 'Long-press the text in the box to copy it.') : OLD ? $t('Kopyalandı! Şimdi yeni adrese git, "Daha önce oynadım, ilerlememi getir"e basıp yapıştır.', 'Copied! Now go to the new address, tap "I played before, bring my progress" and paste it.') : $t('Kopyalandı! Kendine mesaj olarak atabilirsin.', 'Copied! You can send it to yourself.');
}
// oyundan teklif: 2. bölüm bitince, "Sonra" denirse 10 bölüm sonra bir kez daha
const kurDue = () => PHONE && !OLD && S.lvl >= S.kur;
async function kurAsk(then = () => {}) {
  if (!kurDue()) return then();
  const u = `${APPURL}#${LANG}&kur=${await moveCode()}`; if (open) return then();
  const later = () => { S.kur = S.kur === 3 ? S.lvl + 10 : 1e9; save(); close(); then(); };
  dlg($t('Telefonuna ekle!', 'Add it to your phone!'), `<img class="kuri" src="icon-180.png" alt=""><p>${$t('Oyun ana ekranında dursun. Link aramadan, simgesine basıp tam ekran oyna.', 'Keep the game on your home screen. Tap the icon and play full screen, no link needed.')}</p><p class="how">${$t(`İlerlemen de gelir: bölüm ${S.lvl}, ${S.coins} para`, `Your progress comes along: level ${S.lvl}, ${S.coins} coins`)}</p>`, [[$t('Telefona ekle', 'Add to phone'), () => { const w = window.open(u, '_blank'); S.kur = 1e9; save(); dlg($t('Diğer sayfada açıldı', 'Opened in another tab'), `<img class="kuri" src="icon-180.png" alt=""><p>${$t('Oradaki adımları yap, sonra oyuna ana ekranındaki simgeden gir.', 'Follow the steps there, then open the game from the icon on your home screen.')}</p>${w ? '' : `<p class="how"><a href="${u}" target="_blank" style="color:#0a6f9c;font-weight:800">${$t('Açılmadıysa buraya bas', 'Tap here if it did not open')}</a></p>`}`, [[$t('Burada devam et', 'Keep playing here'), () => { close(); then(); }, 'plain']]); }, 'green'], [$t('Sonra', 'Later'), later, 'plain']]);
}
// kurulum sayfası (kendi adresimizde)
async function kurLoad() {
  try { localStorage.setItem('dm-app', '1'); } catch {}
  const o = KUR && await readCode(KUR); if (!o || o.lvl <= S.lvl) return;
  try { const b = localStorage.getItem(KEY); if (b && S.lvl > 1) localStorage.setItem(KEY + '-yedek', b); } catch {}
  const keep = Object.fromEntries(MVSKIP.map(k => [k, S[k]])); Object.keys(S).forEach(k => { if (!(k in o)) delete S[k]; }); Object.assign(S, o, keep, { run: null, lang: LANG }); save();
}
function kurPage(go) {
  $('load').parentNode.hidden = true;
  // iPhone'da kurulan oyunun kaydı Safari'den ayrıdır: manifest'i çekince simge bu adresi (kodla birlikte) açar
  if (IOS) document.querySelector('link[rel=manifest]')?.remove();
  const done = () => dlg($t('Kuruldu!', 'Installed!'), `<img class="kuri" src="icon-180.png" alt=""><p>${$t('Artık ana ekranındaki Dükkan Macerası simgesinden girebilirsin.', 'You can now open Dükkan Macerası from your home screen.')}</p>`, [[$t('Oyna', 'Play'), () => { close(); go(); }, 'green']]);
  addEventListener('appinstalled', done, { once: true });
  const steps = a => `<ol class="kurs">${a.map(x => `<li><span>${x}</span></li>`).join('')}</ol>`, skip = [$t('Kurmadan oyna', 'Play without adding'), () => { close(); go(); }, 'lnk'], prog = `<p class="how">${$t(`İlerlemen geldi: bölüm ${S.lvl}, ${S.coins} para`, `Your progress is here: level ${S.lvl}, ${S.coins} coins`)}</p>`, head = $t('Telefonuna ekle', 'Add to your phone'), ico = '<img class="kuri" src="icon-180.png" alt="">';
  const hand = () => dlg(head, ico + steps([$t('Tarayıcının <b>⋮</b> menüsüne bas', 'Open the browser menu <b>⋮</b>'), $t('<b>Ana ekrana ekle</b> ya da <b>Uygulamayı yükle</b>’yi seç', 'Choose <b>Add to Home screen</b> or <b>Install app</b>'), $t('<b>Ekle</b> ya da <b>Yükle</b>’ye bas', 'Tap <b>Add</b> or <b>Install</b>')]) + prog, [skip]);
  if (INAPP) return dlg(head, ico + `<p>${$t('Bu pencereden eklenemiyor. Önce sayfayı tarayıcında aç:', 'It cannot be added from this window. Open the page in your browser first:')}</p>` + steps([$t('Üstteki <b>⋮</b> ya da <b>•••</b> menüsüne bas', 'Open the <b>⋮</b> or <b>•••</b> menu at the top'), $t(`<b>${IOS ? 'Safari’de' : 'Chrome’da'} aç</b> ya da <b>Tarayıcıda aç</b>’ı seç`, `Choose <b>Open in ${IOS ? 'Safari' : 'Chrome'}</b> or <b>Open in browser</b>`)]) + prog, [skip]);
  if (IOS) return dlg(head, ico + steps([$t('Safari’de <b>Paylaş</b> simgesine bas (görünmüyorsa önce <b>•••</b>)', 'In Safari tap <b>Share</b> (if you do not see it, tap <b>•••</b> first)'), $t('<b>Ana Ekrana Ekle</b>’yi seç', 'Choose <b>Add to Home Screen</b>'), $t('<b>Ekle</b>’ye bas', 'Tap <b>Add</b>')]) + prog, [skip]);
  dlg(head, ico + `<p>${$t('Tek dokunuşla ana ekranına ekle.', 'One tap and it is on your home screen.')}</p>` + prog, [[$t('Yükle', 'Install'), async () => { if (!kurEv) return hand(); const e = kurEv; kurEv = null; try { await e.prompt(); const c = await e.userChoice; if (c.outcome === 'accepted') dlg($t('Yükleniyor…', 'Installing…'), ico + `<p>${$t('Birazdan ana ekranında görünür, birkaç saniye sürebilir.', 'It will appear on your home screen in a few seconds.')}</p>`, [[$t('Bu arada oyna', 'Play meanwhile'), () => { close(); go(); }, 'plain']]); } catch { hand(); } }, 'green'], skip]);
}
async function getCode() {
  const c = await moveCode(); dlg($t('Kodun', 'Your code'), `<p>${$t(`Bölüm ${S.lvl}, ${S.coins} para, ${starSum()} yıldız`, `Level ${S.lvl}, ${S.coins} coins, ${starSum()} stars`)}</p><textarea class="mvc" id="mvc" readonly rows="4">${c}</textarea><p class="how" id="mvi">${$t('Kopyala, diğer linkte Ayarlar → İlerlemeyi taşı → Kod yapıştır.', 'Copy it, then on the other link open Settings → Move progress → Paste a code.')}</p>`, [[$t('Kopyala', 'Copy'), () => copyCode(c), 'green'], [$t('Kapat', 'Close'), close, 'plain']]);
}
function putCode(done) {
  dlg($t('Kod yapıştır', 'Paste a code'), `<p>${$t('Diğer linkten aldığın kodu buraya yapıştır.', 'Paste the code you got on the other link.')}</p><textarea class="mvc" id="mvc" rows="4" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="DM1…"></textarea><p class="how" id="mvi" style="color:#c4202b"></p>`, [[$t('Devam', 'Continue'), async () => {
    const o = await readCode($('mvc').value); if (!o) return void ($('mvi').textContent = $t('Bu kod eksik ya da yanlış. Baştan sona kopyaladığından emin ol.', 'This code is incomplete or wrong. Make sure you copied all of it.'));
    const st = Object.values(o.st).reduce((a, b) => a + (+b || 0), 0), use = () => { const keep = Object.fromEntries(MVSKIP.map(k => [k, S[k]])); Object.keys(S).forEach(k => { if (!(k in o)) delete S[k]; }); Object.assign(S, o, keep, { run: null }); S.lang = S.lang || LANG; save(); close(); location.reload(); };
    dlg($t('Bu ilerleme gelsin mi?', 'Bring this progress?'), `<div class="gain" style="margin-top:16px">${$t(`Bölüm ${o.lvl}`, `Level ${o.lvl}`)}</div><p>${$t(`${o.coins} para, ${st} yıldız`, `${o.coins} coins, ${st} stars`)}${S.lvl > 1 ? $t(`<br><b>Buradaki ilerlemen (bölüm ${S.lvl}) silinir.</b>`, `<br><b>Your progress here (level ${S.lvl}) will be replaced.</b>`) : ''}</p>`, [[$t('Evet, getir', 'Yes, bring it'), use, 'green'], [$t('Vazgeç', 'Cancel'), close, 'plain']]);
  }, 'green'], [$t('Vazgeç', 'Cancel'), close, 'lnk']]);
}
$('bSet').onclick = () => { Snd.tap(); settings(); };
// yeni zorluk bir sonraki bölümde geçerli olur
$('box').addEventListener('click', e => { const b = e.target.closest('[data-df]'); if (!b || !$('box').contains(b)) return; Snd.tap(); S.dif = +b.dataset.df; save(); settings(); });
$('bGift').onclick = () => { Snd.tap(); const got = S.gift === day(), y = new Date(); y.setDate(y.getDate() - 1); const n = got ? S.streak : S.gift === day(y) ? S.streak + 1 : 1, pos = (n - 1) % 7, c = DAYS[pos], k = ['hint', 'mag', 'shuf', 'frz'][n % 4];
  const row = `<div class="days">${[0, 1, 2, 3, 4, 5, 6].map(i => `<div class="${i < pos || (got && i === pos) ? 'on' : i === pos ? 'now' : ''}">${$t(`${i + 1}. gün`, `Day ${i + 1}`)}${im(i === 6 ? 'gift' : 'coin')}${DAYS[i]}</div>`).join('')}</div>`;
  if (got) return dlg($t('Günlük hediye', 'Daily gift'), `${row}${$t(`<p>Bugünkünü aldın, yarın yenisi var.</p>`, `<p>You got today’s gift. Come back tomorrow for a new one.</p>`)}`, [[$t('Tamam', 'OK'), close, 'green']]);
  dlg($t('Günlük hediye', 'Daily gift'), `${row}<div class="gain">${im('coin')}${c} ${im({ hint: 'bulb', mag: 'magnet', shuf: 'shuffle', frz: 'hourglass' }[k])}1</div>`, [[$t('Al', 'Collect'), () => { S.gift = day(); S.streak = n; S.sa.day = Math.max(S.sa.day, n); S.coins += c; S.b[k]++; save(); close(); home(); $('coins').textContent = S.coins - c; coins(innerWidth / 2, innerHeight / 2, $('coins'), 10, () => $('coins').textContent = S.coins); }, 'green']]); };
function questDlg() { dlg($t('Günün görevleri', 'Daily quests'), `<div style="height:14px"></div>${quests().map((q, i) => { const Q = QUESTS[q.i]; return `<div class="q">${im(Q.i)}<span>${Q.t}</span><span class="bar"><i style="width:${q.p / Q.n * 100}%"></i><b>${q.p}/${Q.n}</b></span><button class="btn green" data-q="${i}" ${q.c || q.p < Q.n ? 'disabled' : ''}>${q.c ? $t('Alındı', 'Claimed') : `<span class="c" style="margin:0">${im('coin')}${Q.r}</span>`}</button></div>`; }).join('')}`, [[$t('Kapat', 'Close'), close, 'plain']]);
  $('box').querySelectorAll('[data-q]').forEach(b => b.onclick = () => { const q = quests()[b.dataset.q]; q.c = true; S.coins += QUESTS[q.i].r; save(); burst(...mid(b), 24, 6, 1); Snd.coin(); home(); questDlg(); }); }
$('bQuest').onclick = () => { Snd.tap(); questDlg(); };
function lic() { fetch($t('lisanslar.txt', 'licenses.txt')).then(r => r.text()).then(t => { dlg($t('Lisanslar', 'Licenses'), '<pre></pre>', [[$t('Kapat', 'Close'), close, 'plain']]); $('box').querySelector('pre').textContent = t; }).catch(() => {}); }

// ---------- mağaza ----------
let tab = 'yar';
function shop(t) {
  tab = t || tab; show('shop2'); $('sc').textContent = S.coins; $('tabs').innerHTML = [['yar', $t('Yardımcılar', 'Boosters')], ['mas', $t('Maskot', 'Mascot')], ['tema', $t('Süsleme', 'Decor')], ['fx', $t('Efekt', 'Effect')]].map(([k, n]) => `<button class="${tab === k ? 'on' : ''}" data-t="${k}">${n}</button>`).join('');
  const buy = (c, a, off) => `<button class="btn ${S.coins >= c ? 'green' : 'plain'}" ${a} ${off ? 'disabled' : ''}>${off || `<span class="c" style="margin:0">${im('coin')}${c}</span>`}</button>`;
  let h = '';
  if (tab === 'yar') {
    const n = Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5), g = GOODS[n % 6], c = Math.round(g[4] * 2 * .6 / 5) * 5, got = S.deal === day();
    h = `<div class="deal"><div class="art">${im(g[1])}<b>x2</b></div><div>${$t(`<h3>Günün fırsatı</h3><p>2 adet ${g[2]}, yüzde 40 indirimli</p>`, `<h3>Deal of the day</h3><p>2 × ${g[2]}, 40% off</p>`)}</div>${buy(c, `data-deal="${g[0]}" data-c="${c}"`, got && $t('Alındı', 'Claimed'))}</div>`
      + PACKS.map(([t, o, c], i) => `<div class="pack"><h3>${t} <small>${$t(`%${PACKS[i][3] * 100} indirimli`, `${PACKS[i][3] * 100}% off`)}</small></h3><div class="row">${Object.entries(o).map(([k, v]) => `<span>${im(GOODS.find(x => x[0] === k)[1])}<b>${v}</b></span>`).join('')}</div>${buy(c, `data-pack="${i}"`)}</div>`).join('')
      + '<div class="grid">' + GOODS.map(([k, i, n, d, c]) => `<div class="card"><em>${S.b[k]}</em>${im(i)}<h3>${n}</h3><p>${d}</p>${buy(c, `data-one="${k}"`)}</div>`).join('') + '</div>';
  } else h = (tab === 'tema' ? ['tema', 'tabela', 'duvar', 'zemin'] : [tab]).map(g => `${tab === 'tema' ? `<h2 class="gh">${DECO[g][0]}</h2>` : ''}<div class="grid ${g}">` + DECO[g][1].map(([id, n, c, rt]) => { const on = S.use[g] === id, o = owns(g, id); return `<div class="card ${on ? 'sel' : ''}">${tab === 'tema' ? `<i class="pv ${g}" style="background-image:${bgCss(homeBg({ [g]: id }, 1))}"></i>` : im(id)}<h3>${n}</h3>${g === 'mas' ? `<p><b>${POWER[id].n}</b><br>${powTxt(id)}</p>` : ''}${o ? `<button class="btn ${on ? 'plain' : ''}" data-g="${g}" data-use="${id}" ${on ? 'disabled' : ''}>${on ? $t('Seçili', 'Selected') : $t('Seç', 'Select')}</button>` : rt ? `<button class="btn plain rtl" disabled>${im('rut' + rt)}${$t(`${RUT[rt - 1][0]} rütbesi`, `${RUT[rt - 1][0]} title`)}</button>` : buy(c, `data-g="${g}" data-deco="${id}"`)}</div>`; }).join('') + '</div>').join('');
  $('shelf').innerHTML = h;
}
function spend(c, b) { if (S.coins < c) { Snd.bad(); dlg($t('Para yetmiyor', 'Not enough coins'), `<div class="gain" style="margin-top:16px">${im('coin')}${c - S.coins}</div>${$t(`<p>Bu kadar daha lazım. Senin kazancınla yaklaşık <b>`, `<p>That is how much you still need. At your pace, about <b>`)}${Math.max(1, Math.ceil((c - S.coins) / ((S.inc || [100]).reduce((a, b) => a + b, 0) / (S.inc || [100]).length)))}${$t(` bölüm</b> eder.</p>`, ` levels</b>.</p>`)}`, [[$t('Oynamaya git', 'Go play'), () => { close(); wipe(() => home()); }, 'green'], [$t('Kapat', 'Close'), close, 'lnk']]); return false; } S.coins -= c; const p = mid(b); burst(...p, 26, 7, 1); Snd.coin(); buzz(25); return true; }
$('tabs').onclick = e => { const b = e.target.closest('[data-t]'); if (b) { Snd.tap(); shop(b.dataset.t); $('shelf').scrollTop = 0; } };
$('shelf').onclick = e => { const b = e.target.closest('button'); if (!b || b.disabled) return; const d = b.dataset;
  if (d.one) { if (spend(GOODS.find(x => x[0] === d.one)[4], b)) S.b[d.one]++; else return; }
  else if (d.deal) { if (S.deal !== day() && spend(+d.c, b)) { S.b[d.deal] += 2; S.deal = day(); } else return; }
  else if (d.pack) { const p = PACKS[d.pack]; if (spend(p[2], b)) for (const k in p[1]) S.b[k] += p[1][k]; else return; }
  else if (d.use) { S.use[d.g] = d.use; Snd.bell(); if (d.g === 'fx') burst(...mid(b), 30, 8, 1); }
  else if (d.deco) { const [id, n, c] = DECO[d.g][1].find(x => x[0] === d.deco); if (S.coins < c) return spend(c, b);
    const k = d.g; return dlg(n, `${tab === 'tema' ? `<i class="pv big2 ${k}" style="background-image:${bgCss(homeBg({ [k]: id }, 1))}"></i>` : `<img class="big" style="margin-top:16px" src="img/${id}.webp" alt="">`}${k === 'mas' ? `<p><b>${POWER[id].n}</b><br>${powTxt(id)}</p>` : ''}`, [[$t('Satın al', 'Buy') + cost(c), () => { const x = $('box').querySelector('.btn'); if (!spend(c, x)) return; (S.own[k] = S.own[k] || []).push(id); S.use[k] = id; save(); close(); shop(); Snd.win(); }, 'green'], [$t('Vazgeç', 'Cancel'), close, 'plain']]); }
  save(); const y = $('shelf').scrollTop; shop(); $('shelf').scrollTop = y; };
$('bShop').onclick = $('pCoin').onclick = () => { Snd.tap(); wipe(() => { shop('yar'); back = () => home(); }); };
let back = () => home(); $('sBack').onclick = () => { Snd.tap(); wipe(back); };
$('bMy').onclick = () => { Snd.tap(); wipe(myshop); }; $('hBack').onclick = () => { Snd.tap(); wipe(() => home()); }; $('bDeco').onclick = () => { Snd.tap(); wipe(() => { shop('tema'); back = myshop; }); };

// ---------- başarımlar ----------
const TIER = ['#c98a55', '#aab6c2', '#f3b51c'];
function achDlg(y = 0) {
  dlg($t('Başarımlar', 'Achievements'), `<div style="height:14px"></div>${ACH.map((a, i) => { const t = tier(a), c = S.ac[a[0]] || 0, k = Math.min(2, c), v = a[5](), n = a[4][k], all = c >= 3; return `<div class="q ac">${im(a[1])}<span><b>${a[2]}</b>${all ? $t('Hepsi tamam', 'All done') : a[3](n)}<i class="md">${TIER.map((x, j) => `<u style="background:${j < c ? x : '#e4d6bd'}"></u>`).join('')}</i></span><span class="bar"><i style="width:${Math.min(100, v / n * 100)}%"></i><b>${Math.min(v, n)}/${n}</b></span><button class="btn green" data-a="${i}" ${all || t <= c ? 'disabled' : ''}>${all ? TICK : `<span class="c" style="margin:0">${im('coin')}${achPay(a[0], k)}</span>`}</button></div>`; }).join('')}`, [[$t('Kapat', 'Close'), () => { close(); home(); }, 'plain']]);
  const box = $('box').querySelector('.in'); box.scrollTop = y;
  $('box').querySelectorAll('[data-a]').forEach(b => b.onclick = () => { const a = ACH[b.dataset.a], c = S.ac[a[0]] || 0; if (tier(a) <= c) return; S.coins += achPay(a[0], c); S.ac[a[0]] = c + 1; S.an[a[0]] = Math.max(S.an[a[0]] || 0, c + 1); save(); burst(...mid(b), 26, 7, 1); Snd.coin(); Snd.win(); $('coins').textContent = S.coins; achDlg(box.scrollTop); });
}
$('bAch').onclick = () => { Snd.tap(); achDlg(); };

// ---------- rank ve rütbe ekranı ----------
// rozet: her rankta rengi değişen kalkan; Usta'dan sonra üstüne yıldız eklenir
const BDG = [['#c9d3da', '#7d8a95'], ['#8fe06a', '#3f9f25'], ['#6cc4ff', '#1479c9'], ['#c3a4ff', '#5b3fd6'], ['#ff9d8f', '#c4202b'], ['#ffe07a', '#e08a08']];
const badge = i => { const [a, b] = BDG[Math.min(i, 5)], n = Math.max(1, Math.min(3, i - 2)), st = x => `<path transform="translate(${x} 19) scale(${n > 2 ? .62 : .8})" d="M0-8l2.4 5 5.4.7-4 3.8 1 5.4L0 4.3l-4.8 2.6 1-5.4-4-3.8 5.4-.7z" fill="#fff"/>`; return `<svg class="bdg" viewBox="0 0 40 44" aria-hidden="true"><path d="M20 2l16 5v14c0 10-7 17-16 21C11 38 4 31 4 21V7z" fill="${b}" stroke="#fff" stroke-width="3.5" stroke-linejoin="round"/><path d="M20 5.5l12.5 4V21c0 8-5.5 13.5-12.5 17z" fill="${a}"/><path d="M20 5.5L7.500 9.500V21c0 8 5.5 13.5 12.5 17z" fill="${a}" opacity=".72"/>${i ? (n === 1 ? st(20) : n === 2 ? st(13.5) + st(26.5) : st(11) + st(20) + st(29)) : ''}</svg>`; };
function career(t = 'rank') {
  const done = S.lvl - 1, k = rankNo(), a0 = rankAt(k), a1 = rankAt(k + 1), n = rutStars(), rt = S.rt, li = p => p.map(([i, x]) => `<span class="pk">${im(i)}${x}</span>`).join('');
  const rows = t === 'rank' ? `<div class="q now2"><i class="bg">${badge(k)}</i><span><b>${rankName(k)}</b></span><span class="bar"><i style="width:${(done - a0) / (a1 - a0) * 100}%"></i><b>${$t(`${rankName(k + 1)} için ${a1 - done} bölüm`, `${a1 - done} ${a1 - done === 1 ? 'level' : 'levels'} to ${rankName(k + 1)}`)}</b></span></div>` + Array.from({ length: Math.max(5, k + 1) }, (_, j) => j + 1).filter(i => i <= 5 || i === k + 1).map(i => `<div class="rk ${i <= k ? 'on' : ''}"><i class="bg">${badge(i)}</i><div><b>${rankName(i)}<small>${$t(`${rankAt(i)} bölüm`, `${rankAt(i)} levels`)}</small></b>${li(rankPerks(i))}</div>${i <= k ? `<i class="tk">${TICK}</i>` : ''}</div>`).join('')
    : `<div class="q now2">${im(rt ? 'rut' + rt : 'star')}<span><b>${rt ? RUT[rt - 1][0] : $t('Henüz rütben yok', 'No title yet')}</b></span><span class="bar"><i style="width:${Math.min(100, n / (RUT[rt] || RUT[4])[1] * 100)}%"></i><b>${n}/${(RUT[rt] || RUT[4])[1]} ${$t('yıldız', 'stars')}</b></span></div>` + RUT.map((q, i) => `<div class="rk ${i < rt ? 'on' : ''}">${im('rut' + (i + 1))}<div><b>${q[0]}<small>${im('star')}${q[1]}</small></b>${li([...(q[2] ? [['coin', $t(`${q[2]} para`, `${q[2]} coins`)]] : []), ...(q[3] ? [[{ frame: 'kalp', mas: 'ejder', tabela: 'tac' }[q[3]], q[4]]] : [])])}</div>${i < rt ? `<i class="tk">${TICK}</i>` : ''}</div>`).join('') + `<p class="how">${$t('İlk 100 bölümün yıldızları sayılır. Eski bir bölümü 3 yıldızla geçersen eksik yıldızları alırsın.', 'Stars from the first 100 levels count. Replay an old level with 3 stars to collect the ones you missed.')}</p>`;
  dlg($t('Rank ve Rütbe', 'Rank & Title'), `<div class="lang" style="margin-top:14px">${[['rank', $t('Rank', 'Rank')], ['rut', $t('Rütbe', 'Title')]].map(([i, x]) => `<button class="${t === i ? 'on' : ''}" data-c="${i}">${x}</button>`).join('')}</div>${rows}`, [[$t('Kapat', 'Close'), close, 'plain']]);
  $('box').querySelectorAll('[data-c]').forEach(b => b.onclick = () => { Snd.tap(); career(b.dataset.c); });
}
$('bRank').onclick = () => { Snd.tap(); career(); };
// ---------- 7'de 7: hafta sonu etkinliği ----------
// Cumartesi ve pazar (Türkiye saati) üst üste 7 yeni bölüm. Kaybeden başa döner; her ödül hafta sonunda bir kez verilir.
const E7 = { 3: { c: B(.5) }, 5: { c: B(1), b: ['mag', 1] }, 7: { c: B(5), b: ['jok', 2] } }, E7MIN = 6;
const e7on = () => S.lvl >= E7MIN && [0, 6].includes((Math.floor((Date.now() + 3 * 36e5) / 864e5) + 4) % 7), e7 = () => { if (!S.e7 || S.e7.id !== weekId()) S.e7 = { id: weekId(), n: 0, top: 0, got: 0, seen: 0 }; return S.e7; };
const e7live = () => e7on() && e7().got < 7, e7next = () => [3, 5, 7].find(k => k > e7().got);
function e7win() { if (!e7live()) return; const e = e7(); e.n = Math.min(7, e.n + 1); e.top = Math.max(e.top, e.n); }
function e7lose() { if (e7live()) e7().n = 0; }
const e7gift = k => `<u class="g7">${im('coin')}${E7[k].c}</u>${E7[k].b ? ` <u class="g7">${im({ mag: 'magnet', jok: 'joker' }[E7[k].b[0]])}${E7[k].b[1]}</u>` : ''}`;
const e7row = () => { const e = e7(); return `<div class="e7">${[1, 2, 3, 4, 5, 6, 7].map(i => `<span class="${i <= e.n ? 'on' : ''} ${E7[i] ? 'p' : ''}">${E7[i] ? im(i <= e.got ? 'star' : 'gift') : i}${i === e.n ? `<i>${im(S.use.mas)}</i>` : ''}</span>`).join('')}</div>`; };
const e7left = () => { const h = Math.max(0, weekEnd() - Date.now()) / 36e5; return h >= 1 ? $t(`${Math.floor(h)} saat`, `${Math.floor(h)}h`) : $t(`${Math.ceil(h * 60)} dakika`, `${Math.ceil(h * 60)}m`); };
function e7dlg(then) {
  const e = e7(), done = e.got >= 7; if (!e.seen) { e.seen = 1; save(); }
  dlg($t('7’de 7', '7 in a Row'), `<img class="big" style="margin-top:14px" src="img/bayrak.webp" alt=""><p style="margin-bottom:8px">${done ? $t('Büyük sandığı kaptın! Haftaya cumartesi yeniden.', 'You won the big chest! Back next Saturday.') : $t('<b>Üst üste 7 yeni bölüm geç!</b><br>Bir bölümü kaybedersen başa dönersin.', '<b>Win 7 new levels in a row!</b><br>Lose one and you start over.')}</p>${e7row()}<div class="e7p">${[3, 5, 7].map(k => `<span class="${k <= e.got ? 'ok' : ''}"><b>${k}</b>${e7gift(k)}</span>`).join('')}</div>${done ? '' : `<p class="how">${im('clock')} ${$t(`Bitmesine ${e7left()}`, `${e7left()} left`)}</p>`}`, [done ? [$t('Tamam', 'OK'), close, 'green'] : [$t('Haydi!', 'Let’s go!'), () => { close(); then ? then() : S.mg || S.run ? $('play').click() : pre(S.lvl); }, 'green'], !done && !then && [$t('Kapat', 'Close'), close, 'lnk']]);
}
$('b7').onclick = () => { Snd.tap(); e7dlg(); };

// bekleyen kutlamalar sırayla gelir: sandık, yeni rank, yeni rütbe. Ödül verilir verilmez kaydedilir.
function parties(then) {
  const next = () => parties(then), boom = () => { Snd.win(); buzz([30, 50, 30, 50, 90]); [.2, .5, .8].forEach((x, i) => setTimeout(burst, 200 + i * 220, innerWidth * x, innerHeight * .28, 46, 10, 1)); };
  if (S.fest) return fest(next);
  if (e7on() && e7next() && e7().n >= e7next()) { const e = e7(), m = e7next(), p = E7[m]; e.got = m; S.coins += p.c; if (p.b) S.b[p.b[0]] = (S.b[p.b[0]] || 0) + p.b[1]; save(); boom();
    return dlg(m === 7 ? $t('7’de 7 yaptın!', '7 in a row!') : $t(`Üst üste ${m}!`, `${m} in a row!`), `<img class="big" style="margin-top:14px" src="img/${m === 7 ? 'trophy' : 'gift'}.webp" alt="">${e7row()}<div class="gain">${e7gift(m)}</div>${m < 7 ? `<p>${$t(`${7 - m} bölüm daha geçersen büyük sandık senin.`, `${7 - m} more wins and the big chest is yours.`)}</p>` : ''}`, [[$t('Al', 'Collect'), () => { close(); next(); }, 'green']]); }
  const k = rankNo();
  if (k > S.rk) { const from = S.rk + 1; let c = 0; for (let i = from; i <= k; i++) if (i > 5) c += RKPAY; S.rk = k; S.coins += c; save(); boom();
    const p = []; for (let i = from; i <= Math.min(k, 5); i++) p.push(...rankPerks(i).filter(x => !(x[0] === 'hand' && i === 1 && k >= 4) && !(x[0] === 'coin' && i === 3 && k >= 5))); if (c) p.push(['coin', $t(`${c} para`, `${c} coins`)]);
    return dlg($t('Yeni rank!', 'New rank!'), `<div class="bigb">${badge(k)}</div><div class="gain" style="font-size:30px">${rankName(k)}</div>${p.map(([i, x]) => `<div class="mrow">${im(i)}<span>${i.startsWith('j_') ? `<b>${x}</b>${JOK[i.slice(2)][1]}` : `<b>${x}</b>`}</span></div>`).join('')}`, [[$t('Süper', 'Great'), () => { close(); next(); }, 'green']]); }
  if (rutNo() > S.rt) { const q = RUT[S.rt++], n = S.rt; S.coins += q[2]; if (q[3] === 'mas' || q[3] === 'tabela') { const id = q[3] === 'mas' ? 'ejder' : 'tac', o = S.own[q[3]] = S.own[q[3]] || []; if (!o.includes(id)) o.push(id); } save(); boom();
    const use = q[3] === 'mas' ? 'ejder' : q[3] === 'tabela' ? 'tac' : '';
    return dlg($t('Yeni rütbe!', 'New title!'), `<img class="big" style="margin-top:14px" src="img/rut${n}.webp" alt=""><div class="gain" style="font-size:30px;margin-bottom:4px">${q[0]}</div>${q[2] ? `<div class="gain">${im('coin')}+${q[2]}</div>` : ''}${q[3] ? `<div class="mrow">${im({ frame: 'kalp', mas: 'ejder', tabela: 'tac' }[q[3]])}<span><b>${q[4]}</b>${q[3] === 'mas' ? POWER.ejder.n + ': ' + powTxt('ejder') : q[3] === 'frame' ? $t('Ana menüdeki resminin çevresinde görünür.', 'Shown around your picture on the main menu.') : ''}</span></div>` : ''}`, [[use ? $t('Hemen kullan', 'Use it now') : $t('Al', 'Collect'), () => { if (use) { S.use[q[3]] = use; save(); } close(); next(); }, 'green'], use && [$t('Sonra', 'Later'), () => { close(); next(); }, 'lnk']]); }
  then();
}

// ---------- haftalık sıralama ----------
// Firebase bilgileri girilince açılır; boşken düğme görünmez. Yalnız takma ad, puan, maskot, rank ve rütbe gider.
const FB = window.DM_FB || null, LB = { win: 10, star: 5, mini: 5, prize: [B(10), B(5), B(3)] };
const weekId = (t = Date.now()) => Math.floor((t + 3 * 36e5 - 4 * 864e5) / (7 * 864e5)), weekEnd = () => ((weekId() + 1) * 7 + 4) * 864e5 - 3 * 36e5; // pazartesi 00.00, Türkiye saati
const esc = x => String(x).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const wk = () => { if (!S.wk || S.wk.id !== weekId()) S.wk = { id: weekId(), s: 0 }; return S.wk; };
function score(n) { wk().s += Math.round(n); save(); if (FB && S.nick) push().catch(() => {}); }
let tok = null;
async function auth() {
  if (tok && tok.x > Date.now()) return tok; const j = (u, b, form) => fetch(u, { method: 'POST', headers: { 'Content-Type': form ? 'application/x-www-form-urlencoded' : 'application/json' }, body: form ? new URLSearchParams(b) : JSON.stringify(b) }).then(async r => { const d = await r.json(); if (!r.ok) throw Object.assign(Error(d.error?.message || r.status), { code: r.status }); return d; });
  let rf = null; try { rf = localStorage.getItem(KEY + '-t'); } catch {}
  const base = FB.auth || 'https://identitytoolkit.googleapis.com', sec = FB.token || 'https://securetoken.googleapis.com'; let d;
  if (rf) try { d = await j(`${sec}/v1/token?key=${FB.key}`, { grant_type: 'refresh_token', refresh_token: rf }, 1); d = { idToken: d.id_token, localId: d.user_id, refreshToken: d.refresh_token, expiresIn: d.expires_in }; } catch (e) { if (e.code !== 400) throw e; }
  if (!d) d = await j(`${base}/v1/accounts:signUp?key=${FB.key}`, { returnSecureToken: true });
  try { localStorage.setItem(KEY + '-t', d.refreshToken); } catch {} return tok = { id: d.idToken, u: d.localId, x: Date.now() + (d.expiresIn - 120) * 1000 };
}
const DB = () => `${FB.db || 'https://firestore.googleapis.com'}/v1/projects/${FB.project}/databases/(default)/documents`, val = v => typeof v === 'number' ? { integerValue: String(v) } : { stringValue: v }, num = f => +(f?.integerValue || 0);
async function call(path, body, method = 'POST') { const a = await auth(), r = await fetch(DB() + path, { method, headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + a.id }, body: JSON.stringify(body) }), d = await r.json(); if (!r.ok) throw Error(r.status); return d; }
async function push() { const a = await auth(), w = wk(), o = { n: S.nick, s: w.s, m: S.use.mas, r: rankNo(), t: S.rt, p: /itch/.test(location.host) ? 'itch' : /github/.test(location.host) ? 'github' : 'web' }; if (!w.s) return; await call(`/weeks/${w.id}/players/${a.u}`, { fields: Object.fromEntries(Object.entries(o).map(([k, v]) => [k, val(v)])) }, 'PATCH'); }
async function top(id, n) { const d = await call(`/weeks/${id}:runQuery`, { structuredQuery: { from: [{ collectionId: 'players' }], orderBy: [{ field: { fieldPath: 's' }, direction: 'DESCENDING' }], limit: n } }); return d.filter(x => x.document).map(({ document: q }) => ({ u: q.name.split('/').pop(), n: q.fields.n?.stringValue || '?', s: num(q.fields.s), m: q.fields.m?.stringValue, r: num(q.fields.r), t: num(q.fields.t) })); }
async function place(id, s) { const d = await call(`/weeks/${id}:runAggregationQuery`, { structuredAggregationQuery: { structuredQuery: { from: [{ collectionId: 'players' }], where: { fieldFilter: { field: { fieldPath: 's' }, op: 'GREATER_THAN', value: val(s) } } }, aggregations: [{ alias: 'c', count: {} }] } }); return num(d[0].result.aggregateFields.c) + 1; }
const BADW = /(amk|aq$|orosp|siki|sikt|yarra|piç|pic$|got\b|göt|ibne|fuck|shit|bitch|nigg|cunt|dick|porn)/i;
function nickAsk(then) {
  dlg($t('Takma adın', 'Your nickname'), `<p>${$t('Sıralamada herkes bunu görür. Gerçek adını veya telefonunu yazma.', 'Everyone sees this on the leaderboard. Do not use your real name or phone number.')}</p><input id="nick" maxlength="14" autocomplete="off" spellcheck="false" placeholder="${$t('En az 3 harf', 'At least 3 letters')}" value="${esc(S.nick)}"><p class="how" id="nerr"></p>`, [[$t('Kaydet', 'Save'), () => { const v = $('nick').value.trim().replace(/\s+/g, ' '); if (!/^[\p{L}\p{N} _.-]{3,14}$/u.test(v)) return void ($('nerr').textContent = $t('3–14 karakter: harf, rakam, boşluk.', '3–14 characters: letters, numbers, spaces.')); if (BADW.test(v)) return void ($('nerr').textContent = $t('Başka bir ad dener misin?', 'Please try another name.')); S.nick = v; save(); close(); then(); }, 'green'], [$t('Vazgeç', 'Cancel'), close, 'lnk']]);
}
async function board() {
  if (!S.nick) return nickAsk(board); const h = Math.max(0, weekEnd() - Date.now()), dd = Math.floor(h / 864e5), hh = Math.floor(h / 36e5) % 24, w = wk();
  const head = `<p class="how" style="margin:12px 0 8px">${im('clock')} ${$t(`Bitmesine ${dd ? dd + ' gün ' : ''}${hh} saat`, `${dd ? dd + 'd ' : ''}${hh}h left`)}</p><div class="prz">${LB.prize.map((c, i) => `<span>${im('rut' + (3 - i))}${im('coin')}${c}</span>`).join('')}</div>`, tail = `<p class="how">${$t(`Bölüm geç, yıldız topla, puan kazan. Zor ×${String(DIF[2].w).replace('.', ',')}, Kolay ×${String(DIF[0].w).replace('.', ',')} puan verir. Her pazartesi sıfırlanır.`, `Win levels and stars to score. Hard gives ×${DIF[2].w}, Easy ×${DIF[0].w}. Resets every Monday.`)}</p>`;
  const show = body => { dlg($t('Haftalık sıralama', 'Weekly ranking'), head + body + tail, [[$t('Kapat', 'Close'), close, 'plain'], [$t('Takma adı değiştir', 'Change nickname'), () => { close(); nickAsk(board); }, 'lnk']]); };
  show(`<div class="lbw">${$t('Yükleniyor…', 'Loading…')}</div>`); const bx = $('box').querySelector('.lbw');
  try { await push(); const a = await auth(), t = await top(w.id, 20), me = t.findIndex(x => x.u === a.u), p = me >= 0 || !w.s ? 0 : await place(w.id, w.s); if (!bx.isConnected) return;
    const row = (x, i, m) => `<div class="lb ${m ? 'me' : ''}"><b class="no">${i < 3 ? im('rut' + (3 - i)) : i + 1}</b>${im(POWER[x.m] ? x.m : 'hamster')}<span><b>${esc(x.n)}</b><small>${rankName(x.r)}${x.t && RUT[x.t - 1] ? ' · ' + RUT[x.t - 1][0] : ''}</small></span><em>${x.s}</em></div>`;
    show((t.length ? t.map((x, i) => row(x, i, x.u === a.u)).join('') : `<p>${$t('Bu hafta kimse yok. İlk sen ol!', 'Nobody yet this week. Be the first!')}</p>`) + (p ? `<div class="lbd">…</div>${row({ n: S.nick, m: S.use.mas, r: rankNo(), t: S.rt, s: w.s }, p - 1, 1)}` : !w.s ? `<p>${$t('Listeye girmek için bir bölüm geç.', 'Win a level to get on the list.')}</p>` : ''));
  } catch { if (bx.isConnected) show(`<p>${$t('Sıralamaya ulaşılamadı. İnternetini kontrol edip tekrar dene.', 'Could not reach the ranking. Check your connection and try again.')}</p>`); }
}
$('bLb').hidden = !FB; $('bLb').onclick = () => { Snd.tap(); board(); };
// geçen haftanın ilk üçü ödülünü oyunu açınca alır
async function weekPrize() {
  const id = weekId() - 1; if (!FB || !S.nick || S.wp >= id) return; try { const a = await auth(), t = await top(id, 3), i = t.findIndex(x => x.u === a.u); if (i < 0) { S.wp = id; return save(); }
    const ask = () => { if (G || open || wiping || $('map').hidden) return void setTimeout(ask, 1500); if (S.wp >= id) return; S.wp = id; S.coins += LB.prize[i]; if (!i) S.ch = id + 1; save(); Snd.win(); burst(innerWidth / 2, innerHeight * .3, 60, 10, 1); dlg(i ? $t(`Haftanın ${i + 1}.si oldun!`, `You finished #${i + 1}!`) : $t('Haftanın şampiyonu!', 'Champion of the week!'), `<img class="big" style="margin-top:14px" src="img/rut${3 - i}.webp" alt=""><div class="gain">${im('coin')}+${LB.prize[i]}</div>${i ? '' : `<p>${$t('Bu hafta boyunca maskotun parlıyor.', 'Your mascot glows for the whole week.')}</p>`}`, [[$t('Al', 'Collect'), () => { close(); home(); }, 'green']]); }; ask(); } catch {}
}

// ---------- yılbaşı ----------
function newYear() {
  const gift = NOW.getMonth() === 0 && S.nyg !== NY; S.nys = NY; if (gift) { S.nyg = NY; S.coins += NYGIFT; } save(); if (gift) { Snd.win(); [.2, .5, .8].forEach((x, i) => setTimeout(burst, 200 + i * 220, innerWidth * x, innerHeight * .28, 46, 10, 1)); }
  dlg(gift ? $t(`Mutlu yıllar ${NY}!`, `Happy ${NY}!`) : $t('Yılbaşı geldi!', 'New Year is coming!'), gift ? `<img class="big" style="margin-top:14px" src="img/gift.webp" alt=""><div class="gain">${im('coin')}${NYGIFT}</div>${$t('<p>Yeni yıl hediyen kasana girdi. Bol kazançlı bir yıl olsun!</p>', '<p>Your New Year gift is in the till. Have a great year!</p>')}` : `<img class="big" style="margin-top:14px" src="img/agac.webp" alt="">${$t('<p>Dükkân süslendi, raflara yılbaşı ürünleri geldi. 1 Ocak’ta uğra, hediyen hazır olacak!</p>', '<p>The shop is decorated and New Year items are on the shelves. Come back on January 1 for your gift!</p>')}`, [[$t('Süper', 'Great'), () => { close(); home(); }, 'green']]);
}
if (NY) { document.body.classList.add('ny'); if (!calm) $('snow').innerHTML = Array.from({ length: 26 }, () => { const R = (a, b) => a + Math.random() * (b - a), d = R(7, 14); return `<i style="left:${R(0, 99)}%;--s:${R(.5, 1.3).toFixed(2)};animation-duration:${d.toFixed(1)}s;animation-delay:-${R(0, d).toFixed(1)}s"></i>`; }).join(''); }

// ---------- mini oyunlar ----------
const MG = {
  yakala: ['kruvasan', $t('Yakala', 'Catch it'), $t('Düşen ürünleri topla, buzdan kaç', 'Catch falling items, dodge the ice'), 35],
  hafiza: ['kalp', $t('Hafıza', 'Memory'), $t('Aynı iki kartı bul', 'Find the matching pairs'), 12],
  kule: ['box', $t('Koli kulesi', 'Box tower'), $t('Kolileri üst üste, tam yerine bırak', 'Drop the boxes right on top of each other'), 15],
  balon: ['mbalon', $t('Balon patlat', 'Balloon pop'), $t('Yalnız istenen ürünü taşıyan balonları patlat', 'Pop only the balloons with the wanted item'), 20],
  fark: ['bulb', $t('Farklı olanı bul', 'Odd one out'), $t('Diğerlerine benzemeyeni bul', 'Spot the one that is not like the others'), 14],
  sira: ['bell', $t('Sırayı tut', 'Follow the order'), $t('Yanan ürünleri aynı sırayla tekrarla', 'Repeat the items in the order they light up'), 7],
  para: ['coin', $t('Tam para', 'Exact change'), $t('Bozuk paralarla fiyatı tam denkleştir', 'Add up coins to match the price'), 9] };
const MU = { yakala: $t('puan', 'points'), hafiza: $t('hamle', 'moves'), kule: $t('kat', 'floors'), balon: $t('puan', 'points'), fark: $t('bulunan', 'found'), sira: $t('tur', 'rounds'), para: $t('müşteri', 'customers') }, MCAN = ['yakala', 'kule', 'balon'], MTIME = { yakala: 30, balon: 30, fark: 30, para: 45 };
let M = null; const miB = $('miB'), miC = $('miC'), miX = miC.getContext('2d'), pics = {}, pic = n => pics[n] || (pics[n] = Object.assign(new Image(), { src: `img/${n}.webp` }));
const mBest = k => S.mb[k] == null ? '' : `${$t('Rekor', 'Best')}<br>${S.mb[k]}${k === 'hafiza' ? $t(' hamle', ' moves') : ''}`;
// bölümler arasındaki bonus durak; istemeyen geçer
function bonusAsk(then) {
  const l = S.mg, k = miniAt(l), m = MG[k]; if (!k) { S.mg = 0; return then(); }
  dlg($t('Bonus durak!', 'Bonus stop!'), `<img class="big" style="margin-top:14px" src="img/${m[0]}.webp" alt=""><p><b>${m[1]}</b><br>${m[2]}</p><div class="gain" style="font-size:24px">${im('coin')}${$t(`en çok ${MINI}`, `up to ${MINI}`)}</div>`, [[$t('Oyna', 'Play'), () => { close(); wipe(() => mini(k, l, then)); }, 'green'], [$t('Geç', 'Skip'), () => { S.mg = 0; save(); close(); home({ from: l - .5, then }); }, 'lnk']]);
}
// menüden istenen oyun antrenman için açılır; bir kez yolda karşılaşmak yeter
function miniMenu() {
  const got = k => S.mb[k] != null || S.lvl > miniLvl(k);
  dlg($t('Mini oyunlar', 'Mini games'), `<div style="height:14px"></div>${Object.entries(MG).map(([k, m]) => { const o = got(k); return `<button class="mg" data-m="${k}" ${o ? '' : 'disabled'}>${im(o ? m[0] : 'lock')}<b>${m[1]}</b><small>${o ? m[2] : $t(`${miniLvl(k)}. bölümden sonra açılır`, `Unlocks after level ${miniLvl(k)}`)}</small><em>${mBest(k)}</em></button>`; }).join('')}<p style="font-size:15px;margin:4px 0 12px">${$t(`Para kazandıranlar yolda: her 3 bölümde bir bonus durak çıkar, en çok ${MINI} para verir. Burada rekor için oynarsın.`, `The paying ones are on the road: a bonus stop every 3 levels, worth up to ${MINI} coins. Here you play for the record.`)}</p>`, [[$t('Kapat', 'Close'), close, 'plain']]);
  $('box').querySelectorAll('[data-m]:not([disabled])').forEach(b => b.onclick = () => { Snd.tap(); close(); wipe(() => mini(b.dataset.m)); });
}
$('bMini').onclick = () => { Snd.tap(); miniMenu(); };
$('miBack').onclick = () => { if (wiping || open) return; Snd.tap(); M = null; wipe(() => home()); };
function mini(k, l, then) {
  const z = l ? zone(l) : { yakala: 2, hafiza: 0, kule: 1, balon: 7, fark: 6, sira: 9, para: 0 }[k]; G = null; show('mini'); Snd.theme(z); M = { k, l, z, then, pay: !!l && S.mg === l, on: false, end: false, sc: 0, t: 0, W: miB.clientWidth, H: miB.clientHeight }; $('miG').innerHTML = ''; $('miG').removeAttribute('style'); $('miG').className = k; $('miG').onclick = null; $('miN').textContent = MG[k][1]; miC.hidden = !MCAN.includes(k); $('mini').style.backgroundImage = `linear-gradient(#fff7,#fff3),url(art/soft_${ZONES[z][0]}.webp)`;
  $('miH').textContent = { yakala: $t('Parmağını kaydır, ürünleri yakala!', 'Slide to catch the items!'), hafiza: '', kule: $t('Koliyi bırakmak için dokun!', 'Tap to drop the box!'), balon: $t('Başlamak için dokun!', 'Tap to start!'), fark: $t('Farklı olana dokun!', 'Tap the odd one!'), sira: $t('İzle, sonra tekrarla!', 'Watch, then repeat!'), para: $t('Paralara dokun, fiyatı tam tuttur!', 'Tap coins to match the price!') }[k]; if (MTIME[k]) M.left = MTIME[k];
  if (k === 'yakala') Object.assign(M, { x: M.W / 2, tx: M.W / 2, it: [], left: 30, nx: 0, ice: 0, pool: (ZG[z].length ? [...ZG[z], ...ZG[z], ...BASE] : BASE).concat(NY ? NYG : []), pop: [] });
  if (k === 'kule') { const w = Math.min(M.W * .46, 230); Object.assign(M, { st: [{ x: M.W / 2 - w / 2, w }], cur: null, cam: 0, h: 44, dir: 1, fall: [] }); next(); }
  if (k === 'balon') Object.assign(M, { it: [], nx: 0, pop: [], pool: [...new Set([...ZG[z], ...BASE])].sort(() => Math.random() - .5).slice(0, 5), got: 0 });
  if (k === 'hafiza') memo(); if (k === 'fark') odd(); if (k === 'sira') simon(); if (k === 'para') change(); miHud(); if (k !== 'hafiza' && k !== 'sira') { M.lt = 0; requestAnimationFrame(miLoop); }
}
function miHud() { if (!M) return; const T = $('miT'); T.hidden = M.k === 'kule' || M.k === 'sira'; T.textContent = MTIME[M.k] ? `${Math.ceil(M.left)} ${$t('sn', 's')}` : $t(`${M.sc} hamle`, `${M.sc} moves`); $('miS').hidden = M.k === 'hafiza'; $('miS').lastElementChild.textContent = M.sc; }
// ödül: hedefe yaklaştıkça artar, hedefi tutturan hepsini alır
function miEnd() {
  if (!M || M.end) return; M.end = true; const k = M.k, l = M.l, sc = M.sc, goal = MG[k][3], m = M, r = k === 'hafiza' ? 1 - Math.max(0, sc - goal) / 14 : sc / goal, c = m.pay ? Math.max(5, Math.min(MINI, Math.round(r * MINI / 5) * 5)) : 0, old = S.mb[k], rec = old == null ? sc > 0 : (k === 'hafiza' ? sc < old : sc > old);
  if (m.pay) S.mg = 0; S.coins += c; if (m.pay) score(LB.mini); S.sa.mini++; if (rec) S.mb[k] = sc; save(); setTimeout(() => { if (M !== m) return; if (r >= .5) Snd.win(); else Snd.star(1); if (rec) burst(innerWidth / 2, innerHeight * .3, 50, 10, 1);
    dlg(rec ? $t('Yeni rekor!', 'New best!') : $t('Bitti!', 'Finished!'), `<img class="big" style="margin-top:14px" src="img/${rec ? 'trophy' : MG[k][0]}.webp" alt=""><div class="sts" style="grid-template-columns:1fr 1fr"><div><b>${sc}</b>${MU[k]}</div><div><b>${S.mb[k] ?? 0}</b>${$t('rekorun', 'your best')}</div></div>${c ? `<div class="gain">${im('coin')}+${c}</div>` : `<p>${rec ? $t('Yeni rekor senin!', 'A new record for you!') : $t('Rekoru kırmaya devam!', 'Keep going for the record!')}</p>`}`, [m.then && [$t('Sonraki bölüm', 'Next level'), () => { close(); M = null; wipe(() => home({ from: l ? l - .5 : null, then: m.then })); }, 'green'], [$t('Tekrar oyna', 'Play again'), () => { close(); wipe(() => mini(k, l, m.then)); }, m.then ? 'plain' : 'green'], [$t('Ana menü', 'Main menu'), () => { close(); M = null; wipe(() => home()); }, m.then ? 'lnk' : 'plain']]); }, k === 'hafiza' ? 700 : 500);
}
function miLoop(now) {
  if (!M || M.end || $('mini').hidden) { if (M && M.end) miDraw(); return; } const dt = Math.min(.05, (now - (M.lt || now)) / 1000); M.lt = now;
  if (!open && !document.hidden) { if (M.k === 'yakala') catchStep(dt); else if (M.k === 'kule') towerStep(dt); else if (M.k === 'balon') balStep(dt); else if (M.on) { M.left -= dt; if (M.left <= 0) M.left = 0; miHud(); if (!M.left) return miEnd(); } } miDraw(); requestAnimationFrame(miLoop);
}
// yakala: ürün 1, altın 3 puan; buz 1 saniye dondurur
function catchStep(dt) {
  const m = M, s = Math.min(76, m.W * .17); if (!m.on) return; m.left -= dt; m.t += dt; if (m.ice > 0) m.ice -= dt; else m.x += (m.tx - m.x) * Math.min(1, dt * 16);
  if ((m.nx -= dt) <= 0) { m.nx = Math.max(.34, .72 - m.t * .014); const q = Math.random(); m.it.push({ x: s * .6 + Math.random() * (m.W - s * 1.2), y: -s, k: q < .2 ? 'ice' : q < .3 ? 'coin' : m.pool[Math.floor(Math.random() * m.pool.length)], v: m.H * (.36 + m.t * .011) * (.85 + Math.random() * .3), a: Math.random() * 6, s: s * .82 }); }
  const by = m.H - s * 1.15; m.it = m.it.filter(o => { o.y += o.v * dt; o.a += dt * 2; if (o.y > by - s * .35 && o.y < by + s * .6 && Math.abs(o.x - m.x) < s * .78) { if (o.k === 'ice') { m.ice = 1; Snd.ice(); buzz([40, 30, 40]); } else { m.sc += o.k === 'coin' ? 3 : 1; o.k === 'coin' ? Snd.coin() : Snd.pick(); m.pop.push({ x: o.x, y: by - s * .5, t: 0, v: o.k === 'coin' ? '+3' : '+1' }); } return false; } return o.y < m.H + s; });
  m.pop = m.pop.filter(p => (p.t += dt) < .6); miHud(); if (m.left <= 0) { m.left = 0; miHud(); miEnd(); }
}
// kule: taşan kısım kesilir; tam denk gelirse kesilmez ve biraz geri uzar
function next() { const m = M, p = m.st[m.st.length - 1]; m.dir = m.st.length % 2 ? 1 : -1; m.cur = { x: m.dir > 0 ? -p.w : m.W, w: p.w }; }
function towerStep(dt) { const m = M, v = Math.min(m.W * 1.05, m.W * (.46 + m.sc * .024)); m.cur.x += m.dir * v * dt; if (m.cur.x > m.W - m.cur.w * .3) m.dir = -1; if (m.cur.x < -m.cur.w * .7) m.dir = 1; const want = Math.max(0, m.st.length * m.h - m.H * .42); m.cam += (want - m.cam) * Math.min(1, dt * 6); m.fall = m.fall.filter(f => { f.vy += 1500 * dt; f.y += f.vy * dt; f.a += dt * f.r; return f.y < m.H + 200; }); }
function towerDrop() {
  const m = M, c = m.cur, p = m.st[m.st.length - 1], d = c.x - p.x, y = m.H - 26 - (m.st.length + 1) * m.h + m.cam, cut = (x, w) => m.fall.push({ x, w, y, vy: 0, a: 0, r: d > 0 ? 2 : -2 });
  if (Math.abs(d) >= p.w) { cut(c.x, c.w); m.cur = { x: -999, w: 1 }; m.miss = 1; Snd.lose(); buzz([60, 40, 60]); miEnd(); let n = 0; const f = () => { if (M !== m || n++ > 45) return; towerStep(.016); m.cur.x = -999; miDraw(); requestAnimationFrame(f); }; requestAnimationFrame(f); return; }
  if (Math.abs(d) <= Math.max(5, p.w * .045)) { m.run = (m.run || 0) + 1; m.st.push({ x: p.x, w: Math.min(m.st[0].w, p.w + (m.run > 2 ? 10 : 0)), hit: 1 }); Snd.match(Math.min(6, m.run)); const b = miC.getBoundingClientRect(); burst(b.x + p.x + p.w / 2, b.y + y + m.h / 2, 12 + m.run * 3, 5, 1); }
  else { m.run = 0; const w = p.w - Math.abs(d), x = d > 0 ? c.x : p.x; m.st.push({ x, w }); cut(d > 0 ? x + w : c.x, Math.abs(d)); Snd.put(); } buzz(12); m.sc++; miHud(); next();
}
const BOXC = ['#e0a15c', '#e8b06f', '#d79350'];
function crate(x, y, w, h, i, hit) { const c = miX, r = Math.min(7, w / 2); c.fillStyle = BOXC[i % 3]; c.beginPath(); c.roundRect(x, y, w, h - 1, r); c.fill(); c.fillStyle = '#ffffff40'; c.fillRect(x + r, y + 2, Math.max(0, w - 2 * r), 4); c.fillStyle = '#7a451a55'; c.fillRect(x + 2, y + h - 7, Math.max(0, w - 4), 5); c.fillStyle = '#f7dfae'; const t = Math.min(26, w * .3); c.fillRect(x + w / 2 - t / 2, y, t, h - 1); if (hit) { c.strokeStyle = '#fff'; c.lineWidth = 2.5; c.beginPath(); c.roundRect(x + 1, y + 1, w - 2, h - 3, r); c.stroke(); } }
function miDraw() {
  const m = M; if (!m || !MCAN.includes(m.k)) return; const d = Math.min(2, devicePixelRatio || 1), c = miX; if (miC.width !== Math.round(m.W * d) || miC.height !== Math.round(m.H * d)) { miC.width = m.W * d; miC.height = m.H * d; } c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, m.W, m.H); c.textAlign = 'center';
  if (m.k === 'yakala') { const s = Math.min(76, m.W * .17), by = m.H - s * 1.15; c.fillStyle = '#c97a31'; c.fillRect(0, m.H - s * .34, m.W, s * .34); c.fillStyle = '#e8a857'; c.fillRect(0, m.H - s * .34, m.W, 6);
    m.it.forEach(o => { c.save(); c.translate(o.x, o.y); c.rotate(Math.sin(o.a) * .25); c.drawImage(pic(o.k), -o.s / 2, -o.s / 2, o.s, o.s); c.restore(); });
    c.fillStyle = '#0003'; c.beginPath(); c.ellipse(m.x, m.H - s * .3, s * .7, s * .12, 0, 0, 7); c.fill(); c.drawImage(pic(S.use.mas), m.x - s * .56, by - s * .82, s * 1.12, s * 1.12); if (NY) c.drawImage(pic('sapka'), m.x - s * .42, by - s * 1.16, s * .84, s * .7);
    const w = s * 1.5, y = by + s * .02; c.fillStyle = '#b96a2b'; c.beginPath(); c.moveTo(m.x - w / 2, y); c.lineTo(m.x + w / 2, y); c.lineTo(m.x + w * .4, y + s * .42); c.lineTo(m.x - w * .4, y + s * .42); c.closePath(); c.fill(); c.strokeStyle = '#e6a45c'; c.lineWidth = 3; for (let i = 1; i < 6; i++) { c.beginPath(); c.moveTo(m.x - w / 2 + w * i / 6, y + 4); c.lineTo(m.x - w * .4 + w * .8 * i / 6, y + s * .4); c.stroke(); } c.fillStyle = '#e6a45c'; c.beginPath(); c.roundRect(m.x - w / 2 - 4, y - 5, w + 8, 11, 5); c.fill();
    if (m.ice > 0) { c.globalAlpha = .75; c.drawImage(pic('ice'), m.x - s * .8, by - s * .3, s * 1.6, s * 1.5); c.globalAlpha = 1; }
    c.font = '800 26px Baloo'; m.pop.forEach(p => { c.globalAlpha = 1 - p.t / .6; c.lineWidth = 6; c.strokeStyle = '#0b4d4f'; c.strokeText(p.v, p.x, p.y - p.t * 70); c.fillStyle = '#ffe04a'; c.fillText(p.v, p.x, p.y - p.t * 70); c.globalAlpha = 1; });
  } else if (m.k === 'balon') balDraw(c); else { const g = m.H - 26 + m.cam; c.fillStyle = '#c97a31'; c.fillRect(0, g, m.W, 400); c.fillStyle = '#e8a857'; c.fillRect(0, g, m.W, 6); m.st.forEach((b, i) => { const y = g - (i + 1) * m.h; if (y < m.H && y > -m.h) crate(b.x, y, b.w, m.h, i, b.hit); }); const y = g - (m.st.length + 1) * m.h; if (!m.miss) crate(m.cur.x, y, m.cur.w, m.h, m.st.length);
    m.fall.forEach(f => { c.save(); c.translate(f.x + f.w / 2, f.y + m.h / 2); c.rotate(f.a); crate(-f.w / 2, -m.h / 2, f.w, m.h, 1); c.restore(); }); const tp = m.st[m.st.length - 1]; if (!m.miss) c.drawImage(pic(S.use.mas), 8, g - 66, 60, 60); }
}
miB.onpointerdown = e => { if (!M || M.end || open || wiping || !MCAN.includes(M.k)) return; const q = miB.getBoundingClientRect(), x = e.clientX - q.x; if (!M.on) { M.on = true; $('miH').textContent = ''; if (M.k === 'balon') return balNeed(); } if (M.k === 'yakala') M.tx = x; else if (M.k === 'balon') balTap(x, e.clientY - q.y); else towerDrop(); };
miB.onpointermove = e => { if (M && M.k === 'yakala' && M.on) M.tx = Math.max(20, Math.min(M.W - 20, e.clientX - miB.getBoundingClientRect().x)); };
// balon: istenen ürün +1, altın +3, yanlış ürün -1
const BALC = ['#ff5d6f', '#36b5e8', '#ffc22e', '#6fd05a', '#b58aff'];
function balNeed() { const m = M, o = m.pool.filter(t => t !== m.need); m.need = o[Math.floor(Math.random() * o.length)]; $('miH').innerHTML = `<span class="want">${$t('Bunu patlat:', 'Pop this:')} ${im(m.need)}</span>`; }
function balStep(dt) {
  const m = M, s = Math.min(92, m.W * .21); if (!m.on) return; m.left -= dt; m.t += dt;
  if ((m.nx -= dt) <= 0) { m.nx = Math.max(.3, .52 - m.t * .008); const q = Math.random(); m.it.push({ x: s * .6 + Math.random() * (m.W - s * 1.2), y: m.H + s, k: q < .08 ? 'coin' : q < .5 ? m.need : m.pool[Math.floor(Math.random() * m.pool.length)], v: m.H * (.24 + m.t * .006) * (.85 + Math.random() * .3), a: Math.random() * 6, s, c: Math.floor(Math.random() * 5) }); }
  m.it = m.it.filter(o => { o.y -= o.v * dt; o.a += dt * 2; return o.y > -s * 1.5; }); m.pop = m.pop.filter(p => (p.t += dt) < .6); miHud(); if (m.left <= 0) { m.left = 0; miHud(); miEnd(); }
}
function balTap(x, y) {
  const m = M; for (let i = m.it.length - 1; i >= 0; i--) { const o = m.it[i], dx = (x - o.x - Math.sin(o.a) * 6) / (o.s * .56), dy = (y - o.y) / (o.s * .66); if (dx * dx + dy * dy > 1) continue;
    m.it.splice(i, 1); const v = o.k === 'coin' ? 3 : o.k === m.need ? 1 : -1; m.sc = Math.max(0, m.sc + v); m.pop.push({ x: o.x, y: o.y, t: 0, v: (v > 0 ? '+' : '') + v }); const b = miC.getBoundingClientRect(); if (v > 0) { burst(b.x + o.x, b.y + o.y, 12, 6); v > 1 ? Snd.coin() : Snd.match(1 + m.got % 5); buzz(12); if (v === 1 && ++m.got % 5 === 0) balNeed(); } else { Snd.shut(); buzz([40, 30, 40]); } miHud(); return; }
}
function balDraw(c) {
  const m = M; m.it.forEach(o => { const x = o.x + Math.sin(o.a) * 6, w = o.s * .5, h = o.s * .6; c.strokeStyle = '#ffffffcc'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, o.y + h); c.quadraticCurveTo(x + Math.sin(o.a * 1.6) * 9, o.y + h + 18, x, o.y + h + 34); c.stroke(); c.fillStyle = o.k === 'coin' ? '#ffe9a0' : BALC[o.c]; c.beginPath(); c.ellipse(x, o.y, w, h, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo(x, o.y + h - 3); c.lineTo(x - 7, o.y + h + 8); c.lineTo(x + 7, o.y + h + 8); c.fill(); c.fillStyle = '#ffffff55'; c.beginPath(); c.ellipse(x - w * .42, o.y - h * .45, w * .2, h * .24, .5, 0, 7); c.fill(); c.fillStyle = '#ffffffb8'; c.beginPath(); c.arc(x, o.y, w * .74, 0, 7); c.fill(); const q = w * 1.16; c.drawImage(pic(o.k), x - q / 2, o.y - q / 2, q, q); });
  c.font = '800 28px Baloo'; m.pop.forEach(p => { c.globalAlpha = 1 - p.t / .6; c.lineWidth = 6; c.strokeStyle = p.v[0] === '-' ? '#7a1f12' : '#0b4d4f'; c.strokeText(p.v, p.x, p.y - p.t * 70); c.fillStyle = p.v[0] === '-' ? '#ffb3a8' : '#ffe04a'; c.fillText(p.v, p.x, p.y - p.t * 70); c.globalAlpha = 1; });
}
// farklı olanı bul: önce başka ürün, sonra eğik, küçük ya da renk değiştirmiş ürün; yanlış dokunuş 2 saniye götürür
function odd() {
  const m = M, g = $('miG'), n = Math.min(5, 2 + Math.floor((m.sc + 1) / 2)), w = Math.min((m.W - 28 - (n - 1) * 8) / n, (m.H - 90 - (n - 1) * 8) / n, 130), all = [...ZG[m.z], ...BASE].sort(() => Math.random() - .5), a = all[0], at = Math.floor(Math.random() * n * n), hard = m.sc < 3 ? 0 : 1 + Math.floor(Math.random() * 3), k = Math.max(.5, 1 - m.sc * .02), css = ['', `rotate:${Math.round(34 * k)}deg`, `scale:${(1 - .3 * k).toFixed(2)}`, `filter:hue-rotate(${Math.round(95 * k)}deg)`][hard];
  g.style.gridTemplateColumns = `repeat(${n},${w}px)`; g.innerHTML = Array.from({ length: n * n }, (_, i) => `<button class="od" style="height:${w}px" aria-label="${i + 1}"><img src="img/${i === at && !hard ? all[1] : a}.webp" alt="" ${i === at ? `style="${css}"` : ''}></button>`).join(''); const bs = [...g.children];
  g.onclick = e => { const b = e.target.closest('.od'); if (!b || M !== m || m.end || open) return; if (!m.on) { m.on = true; $('miH').textContent = ''; } if (bs.indexOf(b) === at) { m.sc++; burst(...mid(b), 14, 6); Snd.match(1 + m.sc % 5); buzz(12); miHud(); odd(); } else { m.left = Math.max(.1, m.left - 2); Snd.shut(); buzz([40, 30, 40]); b.classList.remove('bad'); void b.offsetWidth; b.classList.add('bad'); } };
}
// sırayı tut: her turda bir ürün eklenir, ilk yanlışta biter
function simon() {
  const m = M, g = $('miG'), it = [...new Set([...ZG[m.z], ...BASE])].sort(() => Math.random() - .5).slice(0, 6), w = Math.min((m.W - 44) / 3, (m.H - 100) / 2.2, 150), seq = []; let i = 0, lock = true;
  g.style.gridTemplateColumns = `repeat(3,${w}px)`; g.innerHTML = it.map((t, k) => `<button class="od si" style="height:${w}px" aria-label="${k + 1}">${im(t)}</button>`).join(''); const bs = [...g.children], lit = (b, ms) => { b.classList.add('lit'); setTimeout(() => b.classList.remove('lit'), ms); }, ok = () => M === m && !m.end;
  const show = async () => { lock = true; $('miH').textContent = $t('İzle…', 'Watch…'); seq.push(Math.floor(Math.random() * 6)); await wait(700); const ms = Math.max(230, 520 - seq.length * 28); for (const k of seq) { while (ok() && (open || document.hidden)) await wait(200); if (!ok()) return; lit(bs[k], ms); Snd.match(1 + k); await wait(ms + 130); } if (!ok()) return; i = 0; lock = false; $('miH').textContent = $t('Şimdi sen!', 'Your turn!'); };
  g.onclick = e => { const b = e.target.closest('.si'), k = bs.indexOf(b); if (!b || lock || !ok() || open) return; if (k !== seq[i]) { lock = true; b.classList.add('bad'); lit(bs[seq[i]], 900); Snd.lose(); buzz([60, 40, 60]); return miEnd(); } lit(b, 200); Snd.match(1 + k); buzz(12); if (++i === seq.length) { m.sc++; miHud(); lock = true; g.querySelectorAll('.si').forEach(q => burst(...mid(q), 4, 4)); setTimeout(() => ok() && show(), 450); } }; show();
}
// tam para: müşterinin fiyatını bozuk paralarla tuttur; geçersen baştan başlarsın
function change() {
  const m = M, g = $('miG'), C = [1, 5, 10, 25, 50], up = Math.min(99, 20 + m.sc * 9); let p; do p = 6 + Math.floor(Math.random() * (up - 5)); while (p === m.lp); m.lp = p; let t = 0; const who = WHO[Math.floor(Math.random() * 13)], it = [...ZG[m.z], ...BASE][Math.floor(Math.random() * (ZG[m.z].length + 8))];
  g.innerHTML = `<div class="pr">${im(who)}<span>${im(it)}<b>${p}</b></span></div><div class="tt"><i></i><b>0</b></div><div class="cs">${C.map(v => `<button class="cn c${v}" data-v="${v}">${v}</button>`).join('')}<button class="cn cz" aria-label="${$t('Sıfırla', 'Clear')}">↺</button></div>`; const B1 = g.querySelector('.tt b'), bar = g.querySelector('.tt i'), set = () => { B1.textContent = t; bar.style.width = t / p * 100 + '%'; };
  g.onclick = e => { const b = e.target.closest('.cn'); if (!b || M !== m || m.end || open || t === p) return; if (!m.on) { m.on = true; $('miH').textContent = ''; } const v = +b.dataset.v; if (!v) { t = 0; Snd.put(); return set(); } t += v; if (t > p) { t = 0; Snd.shut(); buzz([40, 30, 40]); const q = g.querySelector('.tt'); q.classList.remove('bad'); void q.offsetWidth; q.classList.add('bad'); } else Snd.pick(); set(); if (t === p) { m.sc++; miHud(); Snd.coin(); buzz(12); burst(...mid(B1), 18, 6); setTimeout(() => M === m && !m.end && change(), 330); } };
}
// hafıza: 6 çift kart
function memo() {
  const m = M, a = [...ZG[m.z], ...(NY ? NYG.slice(0, 2) : []), ...BASE.slice().sort(() => Math.random() - .5)].slice(0, 12).sort(() => Math.random() - .5).slice(0, 6), c = a.concat(a).sort(() => Math.random() - .5), g = $('miG'), n = wide() ? 6 : 3, r = 12 / n, w = Math.min((m.W - 20 - (n - 1) * 10) / n, (m.H - 24 - (r - 1) * 10) / r / 1.12, 150); g.style.gridTemplateColumns = `repeat(${n},${w}px)`;
  g.innerHTML = c.map((t, i) => `<button class="mc" data-i="${i}" aria-label="${$t('Kart', 'Card')} ${i + 1}"><span>${im(t)}</span></button>`).join(''); let up = [], lock = false, left = 6;
  g.onclick = e => { const b = e.target.closest('.mc'); if (!b || lock || M !== m || m.end || /on|ok/.test(b.className.replace('mc', ''))) return; b.classList.add('on'); Snd.pick(); up.push(b); if (up.length < 2) return; m.sc++; miHud(); const [x, y] = up; up = [];
    if (c[x.dataset.i] === c[y.dataset.i]) { setTimeout(() => { if (M !== m) return; [x, y].forEach(q => { q.classList.add('ok'); burst(...mid(q), 12, 5); }); Snd.match(7 - left); if (!--left) miEnd(); }, 260); } else { lock = true; setTimeout(() => { x.classList.remove('on'); y.classList.remove('on'); lock = false; }, 800); } };
}

// ---------- yol (ana menü) ----------
// u: yoldaki yer; bölüm l = l - 1, mini oyun durağı = l - .5. Formül, r3/yol.py içindeki 3D yolla aynıdır.
const RT = i => (i + .7) / 10.3;
function roadAt(u) { const z = Math.floor(u / 10 + 1e-9), i = u - z * 10, T = i <= 9 ? z + RT(i) : lerp(z + RT(9), z + 1 + RT(0), i - 9), k = Math.floor(T), t = T - k; return [k, 50 + (k % 2 ? -26 : 26) * Math.sin(3 * Math.PI * t), (1 - t) * 100]; }
const starRow = n => `<span class="s3">${[0, 1, 2].map(k => im('star', '', k < n ? '' : 'x')).join('')}</span>`;
let walkId = 0;
function home(o = {}) {
  G = null; show('map'); if (S.lvl > STORY && S.fin !== 2) reward(STORY);
  const cz = Math.floor((S.lvl - 1) / 10), Z = cz + 2, me = ++walkId; Snd.theme(cz % NZ); $('coins').textContent = S.coins; $('stars').textContent = starSum(); let h = '';
  for (let z = Z - 1; z >= 0; z--) { let n = '', got = 0;
    for (let i = 0; i < 10; i++) { const l = z * 10 + i + 1, [, x, y] = roadAt(l - 1), done = l < S.lvl, now = l === S.lvl, s = done ? Math.max(1, S.st[l] || 0) : 0; got += s;
      n += `<button class="nd ${now ? 'now' : done ? 'ok' : 'no'} ${l % 5 === 0 && l > 9 ? 'hard' : ''} ${s === 3 ? 'full' : ''}" data-l="${l}" style="left:${x}%;top:${y}%" ${done || now ? '' : 'disabled'}><b>${l}</b>${done ? starRow(s) : ''}${l % 10 === 0 && !done ? `<i class="gf">${im('gift')}</i>` : l % 5 === 0 && l > 9 && !done ? `<i class="gf f">${im('fire')}</i>` : ''}</button>`;
      if (miniAt(l)) { const [, a, b] = roadAt(l - .5); n += `<button class="nd mn ${l < S.lvl ? '' : 'no'}" data-mini="${l}" aria-label="${$t('Mini oyun', 'Mini game')}" style="left:${a}%;top:${b}%" ${l < S.lvl ? '' : 'disabled'}>${im('oyun')}</button>`; } }
    const usta = z >= NZ; h += `<section class="zone z${z % NZ} ${z > cz ? 'lk' : ''} ${usta ? 'usta' : ''}" data-bg="art/yol_${ZONES[z % NZ][0]}.webp">${n}<div class="gate"><h2>${z > cz ? im('lock') : usta ? im('tac') : ''}${usta ? $t('Usta', 'Master') + (z >= 2 * NZ ? ' ' + Math.floor(z / NZ) : '') + ': ' : ''}${ZONES[z % NZ][1]}${z > cz ? '' : `<small>${im('star')}${got}/30</small>`}</h2></div></section>`; }
  $('mapS').innerHTML = `<div id="road">${h}<div id="roadEnd"></div><div id="wk"><img src="img/${S.use.mas}.webp" alt="">${NY ? '<img class="wh" src="img/sapka.webp" alt="">' : S.fin ? '<img class="wc" src="img/tac.webp" alt="">' : ''}${rankNo() ? badge(rankNo()) : ''}</div></div>`; $('wk').classList.toggle('glow', S.rt >= 5 || S.ch === weekId()); $('bRank').className = 'ic f' + S.rt; $('bRank').innerHTML = `${im(S.use.mas)}${S.rt ? `<img class="rt" src="img/rut${S.rt}.webp" alt="">` : ''}<span class="nm">${rankName(rankNo())}</span>`;
  // sokak resimleri yalnız ekrana yaklaşınca yüklenir
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.style.backgroundImage = `url(${e.target.dataset.bg})`; io.unobserve(e.target); } }), { root: $('mapS'), rootMargin: '900px 0px' }); $('mapS').querySelectorAll('.zone').forEach(e => io.observe(e));
  const l = S.run ? S.run.level : S.lvl, bonus = S.mg && !S.run; $('play').firstChild.data = bonus ? $t('Mini oyun', 'Mini game') : S.run ? $t('Devam et', 'Continue') : $t('Oyna', 'Play'); $('lv').textContent = bonus ? $t('Bonus durak', 'Bonus stop') : $t(`Bölüm ${l}`, `Level ${l}`); $('play').className = 'btn ' + (Engine.config(l).hard && !bonus ? 'red' : 'green');
  $('b7').hidden = !e7on(); if (e7on()) { $('b7').querySelector('.nm').textContent = e7().got >= 7 ? $t('Tamam!', 'Done!') : `${e7().n}/7`; }
  $('bGift').classList.toggle('dot', S.gift !== day()); $('bQuest').classList.toggle('dot', quests().some(q => !q.c && q.p >= QUESTS[q.i].n)); $('bAch').classList.toggle('dot', achDot()); $('bShop').classList.toggle('dot', S.deal !== day()); $('bMy').classList.toggle('dot', DEPTS.some(d => { const c = depCost(d); return c && S.coins >= c; }));
  const zs = [...$('mapS').querySelectorAll('.zone')].reverse(), wk = $('wk'), to = S.mg ? S.mg - .5 : S.lvl - 1;
  const put = (u, hop = 0) => { const [z, x, y] = roadAt(u), e = zs[Math.min(z, zs.length - 1)], w = e.offsetWidth, Y = e.offsetTop + e.offsetHeight * y / 100; wk.style.transform = `translate(${w * x / 100}px,${Y}px) translate(-50%,${-112 - hop * 34}%)`; $('mapS').scrollTop = Y - $('mapS').clientHeight * .56; };
  if (o.from == null || calm || o.from >= to) { put(to); if (o.then) o.then(); else greet(); return; }
  // maskot biten bölümden sıradaki durağa zıplayarak yürür
  put(o.from); const st = $('mapS').querySelector(`[data-l="${o.from + 1}"] .s3`); if (st) st.classList.add('new');
  const t0 = performance.now() + 750, T = 620 + 420 * (to - o.from), f = t => { if (me !== walkId || $('map').hidden) return; const k = Math.max(0, Math.min(1, (t - t0) / T)), e = k * k * (3 - 2 * k), n = Math.max(2, Math.round((to - o.from) * 4)); put(o.from + (to - o.from) * e, Math.abs(Math.sin(k * n * Math.PI))); if (k > 0 && Math.floor(k * n) !== f.s) { f.s = Math.floor(k * n); if (k < 1) Snd.pick(); } if (k < 1) return requestAnimationFrame(f); burst(...mid(wk), 16, 5, 1); Snd.bell(); setTimeout(() => { if (me === walkId && !$('map').hidden && !open && !wiping && o.then) o.then(); }, 350); };
  requestAnimationFrame(f);
}
// ana menüde bekleyen kutlamalar
function greet() { const me = walkId, ok = () => me === walkId && !G && !open && !wiping && !$('map').hidden; if (S.fest || rankNo() > S.rk || rutNo() > S.rt || (e7on() && e7next() && e7().n >= e7next())) setTimeout(() => ok() && parties(() => { home(); }), 700); else if (kurDue()) setTimeout(() => ok() && kurAsk(), 800); else if (e7live() && !e7().seen) setTimeout(() => ok() && e7dlg(), 800); else if (NY && (S.nys !== NY || (NOW.getMonth() === 0 && S.nyg !== NY))) setTimeout(() => ok() && newYear(), 800); }
$('mapS').onclick = e => { const b = e.target.closest('.nd'); if (b && !b.disabled) { Snd.tap(); walkId++; const m = +b.dataset.mini; if (!m) pre(+b.dataset.l); else if (S.mg === m) bonusAsk(() => pre(S.lvl)); else wipe(() => mini(miniAt(m), m)); } };

// ---------- bölüm öncesi ----------
// seri biter; kalkan varsa onun yerine kalkan harcanır
function breakStreak(l) { if (l !== S.lvl) return; if (!(S.ws && S.b.kal > 0)) e7lose(); if (!S.ws) return; if (S.b.kal > 0) { S.b.kal--; setTimeout(() => { if (G) flash($t('Seri korundu!', 'Streak saved!')); }, 1100); } else S.ws = 0; }
// galibiyet serisi: 1 = joker, 2 = joker + ek hamle/süre, 3 ve üstü = 2 joker + daha çok ek
const gift = () => { const w = Math.min(3, S.ws); return { jok: [0, 1, 1, 2][w], mv: [0, 0, 2, 4][w], sec: [0, 0, 10, 20][w] }; };
// bölüm penceresi ve oyun aynı bölümü iki kez kurmasın
let lastB = ['', null];
function build(...a) { const k = JSON.stringify(a); if (lastB[0] !== k) lastB = [k, Engine.build(...a)]; return Engine.clone(lastB[1]); }
function make(l) { const s = build(l, l === 1 ? BASE : pool(), (l > 10 ? ZG[zone(l)] : []).concat(NY && l > 2 ? [NYG[l % 4], NYG[(l + 1) % 4]] : [])); s.hotc = 0; s.v = 2; if (l > 2) { s.dif = dif(); const q = DIF[s.dif].m; if (s.cap) { const c = Math.round(s.cap * q); s.ex = Math.max(0, c - s.cap); s.cap = c; } if (s.time) { const c = Math.round(s.time * q); s.ex = Math.max(0, c - s.time); s.time = c; } } s.jk = 0; s.gap = 9; s.combo = 0; if (l === S.lvl && l > 2) { const g = gift(); s.jk = g.jok; if (s.cap) s.cap += g.mv; if (s.time) s.time += g.sec; } if (l > 2 && is('koala')) { if (s.cap) s.cap += 1; if (s.time) s.time += 5; } if (l > 2 && rankMv()) { if (s.cap) s.cap += rankMv(); if (s.time) s.time += rankMv() * 5; } s.left = s.time; s.cu = []; s.used = 0; s.tip = 0; s.earn = 0; s.best = 0; s.happy = 0; s.frz = 0; return s; }
function streak(w, s) { const plus = n => s.cap ? $t(`+${[2, 4][n]} hamle`, `+${[2, 4][n]} moves`) : $t(`+${[10, 20][n]} sn`, `+${[10, 20][n]} sec`); return `<div class="ws"><b>${im('fire')} ${$t(`Galibiyet serisi: ${w}`, `Win streak: ${w}`)}</b><div>${[[$t('1 joker', '1 joker')], [$t('1 joker', '1 joker'), plus(0)], [$t('2 joker', '2 jokers'), plus(1)]].map((t, i) => `<span class="${Math.min(3, w) === i + 1 ? 'on' : ''}">${im('joker')}${t.join('<br>')}</span>`).join('')}</div></div>`; }
const setTxt = s => (s.n === 4 ? $t('dörtlü', 'sets of 4') : $t('üçlü', 'matches'));
const orderRow = g => `<div class="ord">${Object.entries(g.need).map(([t, n]) => `<span class="${n > 0 ? '' : 'ok'}">${im(t)}<b>${n > 0 ? n : TICK}</b></span>`).join('')}</div>`;
const goalTxt = g => !g ? $t('Rafları boşalt', 'Clear the shelves') : g.k === 'cus' ? $t(`${g.n} müşteriyi sevindir`, `Serve ${g.n} customers`) : g.k === 'big' ? $t('Büyük siparişi hazırla', 'Complete the big order') : $t('Siparişteki üçlüleri topla', 'Collect the matches on the order');
function pre(l) {
  const s = make(l), all = s.cells.flatMap(c => c.layers.flat().filter(Boolean)), k = all.filter(x => x.box).length, i = all.filter(x => x.ice).length, L = s.cells.filter(c => c.lock).length;
  const tw = Engine.twists(l), T = [!s.goal && ['elma', s.total, setTxt(s)], s.goal?.k === 'cus' && ['bell', s.goal.n, $t('müşteri', 'customers')], s.cap && ['hand', s.cap, $t('hamle', 'moves')], s.time && ['clock', `${Math.floor(s.time / 60)}:${String(s.time % 60).padStart(2, '0')}`, $t('süre', 'time')], ...tw.map(x => [TW[x][0], '', TW[x][1]]), k && ['box', k, $t('sürpriz kutu', 'mystery boxes')], L && ['lock', L, $t('kepenk', 'locked shelves')], i && !s.frost && ['ice', i, $t('buzlu', 'frozen')]].filter(Boolean);
  dlg($t(`Bölüm ${l}`, `Level ${l}`), `<p style="margin-top:14px"><b>${s.n === 4 ? $t('Aynı üründen 4 tane topla!', 'Match 4 of the same item!') : goalTxt(s.goal)}</b>${s.goal?.k === 'big' ? $t('<br>Ödül iki kat, sonunda sandık var', '<br>Double reward and a chest at the end') : s.hard ? $t('<br>Zor bölüm, ödül iki kat', '<br>Hard level, double reward') : ''}</p>${s.goal?.need ? orderRow(s.goal) : ''}<div class="sts">${T.slice(0, s.goal?.need ? 3 : 6).map(t => `<div>${im(t[0])}${t[1] === '' ? '' : `<b>${t[1]}</b>`}${t[2]}</div>`).join('')}</div>${l === S.lvl && l > 2 ? streak(S.ws, s) : ''}${l > 1 && S.b.jok ? `<button class="set" id="useJ" role="switch" aria-checked="false">${im('joker')}${$t(`Jokerle başla (${S.b.jok})`, `Start with a joker (${S.b.jok})`)}</button>` : ''}${l > 1 ? `<div class="mrow">${im(S.use.mas)}<span><b>${POWER[S.use.mas].n}</b>${powTxt(S.use.mas)}</span></div>` : ''}`, [[$t('Başla', 'Start'), () => { if ($('useJ')?.classList.contains('on')) { S.b.jok--; s.jk++; } close(); S.run = s; wipe(() => start(l)); }, s.hard ? 'red' : 'green'], [$t('Kapat', 'Close'), close, 'lnk']]);
  const j = $('useJ'); if (j) j.onclick = () => { Snd.tap(); j.setAttribute('aria-checked', j.classList.toggle('on')); };
}

// ---------- oyun ----------
let G = null, sel = null, drag = null, hint = null, busy = false, L = {}; const els = new Map();
function start(l, fresh) {
  if (fresh || !S.run || S.run.level !== l || !S.run.cu) S.run = make(l);
  G = S.run; sel = hint = drag = null; busy = false; els.forEach(e => e.remove()); els.clear(); $('cmb').classList.remove('on'); $('cust').innerHTML = '';
  meter(); show('game'); const z = zone(l); $('game').style.backgroundImage = `${G.hard ? 'linear-gradient(#4a0712c0,#6b1512a0 45%,#2a0510d0),' : ''}url(art/soft_${ZONES[z][0]}.webp)`; $('game').classList.toggle('hardz', !!G.hard); ambient(ZONES[z][2]); Snd.theme(z); $('gl').textContent = $t(`Bölüm ${l}`, `Level ${l}`); $('gm').src = `img/${S.use.mas}.webp`; $('pow').classList.remove('go'); $('time').hidden = !G.time && !G.cap; $('time').firstElementChild.textContent = G.cap ? $t('Hamle', 'Moves') : $t('Süre', 'Time');
  serve(); layout(); draw(); hud(); tip(); save();
  if (!calm) els.forEach(o => { const t = o.style.transform; o.style.transition = 'none'; o.style.transform = t + ' translateY(-60px) scale(.3)'; o.style.opacity = 0; void o.offsetWidth; const d = 460 + Math.random() * 300; setTimeout(() => { o.style.transition = ''; o.style.transform = t; if (o.isConnected && G) { o.style.opacity = 1; } }, d); }), setTimeout(() => G && !drag && draw(), 820);
  const iv = intro(), say = (k, i, h, p) => { if (S.seen[k]) return; S.seen[k] = 1; save(); setTimeout(() => G && !open && dlg(h, `<img class="big" style="margin-top:14px" src="img/${i}.webp" alt=""><p>${p}</p>`, [[$t('Anladım', 'Got it'), close, 'green']]), iv ? 2250 : 700); return true; };
  const has = f => G.cells.some(c => c.layers.flat().some(x => x && f(x)));
  const nt = Engine.twists(l).find(x => !S.seen['tw_' + x]);
  if (G.n === 4 && !S.seen.quad) say('quad', 'elma', $t('4’lü bölüm!', '4-match level!'), $t('Bu bölümde raflar 4 gözlü. Aynı üründen 3 değil, 4 tanesini yan yana getir.', 'Shelves have 4 spots here. Bring together 4 of the same item instead of 3.'));
  else if (l > STORY && !S.seen.usta2) say('usta2', 'tac', $t('Usta Turu', 'Master Tour'), $t('Mekânlara geri döndün, ama artık hepsinde iki numara birden var. Bakalım usta mısın!', 'You are back at the places you know, but now all of them mix two twists. Show them who the master is!'));
  else if (l > 60 && l <= STORY && !S.seen.duo) say('duo', 'fire', $t('İki numara birden!', 'Two twists at once!'), $t('Buradan sonra her bölümde iki numara birden var. Neler olduğunu bölüm başlamadan görürsün.', 'From here on every level mixes two twists. You can see which ones before you start.'));
  else if (nt) say('tw_' + nt, TW[nt][0], TW[nt][1], TW[nt][2]);
  else if (G.goal && !S.seen['g_' + G.goal.k]) say('g_' + G.goal.k, G.goal.k === 'cus' ? 'bell' : G.goal.k === 'big' ? 'gift' : 'siparis', G.goal.k === 'cus' ? $t('Müşteri görevi', 'Customer quest') : G.goal.k === 'big' ? $t('Büyük sipariş', 'Big order') : $t('Sipariş var', 'New order'), G.goal.k === 'cus' ? $t(`Rafların hepsini boşaltman gerekmez. ${G.goal.n} müşterinin istediğini ver, bölüm biter.`, `No need to clear every shelf. Serve ${G.goal.n} customers and the level is done.`) : $t('Rafların hepsini boşaltman gerekmez. Yukarıda gösterilen ürünlerden yazan sayı kadar üçlü topla, bölüm biter.', 'No need to clear every shelf. Collect as many matches of each item as shown at the top and the level is done.') + (G.goal.k === 'big' ? $t(' Sonunda sandık ve yeni bir mekân seni bekliyor.', ' A chest and a new place are waiting at the end.') : ''));
  else if (l > 1 && !S.seen.cust) say('cust', 'kedi', $t('Müşteri geldi', 'A customer!'), $t('Balondaki ürünü üçle, sabrı bitmeden bahşişi kap. Karşılamazsan bir şey kaybetmezsin.', 'Match the item in the bubble before they run out of patience to earn a tip. You lose nothing if you miss it.'));
  else if (G.cap && !S.seen.moves) say('moves', 'hand', $t('Hamle sınırı', 'Move limit'), $t('Hamlelerin bitmeden rafları boşalt. Ne kadar çok hamlen kalırsa o kadar çok yıldız alırsın.', 'Empty the shelves before you run out of moves. The more moves you have left, the more stars you get.'));
  else if (has(x => x.box) && !S.seen.box) say('box', 'box', $t('Sürpriz kutu', 'Mystery box'), $t('İçinde ne var belli değil. Yanındaki, altındaki ya da üstündeki rafta üçlü yapınca açılır.', 'Who knows what is inside? Make a match on the shelf beside, below or above it to open it.'));
  else if (G.cells.some(c => c.lock) && !S.seen.lock) say('lock', 'lock', $t('Kepenkli raf', 'Locked shelf'), $t('Üstündeki sayı kadar üçlü toplayınca kepenk açılır.', 'Make as many matches as the number shows to open it.'));
  else if (G.time && !S.seen.time) say('time', 'clock', $t('Süreli bölüm', 'Timed level'), $t('Bu bölümde hamle sınırı yok, saate karşı oynuyorsun.', 'No move limit here, you are playing against the clock.'));
  else if (has(x => x.ice) && !S.seen.ice) say('ice', 'ice', $t('Buzlu ürün', 'Frozen item'), $t('Buzdaki ürün yerinden oynamaz. Topladığın her üçlü buzu bir kat çatlatır.', 'A frozen item cannot be moved. Every match you make cracks one layer of ice.'));
  if (G.jk) setTimeout(() => G && jokers(), iv ? 2100 : 1100);
}
// bölüm başında ekrana gelen büyük yazı: kaç hamle ya da ne kadar süre var
let introT = 0;
function intro() {
  const e = $('intro'); e.classList.remove('go'); if (!G.cap && !G.time) return false; const m = G.cap ? Math.max(0, G.cap - G.moves) : 0, t = Math.max(0, Math.ceil(G.left || 0)), old = G.moves > 0;
  e.innerHTML = `${G.n === 4 ? `<em class="q4">${$t('4’lü bölüm', '4-match level')}</em>` : ''}${G.hard ? `<em>${im('fire')}${G.goal?.k === 'big' ? $t('Büyük sipariş', 'Big order') : $t('Zor bölüm', 'Hard level')}</em>` : ''}${G.cap ? `<b>${m}</b><strong>${old ? $t('hamlen kaldı', m === 1 ? 'move left' : 'moves left') : $t('hamlen var', 'moves')}</strong>` : `<strong>${im('clock')}${$t('Süreli bölüm', 'Timed level')}</strong><b>${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}</b>`}<small>${G.n === 4 ? $t('Aynı üründen 4 tane topla', 'Match 4 of the same item') : goalTxt(G.goal)}</small>`;
  void e.offsetWidth; e.classList.add('go'); introT = performance.now() + 2100; setTimeout(() => G && Snd.bell(), 420); return true;
}
// mekâna özel hafif hareket; rafların arkasında kalır, ürünlerin önüne geçmez
function ambient(k) { const n = calm ? 0 : { dust: 5, spark: 6, gull: 2, snow: 9, twink: 8, meteor: 2, petal: 5, party: 6, bubble: 6, magic: 6 }[k], R = (a, b) => a + Math.random() * (b - a); $('amb').className = k;
  $('amb').innerHTML = Array.from({ length: n }, (_, i) => { const d = { dust: R(9, 15), spark: R(3.5, 7), gull: R(13, 20), snow: R(7, 13), twink: R(1.6, 3.4), meteor: R(6, 11), petal: R(8, 14), party: R(7, 12), bubble: R(6, 12), magic: R(5, 10) }[k]; return `<i style="left:${k === 'gull' || k === 'meteor' ? 0 : R(1, 98)}%;top:${k === 'gull' ? R(2, 16) : k === 'twink' ? R(1, 34) : k === 'meteor' ? R(0, 22) : 0}%;--s:${R(.6, 1.3).toFixed(2)};animation-duration:${d.toFixed(1)}s;animation-delay:-${R(0, d).toFixed(1)}s">${k === 'gull' ? '<svg viewBox="0 0 40 16" width="34"><path d="M2 10Q11 0 20 9Q29 0 38 10" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/></svg>' : ''}</i>`; }).join(''); }
const skin = (e, shut) => { const k = L.cw / 468, v = L.kv; e.style.borderImage = `url(art/shelf_${ZONES[zone(G.level)][0]}${shut ? '_shut' : ''}.webp) 32 46 62 46 fill stretch`; e.style.borderWidth = `${32 * v}px ${46 * k}px ${62 * v}px`; };
function layout() {
  const b = $('board'), W = b.clientWidth, H = b.clientHeight, n = G.cells.length, N = G.n || 3, one = N === 4, wd = wide(), C = wd ? n / 2 : one ? 1 : 2, R = n / C, gap = 8, cw = Math.min((W - gap * (C - 1)) / C, wd ? H / 2 / (one ? .52 : .74) : 1e4), rh = Math.min(H / R, cw * .8), ch = rh - 7, k = cw / 468, kv = Math.min(k, ch / 330), sz = Math.min((cw - 62 * k) / N, ch - 66 * kv), y0 = Math.max(0, (H - rh * R) / 2), x0 = (W - cw * C - gap * (C - 1)) / 2;
  L = { cw, ch, sz, k, kv, at: c => wd ? [x0 + (c >> 1) * (cw + gap), y0 + (one && (c >> 1) % 2 ? 1 - c % 2 : c % 2) * rh] : one ? [0, y0 + c * rh] : [(c % 2) * (cw + gap), y0 + (c >> 1) * rh], slot: (c, i) => { const [x, y] = L.at(c); return [x + 31 * k + (cw - 62 * k) / N * (i + .5) - sz / 2, y + ch - sz - 46 * kv]; } };
  b.querySelectorAll('.cell,.shut,.nx').forEach(e => e.remove());
  G.cells.forEach((c, i) => { const [x, y] = L.at(i), css = `left:${x}px;top:${y}px;width:${cw}px;height:${ch}px`, e = document.createElement('div'); e.className = 'cell'; e.style.cssText = css; skin(e); b.prepend(e); e.dataset.c = i;
    const nx = document.createElement('div'); nx.className = 'nx'; nx.id = 'nx' + i; nx.style.cssText = `left:${x + cw - 56 * k - 22}px;top:${y + 26 * kv}px`; b.append(nx);
    if (c.lock) { const s = document.createElement('div'); s.className = 'shut'; s.id = 'sh' + i; s.style.cssText = css; skin(s, 1); s.innerHTML = `<span>${im('lock', $t('Kilitli', 'Locked'))}<em style="font-style:normal"></em></span>`; b.append(s); } });
}
// bölüm bitti mi: raflar boş, sipariş tamam ya da yeterince müşteri mutlu
const fin = () => Engine.done(G) || (G.goal?.k === 'cus' && G.happy >= G.goal.n);
const cellEl = i => $('board').querySelector(`.cell[data-c="${i}"]`);
function draw() {
  const live = new Set(), wn = G.wave && G.wave.p >= 0 && G.wave.n <= 3 ? G.wave.p : -1, vis = id => G.cells.some(c => !c.lock && c.layers[0].some(x => x && x.id === id)), sp = G.swap && G.swap.n <= 3 && G.swap.pair && G.swap.pair.every(vis) ? G.swap.pair : [];
  G.cells.forEach((c, ci) => {
    const n = c.layers.length - 1, nx = $('nx' + ci), sh = $('sh' + ci); nx.hidden = n < 2 || !!c.lock || !!c.dark; const ce = cellEl(ci); ce.classList.toggle('dark', !!c.dark && !c.lock); ce.classList.toggle('wav', ci >> 1 === wn); nx.textContent = '+' + n; if (sh && c.lock) sh.querySelector('em').textContent = c.lock;
    c.layers.slice(0, 2).forEach((F, d) => F.forEach((x, i) => {
      if (!x) return; live.add(x.id); let o = els.get(x.id); const [px, py] = L.slot(ci, i);
      if (!o) { o = document.createElement('div'); o.innerHTML = im(x.j ? 'j_' + x.j : x.t); els.set(x.id, o); $('board').append(o); }
      o.className = `it${d ? ' back' + (c.layers[0][i] ? ' hid' : '') : ''}${sel && sel.id === x.id ? ' sel' : ''}${x.t === 'joker' ? ' jok ' + (x.j || '') : ''}${c.dark && !c.lock ? ' dk' : ''}${!d && sp.includes(x.id) ? ' flo' : ''}`; o.style.width = o.style.height = L.sz + 'px'; o.style.zIndex = d ? 2 : 10; o.style.opacity = 1;
      o.style.transform = d ? `translate(${px}px,${py - L.sz * .2}px) scale(.76)` : `translate(${px}px,${py}px)`;
      let s = o.querySelector('.bx'); if (x.box) { if (!s) { s = document.createElement('span'); s.className = 'bx'; s.textContent = '?'; o.append(s); } } else if (s) s.remove(); o.classList.toggle('boxed', !!x.box);
      let q = o.querySelector('.ice'); if (x.ice) { if (!q) { q = document.createElement('span'); q.className = 'ice'; o.append(q); } q.textContent = x.ice; } else if (q) q.remove();
      const tag = (cls, on, h) => { let g = o.querySelector('.' + cls); if (on) { if (!g) { g = document.createElement('span'); g.className = cls; o.append(g); } g.innerHTML = h; } else if (g) g.remove(); };
      tag('ht', !d && x.hot > 0 && !c.dark, `${im('fire')}${x.hot}`); tag('uf', !d && sp.includes(x.id), `${im('ufo')}${G.swap?.n}`);
    }));
  });
  let wv = $('wv'); if (wn >= 0) { if (!wv) { wv = document.createElement('div'); wv.id = 'wv'; BD.append(wv); } const [ax, ay] = L.at(wn * 2), [bx, by] = L.at(wn * 2 + 1); wv.innerHTML = `${im('dalga')}${G.wave.n}`; wv.style.left = (ax + bx + L.cw) / 2 + 'px'; wv.style.top = (ay + by + L.ch) / 2 + 'px'; } else wv?.remove();
  els.forEach((o, id) => { if (!live.has(id) && !/pop|fly/.test(o.className)) { o.remove(); els.delete(id); } });
}
function hud() {
  const cus = G.goal?.k === 'cus', nd = G.goal?.need, T = cus ? G.goal.n : G.total, d = cus ? Math.min(T, G.happy) : T - Engine.count(G) / (G.n || 3); $('pi').style.width = d / T * 100 + '%'; $('pt').textContent = cus ? $t(`${d}/${T} müşteri`, `${d}/${T} customers`) : `${d}/${T} ${setTxt(G)}`; $('pi').parentNode.hidden = !!nd; $('goal').hidden = !nd; if (nd) { const h = orderRow(G.goal); if ($('goal').dataset.h !== JSON.stringify(nd)) { $('goal').innerHTML = h; $('goal').dataset.h = JSON.stringify(nd); } } clock();
  for (const k in BST) $(BST[k][0]).querySelector('b').innerHTML = S.b[k] || im('coin') + BST[k][1]; $('bFrz').hidden = !G.time && !G.cap; $('bFrz').firstElementChild.src = `img/${G.cap ? 'hand' : 'hourglass'}.webp`; $('frzT').textContent = G.cap ? $t('+3 hamle', '+3 moves') : $t('Dondur', 'Freeze');
}
function clock() { if (G.cap) { const m = Math.max(0, G.cap - G.moves); $('time').lastElementChild.textContent = m; $('time').classList.toggle('low', m <= 5); $('time').classList.remove('frz'); return; } if (!G.time) return; const t = Math.max(0, Math.ceil(G.left)); $('time').lastElementChild.textContent = `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; $('time').classList.toggle('low', t <= 15 && !G.frz); $('time').classList.toggle('frz', G.frz > 0); }
// seri: bir üçlüden sonraki 3 hamle içinde yenisi yapılırsa sürer
function meter() { const m = $('cmb'), on = G.combo > 1; m.classList.toggle('on', on); if (on) { m.lastChild.innerHTML = `${im('fire')} x${G.combo}`; m.firstChild.style.width = Math.max(0, comboLim() - G.gap) / comboLim() * 100 + '%'; } }
function jokers() { while (G && G.jk > 0) { const j = jokKind(G.jx > 0), id = Engine.addJoker(G, Math.random, j); if (!id) break; G.jk--; if (G.jx > 0) G.jx--; draw(); const o = els.get(id); if (o && !calm) { const t = o.style.transform; o.style.transition = 'none'; o.style.transform = t + ' translateY(-220px) rotate(-200deg) scale(2)'; o.style.zIndex = 97; void o.offsetWidth; o.style.transition = 'transform .6s cubic-bezier(.4,0,.5,1.3)'; o.style.transform = t; setTimeout(() => { o.style.transition = ''; if (o.isConnected) { o.style.zIndex = 10; burst(...mid(o), 26, 7, 1); } }, 620); } Snd.bell(); flash(j ? JOK[j][0] + '!' : $t('Joker!', 'Joker!'));
  if (j && !S.seen['j_' + j]) { const tell = () => { if (!G || busy) return; if (open || drag) return void setTimeout(tell, 700); if (S.seen['j_' + j]) return; S.seen['j_' + j] = 1; save(); dlg(JOK[j][0], `<img class="big" style="margin-top:14px" src="img/j_${j}.webp" alt=""><p>${JOK[j][1]}</p>`, [[$t('Anladım', 'Got it'), close, 'green']]); }; setTimeout(tell, 900); }
  else if (!j && !S.seen.jok) { const tell = () => { if (!G || busy) return; if (open) return void setTimeout(tell, 700); S.seen.jok = 1; save(); dlg($t('Joker kazandın', 'You won a joker'), `<img class="big" style="margin-top:14px" src="img/joker.webp" alt="">${$t(`<p>Joker her ürünün yerine geçer. İki aynı ürünün yanına koy, eksik üçüncüsü kendiliğinden toplanır. 4’lü seri yaptıkça yenisi düşer.</p>`, `<p>A joker stands in for any item. Put it next to two of the same item and the missing third is collected for you. Reach a 4x streak to earn more.</p>`)}`, [[$t('Anladım', 'Got it'), close, 'green']]); }; setTimeout(tell, 900); }
  const ev = Engine.settle(G); if (ev.length) { events(ev); draw(); hud(); meter(); if (!busy && fin()) check(); } } save(); }
function flash(t) { const m = $('msg'); m.textContent = t; m.style.fontSize = t.length > 9 ? '40px' : ''; m.classList.remove('go'); void m.offsetWidth; m.classList.add('go'); }

// ---------- müşteriler ----------
function serve() {
  if (G.level < 2) return;
  while (G.cu.length < 2 && (G.used < PAY.custMax || G.goal?.k === 'cus')) { const left = {}, vis = {}; G.cells.forEach(c => c.layers.forEach((F, d) => F.forEach(x => { if (x && x.t !== 'joker') { left[x.t] = 1; if (!d && !c.lock) vis[x.t] = (vis[x.t] || 0) + 1; } })));
    const o = Object.keys(left).filter(t => !G.cu.some(c => c.t === t)); if (!o.length) break; o.sort((a, b) => (vis[b] || 0) - (vis[a] || 0)); const m = is('panda') ? 15 : 11; G.cu.push({ id: ++G.used, w: WHO[(G.level * 3 + G.used * 5) % 13], t: o[0], left: m, max: m }); }
  $('cust').querySelectorAll('.cu:not(.bye)').forEach(e => { if (!G.cu.some(c => c.id == e.dataset.i)) e.remove(); });
  G.cu.forEach((c, i) => { let e = $('cust').querySelector(`[data-i="${c.id}"]`); if (!e) { e = document.createElement('div'); e.className = 'cu new'; e.dataset.i = c.id; e.innerHTML = `${im(c.w, $t('Müşteri', 'Customer'))}<div class="say">${im(c.t)}<span></span>${im('coin', '', 'c')}<u><i></i></u></div>`; $('cust').append(e); }
    e.style.order = i; e.querySelector('span').textContent = '+' + tipOf(c); const u = e.querySelector('u'); u.className = c.left / c.max < .35 ? 'lo' : ''; u.firstChild.style.width = c.left / c.max * 100 + '%'; });
}
const tipOf = c => c.left > c.max / 2 ? PAY.tipFast : PAY.tipSlow;
function bye(c, ok) { if (!G) return; G.cu = G.cu.filter(x => x !== c); const e = $('cust').querySelector(`[data-i="${c.id}"]`); if (!e) return; if (ok) e.classList.add('yes'); else e.querySelector('.say img').src = 'img/angry.webp'; e.dataset.i = 'x'; e.classList.add('bye'); e.style.position = 'absolute'; e.style.left = e.offsetLeft + 'px'; e.style.width = '46%'; e.style.bottom = 0; setTimeout(() => e.remove(), 1000); }

// ---------- maskot özelliği ----------
function roll() { const q = POWER[S.use.mas]; if (!q.p || (G.ab || 0) >= q.max || Math.random() >= q.p) return; const k = S.use.mas, end = fin(); let t;
  if (k === 'hamster' || k === 'aslan') { const c = k === 'aslan' ? 40 : 10; G.mas = (G.mas || 0) + c; t = $t(`+${c} para`, `+${c} coins`); }
  else if (end) return;
  else if (k === 'kedi' || k === 'tavsan') { const [m, sec] = k === 'kedi' ? [2, 10] : [3, 20]; if (G.cap) { G.cap += m; t = $t(`+${m} hamle`, `+${m} moves`); } else if (G.time) { G.left += sec; t = $t(`+${sec} saniye`, `+${sec} seconds`); } else return; }
  else if (k === 'tilki' || k === 'ejder') { G.jk++; if (k === 'ejder') G.jx = (G.jx || 0) + 1; t = $t('Joker geliyor', 'Joker incoming'); }
  else if (k === 'kaplan') { const ok = G.cells.some(c => c.lock || c.layers[0].some(x => x && (x.ice || x.box))); if (!ok) return; if (G.cap) { G.cap += 3; t = $t('Kırdı! +3 hamle', 'Smash! +3 moves'); } else { G.left += 15; t = $t('Kırdı! +15 saniye', 'Smash! +15 seconds'); } setTimeout(() => { if (!G || busy) return; const ev = Engine.smash(G); if (ev) { events(ev); draw(); hud(); meter(); save(); check(); } }, 650); }
  G.ab = (G.ab || 0) + 1; setTimeout(() => G && power(k, t), 350); }
function power(k, t) { const e = $('pow'); e.innerHTML = `${im(k)}<div><b>${POWER[k].n}</b><span>${t}</span></div>`; e.classList.remove('go'); void e.offsetWidth; e.classList.add('go'); Snd.power(); buzz([20, 40, 20, 40, 60]); const m = $('gm'); m.classList.remove('act'); void m.offsetWidth; m.classList.add('act'); burst(...mid(m), 22, 6, 1); hud();
  if (k === 'aslan' || k === 'hamster') coins(...mid(e), $('gm'), k === 'aslan' ? 14 : 5); else if (/hamle|saniye|moves|seconds/.test(t)) burst(...mid($('time')), 18, 5, 1); }
function tip() {
  $('hand')?.remove(); if (G.level === 1 && !hint) { const s = Engine.solve(G, 20, 3); hint = s && s[0]; }
  const t = G.level === 1 ? $t('Aynı 3 ürünü tek rafta topla', 'Put 3 of the same item on one shelf') : G.level === 2 && !G.moves ? $t('Ön sıra boşalınca arkadakiler öne gelir', 'Clear the front row to bring the back row forward') : ''; $('tip').innerHTML = t && `<span>${t}</span>`;
  if (hint) { const [c1, i1, c2, i2] = hint, h = new Image(); h.src = 'img/hand.webp'; h.id = 'hand'; h.alt = ''; $('board').append(h); const go = (c, i) => { const [x, y] = L.slot(c, i); h.style.transform = `translate(${x + L.sz * .3}px,${y + L.sz * .55}px)`; }; go(c1, i1);
    const step = k => { if (!h.isConnected) return; k ? go(c2, i2) : go(c1, i1); setTimeout(step, 750, !k); }; setTimeout(step, 400, true); }
}
function events(ev) {
  ev.forEach(e => {
    if (e.k === 'match') {
      const t = e.items.find(x => x.t !== 'joker').t, cu = G.cu.find(c => c.t === t), combo = G.combo = G.gap <= comboLim() ? G.combo + 1 : 1; G.gap = 0; G.best = Math.max(G.best, combo); S.sa.best = Math.max(S.sa.best, combo); track('match'); if (combo === 4) track('combo'); if (combo >= 4 && (combo - 4) % 6 === 0 && (G.won = (G.won || 0) + 1) <= 3) G.jk++; // bölüm başına en çok 3 joker kazanılır
      G.earn += PAY.match; if (e.hot) { G.hotc = (G.hotc || 0) + e.hot * PAY.hot; const o = els.get(e.items[1].id); if (o) coins(...mid(o), $('gm'), 3 * e.hot); }
      (e.js || []).forEach(j => { const o = els.get(e.items.find(x => x.j === j)?.id); if (j === 'hamle') { if (G.cap) G.cap += 3; else if (G.time) G.left += 15; if (o) burst(...mid(o), 20, 6, 1); if (G.cap || G.time) flash(G.cap ? $t('+3 hamle', '+3 moves') : $t('+15 saniye', '+15 seconds')); } if (j === 'altin') { G.jg = (G.jg || 0) + JGOLD; if (o) coins(...mid(o), $('gm'), 10); } }); roll(); Snd.match(combo); buzz(combo > 2 ? [20, 30, 40] : 25); if (combo > 1 && !(e.js || []).includes('hamle')) { flash(combo > 6 ? $t(`${combo}’li seri!`, `${combo}x streak!`) : WORD[combo]); }
      if (combo > 3 && !calm) { $('board').classList.remove('shake'); void $('board').offsetWidth; $('board').classList.add('shake'); }
      let to; if (cu) { to = $('cust').querySelector(`[data-i="${cu.id}"]`); G.happy++; G.tip += tipOf(cu); track('cust'); }
      const br = BD.getBoundingClientRect();
      e.items.concat(e.extra || []).forEach((x, i) => { const o = els.get(x.id); if (!o) return; els.delete(x.id); if (e.c >= 0) { const J = e.items.findIndex(q => q.t === 'joker'), p = i < e.items.length ? i : J, [a, b] = L.slot(e.c, e.at ? e.at[p] : p); o.style.transform = `translate(${a}px,${b}px)`; } o.style.zIndex = 98; o.style.opacity = 1; o.className = 'it pop0 fly'; o.querySelector('.ice')?.remove(); o.querySelectorAll('.bx,.ht,.uf').forEach(q => q.remove());
        setTimeout(() => { burst(...mid(o), cu ? 5 : 8 + combo * 2, 4 + combo * .6, combo > 2);
          if (to && !calm) { const [a, b] = mid(to.firstElementChild || to); o.style.transform = `translate(${a - br.x - L.sz / 2}px,${b - br.y - L.sz / 2}px) scale(.35)`; o.style.transitionDelay = i * .05 + 's'; setTimeout(() => o.remove(), 560 + i * 50); } else { o.className = 'it pop'; setTimeout(() => o.remove(), 380); } }, calm ? 0 : 160); });
      if (cu) { const c = to && mid(to); setTimeout(() => { Snd.bell(); if (c) coins(c[0], c[1], $('gm'), 4); }, calm ? 0 : 700); setTimeout(bye, calm ? 0 : 560, cu, true); G.cu = G.cu.filter(c2 => c2 !== cu); }
    } else if (e.k === 'unlock') { Snd.shut(); const s = $('sh' + e.c); if (s) { s.classList.add('up'); burst(...mid(s), 26, 7, 1); setTimeout(() => s.remove(), 620); } }
    else if (e.k === 'crack' || e.k === 'thaw') { Snd.ice(); const o = els.get(e.item.id); if (o) { if (e.k === 'thaw') burst(...mid(o), 14, 5); else { const q = o.querySelector('.ice'); q && q.classList.add('crk'); setTimeout(() => q && q.classList.remove('crk'), 320); } } }
    else if (e.k === 'boom') { Snd.shut(); buzz([50, 30, 60]); const c = cellEl(e.c); if (c) { burst(...mid(c), 46, 11); if (!calm) { BD.classList.remove('shake'); void BD.offsetWidth; BD.classList.add('shake'); } } }
    else if (e.k === 'lit') { Snd.star(1); const c = cellEl(e.c); if (c) { c.classList.add('lit'); setTimeout(() => c.classList.remove('lit'), 600); } }
    else if (e.k === 'cool') { const o = els.get(e.item.id); if (o) o.classList.remove('sel'); }
    else if (e.k === 'wave') { Snd.wipe(); buzz([15, 30, 15]); if (!calm) { const [x, y] = L.at(e.p * 2), [x2, y2] = L.at(e.p * 2 + 1), w = new Image(); w.src = 'img/dalga.webp'; w.alt = ''; w.className = 'sweep'; w.style.cssText = `left:${Math.min(x, x2)}px;top:${y}px;width:${L.ch}px;--dx:${x2 - x + L.cw - L.ch}px;--dy:${y2 - y}px`; BD.append(w); setTimeout(() => w.remove(), 750); } }
    else if (e.k === 'swap') { Snd.unbox(); e.items.forEach(x => { const o = els.get(x.id); if (o) { burst(...mid(o), 10, 4); o.classList.add('hop'); } }); }
    else if (e.k === 'open') { Snd.unbox(); track('box'); const o = els.get(e.item.id); if (o) burst(...mid(o), 18, 6, 1); }
  });
}
function after(ev, tick) { hint = null; sel = null; if (tick) { G.cu.forEach(c => c.left--); G.gap++; } events(ev); if (tick && !fin()) events(Engine.tick(G)); if (G.gap >= comboLim()) G.combo = 0; meter(); G.cu.filter(c => c.left <= 0).forEach(c => bye(c, false)); draw(); hud(); tip(); save(); setTimeout(() => G && !busy && serve(), ev.some(e => e.k === 'match') ? 950 : 0); if (tick) G.cu.length && refresh(); if (G.jk && !fin()) setTimeout(() => G && !busy && jokers(), 420); check(); }
const refresh = () => G.cu.forEach(c => { const e = $('cust').querySelector(`[data-i="${c.id}"]`); if (!e) return; e.querySelector('span').textContent = '+' + tipOf(c); const u = e.querySelector('u'); u.className = c.left / c.max < .35 ? 'lo' : ''; u.firstChild.style.width = c.left / c.max * 100 + '%'; });
function check() {
  if (fin()) { busy = true; setTimeout(win, 1100); return; }
  if (G.cap && G.moves >= G.cap) { busy = true; setTimeout(lose, 800, 'moves'); return; }
  if (!Engine.empties(G)) { busy = true; setTimeout(lose, 500, 'full'); }
}
function act(c1, i1, c2, near) {
  const f = G.cells[c2].layers[0], o = f.map((_, i) => i).filter(i => !f[i]).sort((a, b) => Math.abs(a - near) - Math.abs(b - near));
  const ev = o.length ? Engine.move(G, c1, i1, c2, o[0]) : null; if (!ev) { sel = null; Snd.bad(); draw(); return; }
  Snd.put(); buzz(8); const e = cellEl(c2); e.classList.remove('land'); void e.offsetWidth; e.classList.add('land'); after(ev, true);
}
const locate = (x, y) => { for (let c = 0; c < G.cells.length; c++) { const [a, b] = L.at(c); if (x >= a - 5 && x <= a + L.cw + 5 && y >= b - 4 && y <= b + L.ch + 4) return [c, Math.max(0, Math.min((G.n || 3) - 1, Math.floor((x - a) / (L.cw / (G.n || 3)))))]; } return null; };
const BD = $('board'), xy = e => { const r = BD.getBoundingClientRect(); return [e.clientX - r.x, e.clientY - r.y]; };
BD.onpointerdown = e => { if (!G || busy || open || drag || wiping) return; const [x, y] = xy(e), p = locate(x, y); if (!p) { sel = null; draw(); return; }
  const [c, i] = p, it = !G.cells[c].lock && G.cells[c].layers[0][i]; if (G.cells[c].lock || (it && (it.ice || it.box))) { Snd.bad(); const q = it && els.get(it.id).querySelector('.ice,.bx'); if (q) { q.classList.add('crk'); setTimeout(() => q.classList.remove('crk'), 320); } return; }
  if (it) { try { BD.setPointerCapture(e.pointerId); } catch {} drag = { pid: e.pointerId, c, i, it, x, y, on: false }; } else if (sel) act(sel.c, sel.i, c, i); };
BD.onpointermove = e => { if (!drag || e.pointerId !== drag.pid) return; const [x, y] = xy(e), o = els.get(drag.it.id); if (!drag.on && Math.hypot(x - drag.x, y - drag.y) > 8) { drag.on = true; sel = null; draw(); Snd.pick(); o.classList.add('drag'); }
  if (drag.on) { drag.nx = x; drag.ny = y - L.sz * .25; o.style.transform = `translate(${x - L.sz / 2}px,${y - L.sz * .75}px) scale(1.22) rotate(${Math.max(-14, Math.min(14, (x - (drag.lx || x)) * 2))}deg)`; drag.lx = x; const p = locate(x, drag.ny); BD.querySelectorAll('.cell').forEach(k => k.classList.toggle('hot', !!p && +k.dataset.c === p[0] && p[0] !== drag.c && !G.cells[p[0]].lock && G.cells[p[0]].layers[0].some(q => !q))); } };
const up = e => { if (!drag || e.pointerId !== drag.pid) return; const d = drag; drag = null; BD.querySelectorAll('.hot').forEach(k => k.classList.remove('hot')); els.get(d.it.id)?.classList.remove('drag'); if (!G || busy) { if (G) draw(); return; }
  if (d.on) { const p = e.type === 'pointerup' && locate(d.nx, d.ny); if (p && p[0] !== d.c) act(d.c, d.i, p[0], p[1]); else draw(); }
  else { sel = sel && sel.id === d.it.id ? null : { id: d.it.id, c: d.c, i: d.i }; if (sel) Snd.pick(); draw(); } };
BD.onpointerup = up; BD.onpointercancel = up;

// ---------- yardımcılar ----------
function pay(k) { if (S.b[k]) { S.b[k]--; return true; } const p = BST[k][1]; if (S.coins >= p) { S.coins -= p; return true; } Snd.bad(); flash($t('Para yetmiyor', 'Not enough coins')); return false; }
const off = () => !G || busy || open || wiping || drag;
const doShuf = () => { G.cells = Engine.reshuffle(G, Date.now() & 0xffff).cells; draw(); setTimeout(() => { if (G) after(Engine.settle(G)); }, 300); };
$('bHint').onclick = () => { if (off() || hint) return; const s = Engine.solve(G, 40, G.moves + 7); if (!s) { flash($t('Karıştırmayı dene', 'Try a shuffle')); return; } if (!pay('hint')) return; hint = s[0]; Snd.bell(); hud(); tip(); save(); };
$('bMag').onclick = () => { if (off() || !pay('mag')) return; after(Engine.magnet(G) || []); };
$('bShuf').onclick = () => { if (off() || !pay('shuf')) return; Snd.wipe(); doShuf(); hud(); };
$('bFrz').onclick = () => { if (off() || G.frz || !pay('frz')) return; if (G.cap) { G.cap += 3; Snd.bell(); flash($t('+3 hamle', '+3 moves')); burst(...mid($('time')), 16, 5, 1); hud(); save(); return; } G.frz = 20; Snd.ice(); flash($t('20 sn dondu!', 'Frozen for 20 sec!')); hud(); save(); };
$('bHome').onclick = () => { if (busy || wiping || open) return; Snd.tap(); save(); wipe(() => home()); }; // bölüm kayıtlı kalır, $t('Devam et', 'Continue') ile sürer
$('bPause').onclick = () => { if (busy || wiping) return; Snd.tap(); settings(true); };

// ---------- sonuç ----------
function win() {
  if (!G) return; const l = G.level, first = l === S.lvl, ex = G.ex || 0, dp = DIF[G.dif ?? 1], rest = G.cap ? (G.cap - ex - G.moves) / (G.cap - ex) : G.time ? (G.left - ex) / (G.time - ex) : 1, st = rest >= .12 ? 3 : rest >= .04 ? 2 : 1, newSt = Math.max(0, st - (S.st[l] || 0)), part = [['elma', G.earn, setTxt(G)], ['bell', G.tip, $t('müşteri', 'customers')], ...(G.goal ? [['siparis', PAY[G.goal.k], $t('görev', 'quest')]] : []), ...(G.n === 4 ? [['trophy', PAY.quad, $t('4’lü bölüm', '4-match level')]] : []), ['star', newSt * PAY.star, $t('yıldız', 'stars')], ...(G.hotc ? [['fire', G.hotc, $t('sıcak ürün', 'hot items')]] : []), ...(G.mas ? [['gm', G.mas, $t('maskot', 'mascot')]] : []), ...(G.jg ? [['joker', G.jg, $t('altın joker', 'gold joker')]] : [])], mul = (G.hard && first ? PAY.hard : 1) * bonus() * dp.p, c = Math.round(((G.earn + G.tip + (G.goal ? PAY[G.goal.k] : 0) + (G.n === 4 ? PAY.quad : 0)) * (first ? 1 : PAY.replay) + newSt * PAY.star) * mul + (G.hotc || 0) + (G.mas || 0) + (G.jg || 0)), g = G;
  S.coins += c; S.inc = [...(S.inc || []), c].slice(-5); if (first) { e7win(); S.lvl = l + 1; S.ws++; if (miniAt(l)) S.mg = l; } score((LB.win + LB.star * st) * dp.w * (first ? 1 : PAY.replay)); track('win'); track('star', Math.max(0, st - (S.st[l] || 0))); S.st[l] = Math.max(st, S.st[l] || 0); S.run = null; if (first && l % 10 === 0) reward(l); const na = ACH.filter(a => tier(a) > (S.an[a[0]] || 0)); na.forEach(a => S.an[a[0]] = tier(a)); save(); Snd.win(); buzz([30, 50, 30, 50, 90]);
  [.25, .5, .75].forEach((x, i) => setTimeout(burst, 300 + i * 200, innerWidth * x, innerHeight * .25, 45, 10, 1));
  dlg(['', $t('Bitti!', 'Done!'), $t('Harika iş!', 'Great job!'), $t('Kusursuz!', 'Perfect!')][st], `<div class="stars">${[0, 1, 2].map(i => `<img src="img/star.webp" alt="" class="${i < st ? 'on' : 'x'}" style="animation-delay:${.35 + i * .3}s">`).join('')}</div><div class="sts"><div>${im('fire')}<b>x${g.best}${$t(`</b>en uzun seri<`, `</b>best streak<`)}/div><div>${im('bell')}<b>${g.happy}${$t(`</b>mutlu müşteri<`, `</b>happy customers<`)}/div><div>${im(g.cap ? 'hand' : 'fire')}<b>${g.cap ? g.cap - g.moves : S.ws}</b>${g.cap ? $t('kalan hamle', 'moves left') : $t('galibiyet serisi', 'win streak')}</div></div><div class="gain" style="margin-bottom:2px">${im('coin')}<span id="cnt">0</span></div><p class="how">${part.map(([, v, t]) => `${t} ${v}`).join(' + ')}${first ? '' : $t(', tekrar oynanış yarım', ', half on replays')}${dp.p !== 1 ? `<br>${dp.n}: ${$t('kazanç', 'earnings')} ×${String(dp.p).replace('.', $t(',', '.'))}` : ''}${mul / dp.p > 1.001 ? `<br>${G.hard && first ? $t('zor bölüm ×2', 'hard level ×2') : ''}${G.hard && first && bonus() > 1 ? ', ' : ''}${bonus() > 1 ? (rankPay() ? $t(`reyon ve rank bonusu %${Math.round((bonus() - 1) * 100)}`, `shop and rank bonus ${Math.round((bonus() - 1) * 100)}%`) : $t(`reyon bonusu %${Math.round((bonus() - 1) * 100)}`, `department bonus ${Math.round((bonus() - 1) * 100)}%`)) : ''}` : ''}</p>${first && e7on() && e7().n && (e7().got < 7) ? `<div class="e7w"><b>${$t('7’de 7', '7 in a Row')}</b>${e7row()}</div>` : ''}${na.length ? `<div class="mrow ach">${im(na[0][1])}<span><b>${$t('Yeni başarım!', 'New achievement!')}</b>${na.map(a => a[2]).slice(0, 3).join(', ')}${na.length > 3 ? '…' : ''}</span></div>` : ''}`, [[first && S.mg === l ? im('oyun') + $t('Mini oyun!', 'Mini game!') : $t('Sonraki bölüm', 'Next level'), () => { close(); const go = () => kurAsk(() => pre(Math.min(l + 1, S.lvl))), nx = () => parties(() => S.mg ? bonusAsk(go) : go()); first ? wipe(() => home({ from: l - 1, then: nx })) : parties(go); }, 'green'], [$t('Ana menü', 'Main menu'), () => { close(); wipe(() => home()); }, 'plain']]);
  if (!calm) [...Array(st)].forEach((_, i) => setTimeout(Snd.star, 450 + i * 300, i));
  const el = $('cnt'), t0 = performance.now() + (calm ? -2e3 : 900), f = t => { if (!el.isConnected) return; const k = Math.max(0, Math.min(1, (t - t0) / 700)); el.textContent = '+' + Math.round(c * k); if (k < 1) requestAnimationFrame(f); else Snd.coin(); }; requestAnimationFrame(f);
}
// mekân bitti: sandık hemen verilir, kutlama ilk fırsatta gösterilir (oyun kapansa da kaybolmaz)
function reward(l) { S.fest = l; if (l === STORY) { S.fin = 2; S.coins += FINAL; } else { S.coins += CHEST; S.b[['hint', 'mag', 'shuf', 'frz'][l / 10 % 4]]++; } save(); }
function fest(next) {
  const l = S.fest, last = l === STORY, z = zone(l + 1), tw = Engine.twists(l + 1); S.fest = 0; save(); Snd.win(); [.2, .5, .8].forEach((x, i) => setTimeout(burst, 200 + i * 220, innerWidth * x, innerHeight * .28, 46, 10, 1));
  const gain = last ? `${im('coin')}${FINAL}` : `${im('coin')}${CHEST} ${im({ hint: 'bulb', mag: 'magnet', shuf: 'shuffle', frz: 'hand' }[['hint', 'mag', 'shuf', 'frz'][l / 10 % 4]])}1`;
  dlg(last ? $t('100 bölüm bitti!', 'All 100 levels done!') : $t('Sandık açıldı!', 'Chest opened!'), `<img class="big" style="margin-top:14px" src="img/${last ? 'tac' : 'gift'}.webp" alt=""><div class="gain">${gain}</div>${last ? $t('<p>100 bölümü ve 10 mekânın hepsini bitirdin! Tacın artık maskotunun başında.</p>', '<p>You finished all 100 levels and all 10 places! Your mascot now wears the crown.</p>') : ''}<div class="newz" style="background-image:linear-gradient(#0004,#0008),url(art/bg_${ZONES[z][0]}.webp)"><b>${l >= STORY ? $t('Usta Turu', 'Master Tour') + ': ' : $t('Yeni mekân: ', 'New place: ')}${ZONES[z][1]}</b><div>${(ZG[z].length ? ZG[z] : []).map(t => im(t)).join('')}${tw.map(t => `<span>${im(TW[t][0])}${TW[t][1]}</span>`).join('')}</div></div>`, [[$t('Devam', 'Continue'), () => { close(); if (next) next(); else { $('coins').textContent = S.coins; } }, 'green']]);
}
function lose(why) {
  if (!G) return; if (why === 'full' && G.cap && G.moves >= G.cap) why = 'moves'; Snd.lose(); const l = G.level, cq = G.goal?.k === 'cus', n = cq ? G.goal.n - G.happy : G.goal ? Object.values(G.goal.need).reduce((a, b) => a + Math.max(0, b), 0) : Engine.count(G) / (G.n || 3), resume = f => () => { f(); busy = false; close(); hud(); save(); };
  const W = { full: [$t('Raflar doldu', 'Shelves are full'), S.b.shuf ? $t(`Karıştır (${S.b.shuf} hakkın var)`, `Shuffle (${S.b.shuf} left)`) : $t('Karıştır', 'Shuffle') + cost(BST.shuf[1]), S.b.shuf || S.coins >= BST.shuf[1], resume(() => { pay('shuf'); doShuf(); })],
    time: [$t('Süre bitti', 'Time is up'), $t('30 saniye ekle', 'Add 30 seconds') + cost(REVIVE), S.coins >= REVIVE, resume(() => { S.coins -= REVIVE; G.left = 30; })], moves: [$t('Hamlen bitti', 'Out of moves'), $t('5 hamle ekle', 'Add 5 moves') + cost(REVIVE), S.coins >= REVIVE, resume(() => { S.coins -= REVIVE; G.cap += 5; setTimeout(() => { if (G) { G.jk && jokers(); check(); } }, 50); })] }[why];
  dlg(W[0], `<img class="big" style="margin-top:14px" src="img/sad.webp" alt=""><p>${cq ? $t(`${n} müşteri daha sevinseydi tamamdı.`, `${n} more happy ${n === 1 ? 'customer' : 'customers'} and you had it.`) : n <= 4 ? $t(`Az kalmıştı, sadece ${n} ${setTxt(G)}!`, `So close, only ${n} ${n === 1 ? 'match' : 'matches'} left!`) : $t(`Geriye ${n} üçlü kaldı.`, `${n} matches left.`)}${S.ws && l === S.lvl ? S.b.kal ? $t('<br>Vazgeçersen seri kalkanın harcanır, serin sürer.', '<br>If you give up, your streak shield is used and the streak goes on.') : $t(`<br>Vazgeçersen ${S.ws}’li galibiyet serin biter.`, `<br>If you give up, your win streak of ${S.ws} ends.`) : ''}${l === S.lvl && e7live() && e7().n && !(S.ws && S.b.kal) ? $t(`<br><b>7’de 7’de ${e7().n} bölümlük ilerlemen de sıfırlanır.</b>`, `<br><b>Your ${e7().n}/7 weekend progress resets too.</b>`) : ''}</p>`, [[W[1], W[3], 'green', !W[2]], [$t('Tekrar dene', 'Try again'), () => { breakStreak(l); close(); wipe(() => start(l, true)); }, 'red'], [$t('Ana menü', 'Main menu'), () => { breakStreak(l); S.run = null; save(); close(); wipe(() => home()); }, 'plain']]);
}
let tk = 0;
setInterval(() => { if (!G || open || busy || wiping || document.hidden || !G.time || performance.now() < introT) return; if (G.frz > 0) { G.frz = Math.max(0, G.frz - .25); clock(); return; } G.left -= .25; clock(); if (++tk % 4 === 0) { if (G.left <= 10) Snd.tick(); if (tk % 20 === 0) save(); } if (G.left <= 0) { G.left = 0; if (drag) { els.get(drag.it.id)?.classList.remove('drag'); drag = null; draw(); } busy = true; save(); lose('time'); } }, 250);
addEventListener('resize', () => { orient(); if (G) { layout(); draw(); tip(); } else if (!$('home').hidden) myshop(); else if (!$('map').hidden && !open) home(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) { save(); Snd.sleep(); } else Snd.resume(); });
addEventListener('pointerdown', () => Snd.wake(), true); Snd.set(S.snd, S.mus);

// ---------- açılış: görseller yüklenirken ilerleme gösterilir ----------
(async () => {
  const near = i => i === zone(S.lvl) || i === zone(S.lvl + 10), later = [...ZONES.flatMap(([z], i) => near(i) ? [] : [`art/bg_${z}.webp`, `art/soft_${z}.webp`, `art/shelf_${z}.webp`, `art/shelf_${z}_shut.webp`]), ...ZG.flatMap((a, i) => near(i) ? [] : a.map(n => `img/${n}.webp`))];
  const art = [`art/yol_${ZONES[zone(S.lvl)][0]}.webp`, ...homeBg(), 'art/logo.webp', ...ZONES.filter((_, i) => near(i)).flatMap(([z]) => [`art/bg_${z}.webp`, `art/soft_${z}.webp`, `art/shelf_${z}.webp`, `art/shelf_${z}_shut.webp`])], ims = [...BASE, ...DEPTS.flatMap(d => d.it), ...ZG.filter((_, i) => near(i)).flat(), ...(NY ? NYG : []), 'oyun', 'dalga', 'ufo', 'tac', 'siparis', 'ay', ...WHO, 'hamster', 'coin', 'star', 'lock', 'gift', 'bulb', 'magnet', 'shuffle', 'clock', 'clip', 'sound', 'music', 'vib', 'gear', 'home', 'dukkan', 'kalp', 'hand', 'sad', 'angry', 'ice', 'hourglass', 'fire', 'bell', 'trophy', 'joker', 'j_bomba', 'j_cift', 'j_hamle', 'j_altin', 'ejder', 'bayrak', 'rut1', 'rut2', 'rut3', 'rut4', 'rut5', 'box', 'hand', 'cart', 'shield', 'kalp', 'balon'].map(n => `img/${n}.webp`), all = art.concat(ims); let n = 0; window.keep = [];
  const one = u => new Promise(r => { const i = new Image(); i.onload = i.onerror = () => { $('load').style.width = ++n / all.length * 100 + '%'; r(); }; i.src = u; window.keep.push(i); });
  await Promise.race([Promise.all([...all.map(one), document.fonts.load('800 20px Baloo'), document.fonts.load('600 16px Baloo')]).catch(() => {}), wait(12000)]); await wait(calm ? 0 : 500);
  setTimeout(() => later.forEach(u => { const i = new Image(); i.src = u; window.keep.push(i); }), 2500);
  setTimeout(weekPrize, 4000);
  const go = () => S.lvl === 1 && !S.run ? wipe(() => start(1)) : wipe(() => home());
  // ilk açılış: önce dil, sonra zorluk; ikisi de bir kez sorulur
  const askDif = () => { $('load').parentNode.hidden = true; $('lsel').hidden = true; const d = $('dsel'); d.hidden = false; d.innerHTML = `<h2>${$t('Zorluk seç', 'Choose difficulty')}<br><small>${$t('Ayarlardan değiştirebilirsin', 'You can change it in Settings')}</small></h2>${DIF.map((q, k) => `<button class="btn ${['green', 'gold', 'red'][k]}" data-d="${k}">${q.n}<small>${q.d}</small></button>`).join('')}<button class="mvl">${$t('Daha önce oynadım, ilerlememi getir', 'I played before, bring my progress')}</button>`; d.querySelector('.mvl').onclick = () => { Snd.tap(); putCode(); }; d.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { Snd.tap(); S.dif = +b.dataset.d; save(); go(); }); };
  if (isApp()) { const fresh = S.lvl === 1; await kurLoad(); if (KUR && !ALONE) return kurPage(go); if (S.lvl > 1 && fresh) return go(); }
  else if (OLD) return S.lvl > 1 ? moved() : location.replace(ITCH);
  if (S.lang || S.lvl > 1 || S.run || location.hash.length > 1) return S.dif == null && S.lvl === 1 && !S.run ? askDif() : go();
  $('load').parentNode.hidden = true; $('lsel').hidden = false; $('lsel').querySelectorAll('[data-l]').forEach(b => b.onclick = () => { Snd.tap(); const l = b.dataset.l; S.lang = l; save(); let ok = false; try { ok = JSON.parse(localStorage.getItem(KEY)).lang === l; } catch {} if (l === LANG) return askDif(); if (!ok) location.hash = l; location.reload(); });
})();
}
