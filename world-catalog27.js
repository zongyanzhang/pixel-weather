/* Extra 48 verified place identities, independent original geometry. */
(function(){'use strict';
const extra=[
 {
  "id": "taipei101",
  "title": "台北101",
  "place": "中国 · 台北",
  "country": "中国",
  "type": "人文",
  "kind": "custom",
  "note": "竹节式分段塔身呈逐级收分的轮廓，现代高楼与市区天际线相映。",
  "spot": [
   128,
   128
  ]
 },
 {
  "id": "gulangyu",
  "title": "鼓浪屿日光岩",
  "place": "中国 · 福建厦门",
  "country": "中国",
  "type": "人文",
  "kind": "custom",
  "note": "岛上岩峰、洋楼与红瓦映衬海湾。鼓浪屿呈现中外文化交流留下的建筑风貌。",
  "spot": [
   128,
   128
  ]
 },
 {
  "id": "fuzhou",
  "title": "三坊七巷",
  "place": "中国 · 福建福州",
  "country": "中国",
  "type": "人文",
  "kind": "custom",
  "note": "白墙黛瓦和马鞍墙围合成坊巷，街坊保存传统闽都空间与居住文化。",
  "spot": [
   128,
   128
  ]
 },
 {
  "id": "tianxin",
  "title": "天心阁",
  "place": "中国 · 湖南长沙",
  "country": "中国",
  "type": "人文",
  "kind": "custom",
  "note": "古城墙上多层楼阁与飞檐构成历史城南风景。",
  "spot": [
   128,
   128
  ]
 },
 {
  "id": "erqi",
  "title": "二七纪念塔",
  "place": "中国 · 河南郑州",
  "country": "中国",
  "type": "人文",
  "kind": "custom",
  "note": "两座相连塔楼、钟面与尖顶组成郑州城市地标，纪念二七大罢工。",
  "spot": [
   128,
   128
  ]
 },
 {
  "id": "tengwang",
  "title": "滕王阁",
  "place": "中国 · 江西南昌",
  "country": "中国",
  "type": "人文",
  "kind": "custom",
  "note": "赣江东岸的多重楼阁与高台呼应《滕王阁序》的文学意象。",
  "spot": [
   128,
   128
  ]
 },
 {
  "id": "shenyang",
  "title": "沈阳故宫大政殿",
  "place": "中国 · 辽宁沈阳",
  "country": "中国",
  "type": "人文",
  "kind": "custom",
  "note": "八角殿、黄瓦绿边和周围建筑组合呈现早期清代宫殿的风貌。",
  "spot": [
   128,
   128
  ]
 },
 {
  "id": "baotu",
  "title": "趵突泉",
  "place": "中国 · 山东济南",
  "country": "中国",
  "type": "人文",
  "kind": "custom",
  "note": "泉水自池底涌起，三股泉涌与古亭、石栏展现泉城景观。",
  "spot": [
   128,
   128
  ]
 },
 {
  "id": "jinci",
  "title": "晋祠圣母殿",
  "place": "中国 · 山西太原",
  "country": "中国",
  "type": "人文",
  "kind": "custom",
  "note": "古木与重檐木构殿堂映衬水池石桥，体现古代建筑和园林文化。",
  "spot": [
   128,
   128
  ]
 },
 {
  "id": "grassland",
  "title": "呼伦贝尔草原",
  "place": "中国 · 内蒙古呼伦贝尔",
  "country": "中国",
  "type": "自然",
  "kind": "custom",
  "note": "宽广草原、白色蒙古包与远处牛羊，展现北方草原生活风貌。",
  "spot": [
   128,
   128
  ]
 },
 {
  "id": "bazaar",
  "title": "新疆国际大巴扎",
  "place": "中国 · 新疆乌鲁木齐",
  "country": "中国",
  "type": "人文",
  "kind": "custom",
  "note": "砖色塔楼与穹顶组合成富于中亚建筑意象的现代商贸街区。",
  "spot": [
   128,
   128
  ]
 },
 {
  "id": "lijiang",
  "title": "丽江古城",
  "place": "中国 · 云南丽江",
  "country": "中国",
  "type": "人文",
  "kind": "custom",
  "note": "石板街、流水、桥梁与纳西民居构成山间老城面貌。",
  "spot": [
   128,
   128
  ]
 },
 {
  "id": "stoneforest",
  "title": "云南石林",
  "place": "中国 · 云南昆明",
  "country": "中国",
  "type": "自然",
  "kind": "custom",
  "note": "层层尖峰状石灰岩构成喀斯特石林，似一片凝固的岩石森林。",
  "spot": [
   128,
   128
  ]
 },
 {
  "id": "wulong",
  "title": "武隆天生三桥",
  "place": "中国 · 重庆武隆",
  "country": "中国",
  "type": "自然",
  "kind": "custom",
  "note": "山谷中的天然石拱桥由喀斯特作用形成，巨型拱洞与峡谷相连。",
  "spot": [
   128,
   128
  ]
 },
 {
  "id": "wildgoose",
  "title": "大雁塔",
  "place": "中国 · 陕西西安",
  "country": "中国",
  "type": "人文",
  "kind": "custom",
  "note": "方形砖塔逐层收分，见证唐代佛教与古都文化。",
  "spot": [
   128,
   128
  ]
 },
 {
  "id": "quanzhou",
  "title": "开元寺东西塔",
  "place": "中国 · 福建泉州",
  "country": "中国",
  "type": "人文",
  "kind": "custom",
  "note": "两座高耸宋代石塔与寺院相映，是海上贸易城市历史文化的重要印记。",
  "spot": [
   128,
   128
  ]
 },
 {
  "id": "arc",
  "title": "凯旋门",
  "place": "法国 · 巴黎",
  "country": "海外",
  "type": "人文",
  "kind": "custom",
  "note": "巨大的单拱纪念建筑位于星形街道交汇处，古典浮雕构成严整立面。",
  "spot": [
   128,
   128
  ]
 },
 {
  "id": "empire",
  "title": "帝国大厦",
  "place": "美国 · 纽约",
  "country": "海外",
  "type": "人文",
  "kind": "custom",
  "note": "装饰艺术风格摩天楼以阶梯式塔体和狭长塔尖勾勒曼哈顿天际线。",
  "spot": [
   128,
   128
  ]
 },
 {
  "id": "osaka",
  "title": "大阪城",
  "place": "日本 · 大阪",
  "country": "海外",
  "type": "人文",
  "kind": "custom",
  "note": "白墙、绿瓦和金色装饰层层叠起，石垣与护城河环绕城郭。",
  "spot": [
   128,
   128
  ]
 },
 {
  "id": "kinkaku",
  "title": "京都金阁寺",
  "place": "日本 · 京都",
  "country": "海外",
  "type": "人文",
  "kind": "custom",
  "note": "金色楼阁与镜湖、松树构成古都庭园意象。",
  "spot": [
   128,
   128
  ]
 },
 {
  "id": "borobudur",
  "title": "婆罗浮屠",
  "place": "印度尼西亚 · 中爪哇",
  "country": "海外",
  "type": "人文",
  "kind": "custom",
  "note": "阶梯式佛教纪念建筑的圆形上层与钟形佛塔形成鲜明的层次。",
  "spot": [
   128,
   128
  ]
 },
 {
  "id": "halong",
  "title": "下龙湾",
  "place": "越南 · 广宁省",
  "country": "海外",
  "type": "自然",
  "kind": "custom",
  "note": "海湾中密布石灰岩岛峰，水面与洞穴组成海上喀斯特景观。",
  "spot": [
   128,
   128
  ]
 },
 {
  "id": "boudha",
  "title": "博达哈大佛塔",
  "place": "尼泊尔 · 加德满都",
  "country": "海外",
  "type": "人文",
  "kind": "custom",
  "note": "白色半球形塔体与带佛眼的金色上部相接，彩色经幡装点周边空间。",
  "spot": [
   128,
   128
  ]
 },
 {
  "id": "tigersnest",
  "title": "虎穴寺",
  "place": "不丹 · 帕罗",
  "country": "海外",
  "type": "人文",
  "kind": "custom",
  "note": "山崖上的白墙寺院依岩而建，屋檐与云雾山谷形成独特剪影。",
  "spot": [
   128,
   128
  ]
 },
 {
  "id": "sigiriya",
  "title": "狮子岩",
  "place": "斯里兰卡 · 马特莱",
  "country": "海外",
  "type": "人文",
  "kind": "custom",
  "note": "直立巨岩上保存古代宫城遗址，周边园林与台地呼应高耸岩体。",
  "spot": [
   128,
   128
  ]
 },
 {
  "id": "alula",
  "title": "黑格拉岩石墓葬",
  "place": "沙特阿拉伯 · 欧拉",
  "country": "海外",
  "type": "人文",
  "kind": "custom",
  "note": "旷阔荒漠中砂岩墓葬立面由岩体雕凿形成。",
  "spot": [
   128,
   128
  ]
 },
 {
  "id": "charles",
  "title": "查理大桥",
  "place": "捷克 · 布拉格",
  "country": "海外",
  "type": "人文",
  "kind": "custom",
  "note": "石拱桥两端的桥塔和沿桥雕像与伏尔塔瓦河旧城相映。",
  "spot": [
   128,
   128
  ]
 },
 {
  "id": "rialto",
  "title": "里亚托桥",
  "place": "意大利 · 威尼斯",
  "country": "海外",
  "type": "人文",
  "kind": "custom",
  "note": "单拱白石桥横跨大运河，沿岸楼房和贡多拉勾勒水城风貌。",
  "spot": [
   128,
   128
  ]
 },
 {
  "id": "nyhavn",
  "title": "哥本哈根新港",
  "place": "丹麦 · 哥本哈根",
  "country": "海外",
  "type": "人文",
  "kind": "custom",
  "note": "鲜明的彩色山墙房屋沿港口水道排列，木船停泊街区河岸。",
  "spot": [
   128,
   128
  ]
 },
 {
  "id": "kilimanjaro",
  "title": "乞力马扎罗山",
  "place": "坦桑尼亚 · 乞力马扎罗",
  "country": "海外",
  "type": "自然",
  "kind": "custom",
  "note": "高耸的火山群顶部呈现冰雪，山麓草原衬托非洲最高山。",
  "spot": [
   128,
   128
  ]
 },
 {
  "id": "victoria",
  "title": "维多利亚瀑布",
  "place": "赞比亚／津巴布韦 · 赞比西河",
  "country": "海外",
  "type": "自然",
  "kind": "custom",
  "note": "河流越过宽阔崖缘跌入狭长裂谷，形成巨大水雾与瀑布幕。",
  "spot": [
   128,
   128
  ]
 },
 {
  "id": "iceland",
  "title": "冰岛极光与冰川山谷",
  "place": "冰岛 · 高纬度地区",
  "country": "海外",
  "type": "自然",
  "kind": "custom",
  "note": "冰岛的冰川山谷在暗夜可遇到极光；日间展示冰川地貌，不把极光视为实时观测。",
  "spot": [
   128,
   128
  ]
 },
 {
  "id": "furong",
  "title": "芙蓉镇",
  "place": "中国 · 湖南永顺",
  "country": "中国",
  "type": "人文",
  "kind": "custom",
  "note": "酉水河畔，土家吊脚楼沿着崖壁层层搭起。瀑布从街巷间穿过，古镇像悬在水帘上。",
  "spot": [
   66,
   127
  ]
 },
 {
  "id": "xuankong",
  "title": "悬空寺",
  "place": "中国 · 山西浑源",
  "country": "中国",
  "type": "人文",
  "kind": "custom",
  "note": "恒山金龙峡的西崖上，一段栈道把南北两组殿阁连在一起。抬头望去，楼阁与岩壁几乎贴成一体。",
  "spot": [
   133,
   114
  ]
 },
 {
  "id": "fanjing",
  "title": "梵净山红云金顶",
  "place": "中国 · 贵州铜仁",
  "country": "中国",
  "type": "自然",
  "kind": "custom",
  "note": "武陵山脉的云雾间，金顶被一道石缝分成两半。峰顶各有小殿，一座石桥横跨其间。",
  "spot": [
   127,
   90
  ]
 },
 {
  "id": "danxia",
  "title": "张掖七彩丹霞",
  "place": "中国 · 甘肃张掖",
  "country": "中国",
  "type": "自然",
  "kind": "custom",
  "note": "不同颜色的沉积岩层随山势起伏。风和流水沿着坡面刻出沟壑，让赤红、赭黄和青灰的条带一层层显露。",
  "spot": [
   145,
   139
  ]
 },
 {
  "id": "huangguoshu",
  "title": "黄果树瀑布",
  "place": "中国 · 贵州安顺",
  "country": "中国",
  "type": "自然",
  "kind": "custom",
  "note": "白水河在这里跌下石崖，水雾升起时，整片山谷都能听见它的声音。瀑布背后还藏着一条水帘洞。",
  "spot": [
   120,
   144
  ]
 },
 {
  "id": "huangling",
  "title": "篁岭晒秋",
  "place": "中国 · 江西婺源",
  "country": "中国",
  "type": "人文",
  "kind": "custom",
  "note": "村屋依山而建，平地少，村民便在窗外架起长木杆。圆竹匾里的辣椒和谷物，把秋天铺到了屋檐上。",
  "spot": [
   112,
   166
  ]
 },
 {
  "id": "jiaxiu",
  "title": "甲秀楼",
  "place": "中国 · 贵州贵阳",
  "country": "中国",
  "type": "人文",
  "kind": "custom",
  "note": "南明河中的巨石托起甲秀楼，浮玉桥从楼旁跨过河面。入夜后，三层飞檐下的灯光在水里又叠起一座楼。",
  "spot": [
   110,
   111
  ]
 },
 {
  "id": "zhujiajiao",
  "title": "朱家角放生桥",
  "place": "中国 · 上海青浦",
  "country": "中国",
  "type": "人文",
  "kind": "custom",
  "note": "五孔石拱桥横跨漕港河，中间一孔高高拱起。从桥上望下去，摇橹船贴着水乡人家的粉墙慢慢划过。",
  "spot": [
   119,
   117
  ]
 },
 {
  "id": "shirakawa",
  "title": "白川乡合掌村",
  "place": "日本 · 岐阜县",
  "country": "海外",
  "type": "人文",
  "kind": "custom",
  "note": "白川乡的茅草屋顶又陡又厚，两面斜坡像合拢的双手。过去，村民会在宽敞的阁楼里养蚕。",
  "spot": [
   76,
   162
  ]
 },
 {
  "id": "santorini",
  "title": "圣托里尼蓝顶教堂",
  "place": "希腊 · 伊亚",
  "country": "海外",
  "type": "人文",
  "kind": "custom",
  "note": "伊亚的白房子沿火山口的崖坡层层铺开。蓝色穹顶和钟楼之间，露出一小片爱琴海。",
  "spot": [
   131,
   143
  ]
 },
 {
  "id": "colmar",
  "title": "科尔马小威尼斯",
  "place": "法国 · 阿尔萨斯",
  "country": "海外",
  "type": "人文",
  "kind": "custom",
  "note": "洛什河穿过科尔马的老街，窄窄的半木构房屋临水而立。平底小船从花窗下经过，搅动一河彩色倒影。",
  "spot": [
   91,
   186
  ]
 },
 {
  "id": "pamukkale",
  "title": "棉花堡石灰华梯田",
  "place": "土耳其 · 代尼兹利",
  "country": "海外",
  "type": "自然",
  "kind": "custom",
  "note": "富含矿物质的温泉流下山坡，逐渐沉积出雪白的石灰华台阶。台阶上方就是古城希拉波利斯。",
  "spot": [
   151,
   174
  ]
 },
 {
  "id": "uyuni",
  "title": "乌尤尼盐沼",
  "place": "玻利维亚 · 波托西",
  "country": "海外",
  "type": "自然",
  "kind": "custom",
  "note": "雨季，一层浅水会漫过部分盐壳，把云和远山映在脚下。水退后，盐面又会露出一道道多边形纹路。",
  "spot": [
   83,
   141
  ]
 },
 {
  "id": "maldives",
  "title": "马尔代夫环礁",
  "place": "马尔代夫 · 印度洋",
  "country": "海外",
  "type": "自然",
  "kind": "custom",
  "note": "一圈珊瑚礁围起浅浅的潟湖，内侧的水色比外海明亮。沙洲、椰树和水上木屋点缀在礁缘。",
  "spot": [
   159,
   135
  ]
 },
 {
  "id": "cappadocia",
  "title": "卡帕多奇亚热气球",
  "place": "土耳其 · 格雷梅",
  "country": "海外",
  "type": "人文",
  "kind": "custom",
  "note": "火山岩经风雨雕琢，留下锥形岩柱和谷地。升起的热气球下方，岩壁上还能看到人们开凿的洞室。",
  "spot": [
   152,
   79
  ]
 },
 {
  "id": "hallstatt",
  "title": "哈尔施塔特湖畔",
  "place": "奥地利 · 萨尔茨卡默古特",
  "country": "海外",
  "type": "人文",
  "kind": "custom",
  "note": "湖与山之间，屋舍顺着狭窄的坡地向上延伸。这里的盐矿开采历史可以追溯到青铜时代晚期。",
  "spot": [
   99,
   117
  ]
 }
];
WORLD_CATALOG.push(...extra);
const old=window.localExtraLandmark, matches=[["taipei101","台北","taipei",25.03,121.56,45],["gulangyu","厦门","xiamen",24.48,118.09,45],["fuzhou","福州","fuzhou",26.08,119.3,45],["tianxin","长沙","changsha",28.23,112.94,45],["erqi","郑州","zhengzhou",34.75,113.63,45],["tengwang","南昌","nanchang",28.68,115.86,45],["shenyang","沈阳","shenyang",41.8,123.43,45],["baotu","济南","jinan",36.67,117.12,45],["jinci","太原","taiyuan",37.87,112.55,45],["grassland","呼伦贝尔","hulunbuir",49.21,119.77,65],["bazaar","乌鲁木齐","urumqi",43.83,87.62,45],["lijiang","丽江","lijiang",26.87,100.23,45],["stoneforest","昆明","kunming",25.04,102.72,90],["wulong","武隆","wulong",29.33,107.76,45],["quanzhou","泉州","quanzhou",24.88,118.67,45],["osaka","大阪","osaka",34.69,135.5,35],["kinkaku","京都","kyoto",35.01,135.77,35],["charles","布拉格","prague",50.08,14.43,35],["rialto","威尼斯","venice",45.44,12.33,25],["nyhavn","哥本哈根","copenhagen",55.68,12.57,35],["jiaxiu","贵阳","guiyang",26.58,106.71,35],["zhujiajiao","朱家角","zhujiajiao",31.11,121.05,12],["danxia","张掖","zhangye",38.93,100.45,48],["huangguoshu","安顺","anshun",26.25,105.95,55],["huangling","婺源","wuyuan",29.25,117.86,42],["colmar","科尔马","colmar",48.08,7.36,25],["hallstatt","哈尔施塔特","hallstatt",47.56,13.65,15]];
const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\s.\-_]/g,'');
window.localExtraLandmark=city=>{
 let existing=old&&old(city);if(existing)return existing;if(!city||!Number.isFinite(+city.lat)||!Number.isFinite(+city.lon))return null;
 let name=norm(city.name+' '+(city.source==='location'?city.region||'':''));
 for(const [id,cn,en,y,x,r] of matches)if(Math.hypot((+city.lon-x)*111.2*Math.cos(y*Math.PI/180),(+city.lat-y)*111.2)<=r&&(name.includes(norm(cn))||name.includes(norm(en))))return extra.find(a=>a.id===id)||null;
 return null
};
})();
