// 名稱、動物介紹、園方做法依臺北市立動物園官網與公開計畫（出處見 docs/design.md）；碳排、費用等數字都是「遊戲設定值」，不是動物園的實際數據；唯一的真實係數是 GRID。
import { EN } from './i18n.js?v=10';
export const GRID = 0.467;        // 台灣 114 年度電力排碳係數（公斤 CO2e／度）
export const ZLEN = 20;           // 每一區的長度
export const GOAL = 200;          // 全園每日碳排目標（公斤）
// 每區：base＝原本每日碳排、spots＝會出現浪費的地方、ups＝三個改造（cut＝每日少幾公斤）
export const ZONES = [
  { name: '入口廣場', base: 60, spots: ['lamp', 'scooter', 'tap', 'lamp'], animals: [], ups: [
    { id: 'led', name: 'LED 路燈', cost: 30, cut: 15, tip: 'LED 更省電。園方也在把耗能燈具換成 LED，辦公區再搭配感應器和定時器。' },
    { id: 'bike', name: '公務腳踏車', cost: 60, cut: 10, tip: '園裡短程用騎的，不燒油，你也跑得更快了！' },
    { id: 'cup', name: '循環杯站', cost: 80, cut: 10, tip: '借杯子、還杯子，少用一次性杯。動物園的賣店也設了循環杯歸還站。' } ] },
  { name: '臺灣動物區', base: 50, spots: ['tap', 'lamp', 'lamp', 'tap'], animals: ['bear', 'cat'], ups: [
    { id: 'rain', name: '雨水回收桶', cost: 130, cut: 8, tip: '動物園真的有雨水貯留設施，回收的雨水用來澆花木、沖洗欄舍，也供應水池。' },
    { id: 'tree', name: '原生樹蔭', cost: 170, cut: 10, tip: '樹會遮陽、蒸散水氣，讓周圍變涼，也把碳存進木頭裡。' },
    { id: 'bag', name: '大回收背包', cost: 200, cut: 4, tip: '一次可以背 16 個。分類乾淨，瓶罐才真的能再做成新東西。' } ] },
  { name: '無尾熊館與大貓熊館', base: 120, spots: ['fridge', 'lamp', 'fridge', 'tap'], animals: ['koala', 'panda'], dial: { who: '大貓熊', pic: 'panda', min: 16, max: 34, lo: 24, hi: 26, out: 33, cut: 10, tip: '園方讓大貓熊館的室內在夏天維持 24～26°C。夠涼就好，再低只是浪費電。' }, ups: [
    { id: 'roof', name: '綠屋頂', cost: 240, cut: 22, tip: '屋頂種植物可以擋太陽，屋裡沒那麼熱，冷氣就不用拼命吹。' },
    { id: 'curtain', name: '空氣門簾', cost: 280, cut: 22, tip: '門口吹一道風牆，冷氣就不容易跑出去。園方的節電工作也包括增設空氣門。' },
    { id: 'inv', name: '變頻冷氣', cost: 320, cut: 28, tip: '園方計畫書說，空調約佔園區建築用電的 40～50%。換掉老舊冷氣，省得最多。' } ] },
  { name: '非洲動物區', base: 90, spots: ['scooter', 'tap', 'lamp', 'lamp'], animals: ['elephant', 'giraffe'], ups: [
    { id: 'solar', name: '太陽能棚', cost: 380, cut: 30, tip: '上面發電，下面遮陽。園方計畫書記載，園區已裝置 85.2 kWp 的太陽光電設備。' },
    { id: 'ebus', name: '電動遊客列車', cost: 440, cut: 22, tip: '園方說，遊客列車是園內最大的耗能工具，每台每月平均耗油 525 公升，所以計畫逐步換新。' },
    { id: 'compost', name: '象糞堆肥', cost: 500, cut: 10, tip: '動物園真的有堆肥場，主要用草食動物的糞便，非洲象和河馬貢獻最多，做好就拿來種植物。' } ] },
  { name: '企鵝館與鳥園', base: 180, spots: ['fridge', 'lamp', 'tap', 'fridge'], animals: ['king', 'jackass'], dial: { who: '國王企鵝', pic: 'king', min: 2, max: 28, lo: 10, hi: 12, out: 33, cut: 18, tip: '媒體引述園方：國王企鵝的室內維持在 10～12°C 左右。一定要冷，但不用更冷。' }, ups: [
    { id: 'pipe', name: '中水回收管', cost: 560, cut: 20, tip: '這是真的：鳥園水池用的水，有山上的雨水，也有企鵝館排出的中水。' },
    { id: 'chill', name: '高效冰水機', cost: 620, cut: 50, tip: '園方評估過幾棟館舍的空調主機，舊機的耗電是新機的 1.29 倍和 1.63 倍，所以優先汰換。' },
    { id: 'batt', name: '儲能電池', cost: 700, cut: 22, tip: '中午太陽能用不完先存起來，傍晚尖峰再拿出來用。' } ] },
];
export const WASTE = {
  lamp: { say: '大白天，路燈還亮著', done: '關燈！' }, tap: { say: '水龍頭沒關緊', done: '鎖緊！' },
  fridge: { say: '冰箱門沒關，冷氣一直漏', done: '關門！' }, scooter: { say: '機車停著沒熄火', done: '熄火！' },
};
export const ANIMALS = {
  bear: { name: '臺灣黑熊', zone: 1, fact: '臺灣最大型的陸生哺乳動物，胸前有白色 V 字斑紋。雜食，但吃得最多的還是植物。在臺灣屬於瀕臨絕種保育類。' },
  cat: { name: '石虎', zone: 1, fact: '體型像家貓，身上有錢幣般的斑點，擅長游泳和爬樹。住在中、低海拔森林，在臺灣屬於瀕臨絕種保育類。' },
  koala: { name: '無尾熊', zone: 2, fact: '主食是尤加利葉，身體要的水分也從葉子來。每天睡覺加休息約 17～20 小時。火災和棲地開發讓牠們的家變得破碎。' },
  panda: { name: '大貓熊', zone: 2, fact: '食物約 99% 是竹子。竹子熱量低，所以牠每天睡約 10 小時來減少能量消耗，是節能高手！' },
  elephant: { name: '非洲象', zone: 3, fact: '大耳朵上有許多微血管，可以散熱；鼻子還能把水噴到身上降溫。這是不用插電的冷氣！' },
  giraffe: { name: '網紋長頸鹿', zone: 3, fact: '最高的陸生動物，寶寶出生就有 170～200 公分。脖子雖然長，頸椎和其他哺乳動物一樣只有 7 節。' },
  king: { name: '國王企鵝', zone: 4, fact: '全世界體型第二大的企鵝，耳邊的橘色斑像水滴。不築巢，一次只下一個蛋，爸媽輪流孵。' },
  jackass: { name: '黑腳企鵝', zone: 4, fact: '來自南非和納米比亞的溫帶海岸，屬於極危物種。氣溫低於 24°C 時，園方才會安排牠們到戶外散步。' },
};
// ---------- 英文 ----------
if (EN) {
  const Z = ['Entrance Plaza', 'Formosan Animal Area', 'Koala & Giant Panda Houses', 'African Animal Area', 'Penguin House & Bird World'];
  const U = {
    led: ['LED lamps', 'LEDs use far less power. The zoo is replacing its old lamps with LEDs, and its offices add sensors and timers.'],
    bike: ['Work bike', 'Short trips by bike burn no fuel. You move faster now, too!'],
    cup: ['Cup library', 'Borrow a cup, return a cup. Shops in the real zoo have return points for reusable cups, too.'],
    rain: ['Rain barrels', 'The real zoo stores rainwater. It waters plants, washes animal enclosures and fills pools.'],
    tree: ['Native trees', 'Trees give shade, cool the air with water vapour and store carbon in their wood.'],
    bag: ['Bigger backpack', 'Now you can carry 16 items. Clean sorting is what lets bottles and cans become something new.'],
    roof: ['Green roof', 'Plants on the roof block the sun. The rooms stay cooler, so the air conditioner works less.'],
    curtain: ['Air curtain', 'A wall of moving air keeps the cool air inside. The real zoo has added air curtains to save power, too.'],
    inv: ['Inverter aircon', 'The zoo says cooling uses about 40–50% of the power in its buildings, so replacing old units matters a lot.'],
    solar: ['Solar canopy', 'Power on top, shade below. The zoo’s 2024–2027 plan lists 85.2 kWp of solar panels already installed.'],
    ebus: ['Electric visitor train', 'The zoo says its visitor trains use the most energy of all: about 525 litres of fuel each per month. It plans to renew them.'],
    compost: ['Dung compost', 'The real zoo makes compost from plant-eaters’ dung, mostly from elephants and hippos, and feeds its plants with it.'],
    pipe: ['Water reuse pipe', 'This one is real: the bird ponds use rainwater from the hills and recycled water from the Penguin House.'],
    chill: ['Efficient chiller', 'The zoo tested old chillers in some of its buildings. They used 1.29 and 1.63 times the power of new ones.'],
    batt: ['Battery storage', 'Store spare solar power at noon, then use it in the busy evening hours.'],
  };
  ZONES.forEach((z, i) => { z.name = Z[i]; z.ups.forEach(u => { [u.name, u.tip] = U[u.id]; }); if (z.dial) [z.dial.who, z.dial.tip] = i === 2 ? ['Giant Panda', 'The zoo keeps the panda rooms at 24–26°C in summer. Cool enough is enough; colder only wastes power.'] : ['King Penguin', 'News reports quoting the zoo say king penguins live at about 10–12°C. They need the cold, but not colder.']; });
  Object.assign(WASTE.lamp, { done: 'Light off!' }); Object.assign(WASTE.tap, { done: 'Tap closed!' }); Object.assign(WASTE.fridge, { done: 'Door shut!' }); Object.assign(WASTE.scooter, { done: 'Engine off!' });
  const A = {
    bear: ['Formosan Black Bear', 'The largest land mammal in Taiwan, with a white V on its chest. It eats mostly plants. In Taiwan it is a protected, endangered species.'],
    cat: ['Leopard Cat', 'About the size of a house cat, with coin-like spots. It swims and climbs well, lives in low and mid-altitude forests, and is endangered in Taiwan.'],
    koala: ['Koala', 'It eats eucalyptus leaves and gets its water from them, too. It sleeps and rests 17–20 hours a day. Fires and land clearing have broken up its home.'],
    panda: ['Giant Panda', 'About 99% of its food is bamboo. Bamboo has few calories, so it sleeps about 10 hours a day to save energy. A real energy saver!'],
    elephant: ['African Bush Elephant', 'Its big ears are full of tiny blood vessels that let heat out, and its trunk sprays water to cool down. Air conditioning with no plug!'],
    giraffe: ['Reticulated Giraffe', 'The tallest land animal: a newborn is already 170–200 cm. Its long neck has just 7 bones, the same as other mammals.'],
    king: ['King Penguin', 'The second largest penguin in the world, with orange drop-shaped ear patches. It builds no nest: the parents take turns keeping one egg warm.'],
    jackass: ['African Penguin', 'It comes from the mild coasts of South Africa and Namibia and is critically endangered. The zoo only takes it for walks when it is below 24°C.'],
  };
  for (const n in A) [ANIMALS[n].name, ANIMALS[n].fact] = A[n];
}
