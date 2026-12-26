// 所有數字都是「遊戲設定值」，不是動物園的實際數據；唯一的真實係數是 GRID。
import { EN } from './i18n.js?v=9';
export const GRID = 0.467;        // 台灣 114 年度電力排碳係數（公斤 CO2e／度）
export const ZLEN = 20;           // 每一區的長度
export const GOAL = 200;          // 全園每日碳排目標（公斤）
// 每區：base＝原本每日碳排、spots＝會出現浪費的地方、ups＝三個改造（cut＝每日少幾公斤）
export const ZONES = [
  { name: '入口廣場', base: 60, spots: ['lamp', 'scooter', 'tap', 'lamp'], animals: [], ups: [
    { id: 'led', name: 'LED 路燈', cost: 30, cut: 15, tip: 'LED 把更多電變成光、更少變成熱，同樣亮度用的電少很多。' },
    { id: 'bike', name: '公務腳踏車', cost: 60, cut: 10, tip: '園裡短程用騎的，不燒油，你也跑得更快了！' },
    { id: 'cup', name: '循環杯站', cost: 80, cut: 10, tip: '借杯子、還杯子，少一個一次性杯，就少一次製造和焚燒。' } ] },
  { name: '台灣動物區', base: 50, spots: ['tap', 'lamp', 'lamp', 'tap'], animals: ['bear', 'cat'], ups: [
    { id: 'rain', name: '雨水回收桶', cost: 130, cut: 8, tip: '自來水要用電淨化和加壓。動物園真的會收集雨水，供應動物水池。' },
    { id: 'tree', name: '原生樹蔭', cost: 170, cut: 10, tip: '樹會遮陽、蒸散水氣，讓周圍變涼，也把碳存進木頭裡。' },
    { id: 'bag', name: '大回收背包', cost: 200, cut: 4, tip: '一次可以背 16 個。分類乾淨，瓶罐才真的能再做成新東西。' } ] },
  { name: '無尾熊與大貓熊', base: 120, spots: ['fridge', 'lamp', 'fridge', 'tap'], animals: ['koala', 'panda'], dial: { who: '無尾熊', min: 14, max: 34, lo: 20, hi: 25, out: 33, cut: 10 }, ups: [
    { id: 'roof', name: '綠屋頂', cost: 240, cut: 22, tip: '屋頂種植物可以擋太陽，屋裡沒那麼熱，冷氣就不用拼命吹。' },
    { id: 'curtain', name: '空氣門簾', cost: 280, cut: 22, tip: '門口吹一道風牆，冷氣就不容易跟著遊客跑出去。' },
    { id: 'inv', name: '變頻冷氣', cost: 320, cut: 28, tip: '變頻冷氣到了溫度會放慢轉速，不用一直全力開開關關。' } ] },
  { name: '非洲動物區', base: 90, spots: ['scooter', 'tap', 'lamp', 'lamp'], animals: ['elephant', 'giraffe'], ups: [
    { id: 'solar', name: '太陽能棚', cost: 380, cut: 30, tip: '一座棚子做兩件事：上面發電，下面幫大家遮陽。' },
    { id: 'ebus', name: '電動遊園車', cost: 440, cut: 22, tip: '電動車沒有排氣管。充的電愈乾淨，它就愈減碳。' },
    { id: 'compost', name: '象糞堆肥', cost: 500, cut: 10, tip: '大象一天的便便非常多！做成堆肥，廢棄物就變成樹的養分。' } ] },
  { name: '企鵝館與鳥園', base: 180, spots: ['fridge', 'lamp', 'tap', 'fridge'], animals: ['king', 'jackass'], dial: { who: '企鵝', min: 2, max: 28, lo: 7, hi: 12, out: 33, cut: 18 }, ups: [
    { id: 'pipe', name: '中水回收管', cost: 560, cut: 20, tip: '這是真的：鳥園水池用的水，有山上的雨水，也有企鵝館排出的中水。' },
    { id: 'chill', name: '高效冰水機', cost: 620, cut: 50, tip: '企鵝館一定要冷，不能關。所以換效率高的機器，才是最大的節能。' },
    { id: 'batt', name: '儲能電池', cost: 700, cut: 22, tip: '中午太陽能用不完先存起來，傍晚尖峰再拿出來用。' } ] },
];
export const WASTE = {
  lamp: { say: '大白天，路燈還亮著', done: '關燈！' }, tap: { say: '水龍頭沒關緊', done: '鎖緊！' },
  fridge: { say: '冰箱門沒關，冷氣一直漏', done: '關門！' }, scooter: { say: '機車停著沒熄火', done: '熄火！' },
};
export const ANIMALS = {
  bear: { name: '台灣黑熊', zone: 1, fact: '胸前有 V 字形的白毛，是台灣唯一的原生熊。牠住的山林，也是儲存碳的大倉庫。' },
  cat: { name: '石虎', zone: 1, fact: '台灣現存唯一的原生野生貓科動物，住在淺山。留住淺山的樹林，就留住牠的家。' },
  koala: { name: '無尾熊', zone: 2, fact: '幾乎只吃尤加利葉。研究發現，空氣中二氧化碳變多，葉子的營養會變差。' },
  panda: { name: '大貓熊', zone: 2, fact: '主食是竹子，一天大半時間都在吃。氣候變暖，適合竹林生長的地方會改變。' },
  elephant: { name: '非洲象', zone: 3, fact: '大耳朵佈滿血管，搧一搧就能散熱。這是不用插電的冷氣！' },
  giraffe: { name: '長頸鹿', zone: 3, fact: '世界上最高的動物，寶寶出生就將近兩公尺。乾旱變多，牠吃的樹葉就變少。' },
  king: { name: '國王企鵝', zone: 4, fact: '脖子有橘黃色的斑。海水變暖，牠們要游到更遠的地方才找得到魚。' },
  jackass: { name: '黑腳企鵝', zone: 4, fact: '來自非洲南部，不住在冰上。動物園在氣溫 24 度以下，才會帶牠們出來散步。' },
};
// ---------- 英文 ----------
if (EN) {
  const Z = ['Entrance Plaza', 'Formosan Animals', 'Koalas & Pandas', 'African Animals', 'Penguins & Birds'];
  const U = {
    led: ['LED lamps', 'LEDs turn more power into light and less into heat, so they use far less electricity for the same brightness.'],
    bike: ['Work bike', 'Short trips by bike burn no fuel. You move faster now, too!'],
    cup: ['Cup library', 'Borrow a cup, return a cup. Every throwaway cup avoided is one less to make and burn.'],
    rain: ['Rain barrels', 'Tap water takes electricity to clean and pump. The real zoo collects rainwater for its animal pools.'],
    tree: ['Native trees', 'Trees give shade, cool the air with water vapour and store carbon in their wood.'],
    bag: ['Bigger backpack', 'Now you can carry 16 items. Clean sorting is what lets bottles and cans become something new.'],
    roof: ['Green roof', 'Plants on the roof block the sun. The rooms stay cooler, so the air conditioner works less.'],
    curtain: ['Air curtain', 'A wall of moving air at the door stops the cool air from following visitors out.'],
    inv: ['Inverter aircon', 'Once it reaches the right temperature, an inverter slows down instead of switching on and off at full power.'],
    solar: ['Solar canopy', 'One roof, two jobs: power on top, shade below.'],
    ebus: ['Electric shuttle', 'No exhaust pipe here. The cleaner the electricity, the cleaner the ride.'],
    compost: ['Dung compost', 'Elephants make a LOT of dung every day. As compost, that waste feeds the trees.'],
    pipe: ['Water reuse pipe', 'This one is real: the bird ponds use rainwater from the hills and recycled water from the Penguin House.'],
    chill: ['Efficient chiller', 'Penguins must stay cold, so we cannot switch it off. A better machine is the biggest saving.'],
    batt: ['Battery storage', 'Store spare solar power at noon, then use it in the busy evening hours.'],
  };
  ZONES.forEach((z, i) => { z.name = Z[i]; z.ups.forEach(u => { [u.name, u.tip] = U[u.id]; }); if (z.dial) z.dial.who = i === 2 ? 'Koala' : 'Penguin'; });
  Object.assign(WASTE.lamp, { done: 'Light off!' }); Object.assign(WASTE.tap, { done: 'Tap closed!' }); Object.assign(WASTE.fridge, { done: 'Door shut!' }); Object.assign(WASTE.scooter, { done: 'Engine off!' });
  const A = {
    bear: ['Formosan black bear', 'It has a white V on its chest and is the only bear native to Taiwan. Its mountain forests are also a huge carbon store.'],
    cat: ['Leopard cat', 'The only native wild cat still living in Taiwan. It lives in low hills, so saving hillside woods saves its home.'],
    koala: ['Koala', 'It eats almost nothing but eucalyptus leaves. Studies found that more CO₂ in the air makes the leaves less nutritious.'],
    panda: ['Giant panda', 'It spends most of the day eating bamboo. As the climate warms, the places where bamboo can grow will shift.'],
    elephant: ['African elephant', 'Its big ears are full of blood vessels. Flapping them cools it down: air conditioning with no plug!'],
    giraffe: ['Giraffe', 'The tallest animal in the world, nearly 2 metres tall at birth. More droughts mean fewer leaves to eat.'],
    king: ['King penguin', 'It has orange patches on its neck. As the sea warms, it must swim farther to find fish.'],
    jackass: ['African penguin', 'It comes from southern Africa, not the ice. The zoo only takes them out for walks when it is 24°C or cooler.'],
  };
  for (const n in A) [ANIMALS[n].name, ANIMALS[n].fact] = A[n];
}
