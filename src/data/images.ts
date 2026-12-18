/** Food photography (Unsplash, free licence). Swap for the restaurant's own photos at any time. */
const u = (id: string, w = 900) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=72`;

export const img = {
  donerPlate: u('1529006557810-274b9b2fc783'),
  kebabPlate: u('1561651823-34feb02250e4'),
  grillSkewers: u('1599487488170-d11ec9c172f0'),
  kebabSkewers: u('1603360946369-dc9bb6258143'),
  wrapHalves: u('1626700051175-6818013e1d4f'),
  shawarma: u('1633321702518-7feccafb94d5'),
  longSandwich: u('1619740455993-9e612b1af08a'),
  hotDog: u('1541214113241-21578d2d9b62'),
  hotDog2: u('1599599810694-b5b37304c041'),
  grilledSandwich: u('1528735602780-2552fd46c7af'),
  burgerDouble: u('1553979459-d2229ba7433b'),
  burgerClassic: u('1586190848861-99aa4a171e90'),
  burgerBig: u('1572802419224-296b0aeee0d9'),
  burgerMini: u('1550547660-d9450f859349'),
  fries: u('1573080496219-bb080dd4f877'),
  coffeeTable: u('1509042239860-f550ce710b93'),
  coffeeHands: u('1495474472287-4d71bcdd2085'),
  lattePour: u('1541167760496-1628856ab772'),
  cappuccino: u('1572442388796-11668a67e53d'),
  espresso: u('1534778101976-62847782c213'),
  americano: u('1514432324607-a09d9b4aefdd'),
  flatWhite: u('1497636577773-f1231844b336'),
  iced1: u('1461023058943-07fcbe16d735'),
  iced2: u('1517701604599-bb29b565090c'),
  iced3: u('1517701550927-30cf4ba1dba5'),
  iced4: u('1592663527359-cf6642f54cff'),
  iced5: u('1578314675249-a6910f80cc4e'),
  mojito1: u('1551538827-9c037cb4f32a'),
  mojito2: u('1513558161293-cdaf765ed2fd'),
  mojito3: u('1527661591475-527312dd65f5'),
  mojitoBerry: u('1497534446932-c925b458314e'),
  teaPot: u('1564890369478-c89ca6d9cde9'),
  teaCup: u('1576092768241-dec231879fc3'),
  fruitTea: u('1597481499750-3e6b22637e12'),
  iceTea: u('1556679343-c7306c1976bc'),
  orangeJuice: u('1600271886742-f049cd451bba'),
  lemonade: u('1621263764928-df1444c5e859'),
  smoothie: u('1525385133512-2f3bdd039054'),
  berryDrink: u('1595981267035-7b04ca84a82d'),
} as const;

/** Smaller variant for thumbnails / cards. */
export const thumb = (url: string, w = 480) => url.replace(/w=\d+/, `w=${w}`);
