"use client";
import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase";
import {
  Plane,
  Hotel,
  Wallet,
  Map,
  ClipboardList,
  MapPin,
  Plus,
  Trash2,
  Check,
  LogIn,
  LogOut,
  Cloud,
  Users,
  CalendarDays,
  Train,
  Clock,
  ShieldCheck,
  Banknote,
  Smartphone,
  Info,
} from "lucide-react";

type Tab =
  | "overview"
  | "budget"
  | "itinerary"
  | "expenses"
  | "packing"
  | "checkins";
type Row = {
  id: string;
  group_id: string;
  type: string;
  data: any;
  created_at: string;
};
const GROUPS = [
  {
    id: "group-one",
    name: "第一組・2位成人",
    range: "1/8–1/13",
    flight: "台灣虎航 IT270 / IT271",
  },
  {
    id: "group-two",
    name: "第二組・2大1小",
    range: "1/8–1/15",
    flight: "中華航空 CI138 / CI139",
  },
];
const DAYS = [
  {
    date: "2027-01-08",
    label: "五",
    title: "抵達福岡・入住天神",
    group: "both",
    items: [
      [
        "18:55",
        "第一組抵達福岡機場",
        "虎航 IT270。入境、領行李後，國際線航廈搭免費接駁巴士至國內線，轉福岡市地下鐵空港線至天神站，再步行約7分鐘；或搭空港線至博多後轉七隈線至天神南站，步行約3分鐘。",
        "機場接駁巴士＋地鐵＋步行",
        "約60–80分鐘，視入境及接駁等候",
      ],
      [
        "20:00",
        "東急ステイ福岡天神入住",
        "先辦理入住、整理行李。飯店地址：福岡市中央區春吉3-21-24。",
        "步行",
        "入住及休息",
      ],
      [
        "20:30",
        "晚餐／附近補給",
        "第一晚以飯店周邊為主；若餐廳已打烊，先至便利商店簡單用餐。飯店旁有 Lawson Nishinakasu（飯店官網列距離約17公尺）；7-Eleven 福岡春吉寺町通店（春吉3-21-10）為24小時。",
        "步行",
        "約30–60分鐘",
      ],
    ],
  },
  {
    date: "2027-01-09",
    label: "六",
    title: "寶可夢中心整理券・博多散策・天神晚餐",
    group: "one",
    items: [
      [
        "08:40",
        "從飯店出發",
        "步行前往天神南站，搭乘七隈線前往博多站。",
        "步行＋地鐵",
        "約15–20分鐘",
      ],
      [
        "09:05–09:15",
        "抵達 KITTE 博多／博多丸井",
        "前往博多丸井2樓寶可夢中心入口前，先確認現場動線並等候工作人員引導；工作人員開始引導前自行排隊可能無效。請兩位入場者先集合，再一起依指示排隊；不可由一人代領或中途加入隊伍。",
        "步行",
        "博多站步行約3–5分鐘，另留找路時間",
      ],
      [
        "09:20起",
        "領取寶可夢中心分時入場整理券（兩人各一張）",
        "官方公告為09:20開始發放、發完為止；每位入場者須本人領取一張。整理券按先後順序安排較早時段，不能指定或更換，因此09:20到場不保證一定拿到下午時段。領到後先確認票面時間，若惟下午進場請採本方案。",
        "步行／排隊",
        "發券及排隊時間依現場人潮而定",
      ],
      [
        "領券後（約09:40起）",
        "早餐：粥餐庁（KITTE 博多 B1F）",
        "領到兩張整理券後再到KITTE博多B1F用早餐。可選鮮蝦雲吞粥或蒸雞粥；若排隊領券時間較久，早餐時間順延並縮短停留，優先保留後續回到博多丸井的緩衝。",
        "步行",
        "約30–40分鐘；依實際領券時間調整",
      ],
      [
        "約10:25–10:45",
        "前往櫛田神社",
        "從博多站／KITTE一帶步行前往櫛田神社，若領券或早餐較晚結束，可改搭地鐵至櫛田神社前站，或縮短此站停留。",
        "步行／地鐵",
        "約15–20分鐘，依出發位置調整",
      ],
      [
        "約10:45–11:10",
        "櫛田神社參拜",
        "簡單參拜及拍照，停留約20–25分鐘。下午還要回博多丸井依票面時間入場，因此這站不安排久留。",
        "步行",
        "約20–25分鐘",
      ],
      [
        "約11:10–12:10",
        "川端通商店街＋咖哩午餐",
        "先到川端通商店街簡單逛逛，午餐首選伽哩本舗博多本店（烤咖哩）。建議11:00後先用餐，再視時間逛街；若整理券票面時間較早，請縮短逛街並提早返回博多。",
        "步行",
        "約45–60分鐘",
      ],
      [
        "約12:10–12:40",
        "返回 KITTE 博多／博多丸井",
        "由川端通一帶步行或搭地鐵返回博多站。請以整理券票面時間倒推，最晚須在票面時段前10分鐘抵達入店待機列入口；若票面為13:00，建議本段不要延後。",
        "步行／地鐵",
        "約15–25分鐘，另留找路緩衝",
      ],
      [
        "下午（依整理券票面時間）",
        "寶可夢中心福岡入場",
        "依票面時間入場，必須於該時段前10分鐘回到入店待機列入口；遲到可能無法入場。兩位成人各持一張整理券並一同入場。建議購物預留約60–90分鐘；入場後若離開店舖，官方公告提醒不可再次入場。若票面時段為17:00或更晚，則放棄該場次。",
        "步行",
        "依票面時段；購物約60–90分鐘",
      ],
      [
        "入場結束後（視時間調整）",
        "返回天神：Reganet 草莓採買／藍瓶咖啡",
        "若能在16:30前離開寶可夢中心，可先到Solaria Stage B1F的西鐵超市Reganet買草莓（甘王、熊紅或淡雪），再到警固神社社務所大樓1樓的Blue Bottle Coffee休息。藍瓶與18:00濱田屋位於同一棟大樓，移動方便。若回到天神已接近17:30，建議直接前往晚餐，取消採買及咖啡。",
        "地鐵＋步行",
        "博多至天神約10–20分鐘；採買／咖啡視剩餘時間安排",
      ],
      [
        "18:00",
        "晚餐：博多水炊き 濱田屋（天神店）",
        "已安排18:00訂位，地址為警固神社社務所大樓2樓。晚餐博多水炊きセット（¥3,800／人）為優先考慮。請至少預留10分鐘抵達餐廳。",
        "步行",
        "約90–120分鐘",
      ],
      [
        "晚餐後",
        "唐吉訶德補貨",
        "前往唐吉訶德採買零食、藥妝及生活雜貨。",
        "步行／計程車",
        "約60–90分鐘，依實際時間調整",
      ],
    ],
  },
  {
    date: "2027-01-10",
    label: "日",
    title: "九州自然動物園・與第二組會合",
    group: "one",
    items: [
      [
        "06:30",
        "飯店出發前往博多站",
        "從飯店步行至天神南站，搭七隈線至博多站(7分鐘)，預留轉乘及購票時間。",
        "步行＋地鐵",
        "約20–30分鐘",
      ],
      [
        "06:40",
        "自動售票機取票",
        "操作步驟請參考https://japantravel.navitime.com/en/booking/jr/support/ticketing/",
        "",
        "",
      ],
      [
        "07:00",
        "博多 → 別府：JR 特急 Sonic 3",
        "於07:00自博多出發、09:22抵達別府。",
        "JR 特急 Sonic",
        "約2小時22分鐘",
      ],
      [
        "09:57",
        "西口（山手側，不是東口別府站)的3號站牌，轉搭41號龜之井巴士",
        " → 至「サファリ」站，車程約45–50分鐘。",
        "路線巴士",
        "約45–60分鐘，後門上車、前門下車。上下車都要刷卡，支援信用卡感應。",
      ],
      [
        "10:30",
        "九州自然動物園／與第二組會合",
        "園區11月至2月開園時間為10:00–15:30；建議抵達先確認票券。",
        "自駕",
        "約3–3.5小時",
      ],
      [
        "13:30–14:00",
        "兩組會合後搭第二組租車返回福岡",
        "返回福岡市區。回程共 4 位成人＋1 位 2 歲幼兒",
        "自駕",
        "依路況約2.5–3小時以上",
      ],
      [
        "17:00",
        "百道濱區吃晚餐",
        "可以到百貨公司MARK IS 福岡ももち吃晚餐。吃飽去福岡塔(車程3分鐘、步行15~20分鐘)。",
        "自駕",
        "依實際抵達時間彈性",
      ],
      [
        "19:45",
        "福岡塔",
        "塔前廣場拍攝 2027 新年限定燈飾（每 15 分鐘循環播放「煙火、初日出、日之丸」主題光雕，持續亮燈至 23:00）。",
        "自駕",
        "依實際抵達時間彈性",
      ],
      ["20:45", "回飯店", "開車約15分鐘。", "自駕", "依實際抵達時間彈性"],
    ],
  },
  {
    date: "2027-01-11",
    label: "一",
    title: "高千穗峽／天照鐵道／草千里",
    group: "one",
    items: [
      [
        "約10:00",
        "抵達高千穗天照鐵道車站・確認小火車票況",
        "第一組上午約10:00抵達高千穗。冬季售票自09:30開始，當日班次現場先到先買、不能事前預約；抵達後先詢問是否有合適班次。小火車來回乘車約30分鐘，另預留購票及候車時間。",
        "自駕＋步行",
        "約15分鐘確認票況",
      ],
      [
        "版本A｜約10:20–10:50",
        "有買到合適班次：搭乘天照鐵道小火車",
        "Grand Super Cart 來回車程約30分鐘。班次以現場售票為準；若票面時間較晚，需先確認是否會壓縮午餐及13:30划船安排，不建議為搭車延誤後續行程。小火車車站開車到高千穗峽約6–10分鐘、約2公里。",
        "觀光小火車＋自駕",
        "乘車約30分鐘；車程約6–10分鐘",
      ],
      [
        "版本A｜約11:00–12:00",
        "午餐：ともえまる食堂 高千穗站前店",
        "小火車結束後用餐，建議選擇高千穗牛丼或雞南蠻定食。用餐時間抓約45–60分鐘；若現場候位較久，優先確保13:30船班報到時間。",
        "步行／自駕",
        "約45–60分鐘",
      ],
      [
        "版本B｜約10:00–11:20",
        "沒買到小火車票：改走車站周邊替代行程",
        "不要在售票處久候。可先參觀高千穗鐵道相關展示／舊車站周邊，再視時間前往高千穗神社短暫參觀；若時間或交通不允許，直接提早用餐。此版本不搭小火車，保留時間給高千穗峽。",
        "步行＋自駕",
        "約60–80分鐘，依選擇調整",
      ],
      [
        "版本B｜約11:20–12:15",
        "午餐：ともえまる食堂 高千穗站前店",
        "沒搭小火車的版本，午餐可稍晚開始；仍建議在12:15前後離開餐廳，避免壓縮高千穗峽停車及划船報到時間。",
        "步行／自駕",
        "約45–55分鐘",
      ],
      [
        "約12:15–12:30",
        "開車前往高千穗峽・停車及準備",
        "天照鐵道車站到高千穗峽約2公里，開車約6–10分鐘；另預留找車位、步行至乘船處及洗手間時間。旺日P1可能客滿，請依現場指示停車。",
        "自駕＋步行",
        "車程約6–10分鐘，另加停車緩衝",
      ],
      [
        "約12:30–13:00",
        "第一組：高千穗峽30分鐘步道短線",
        "建議從御鹽井停車場P1／划船乘船處附近出發，沿步道往真名井瀑布觀景點方向走，欣賞瀑布及峽谷後原路折返。只有30分鐘時不建議走完整段步道；若停到P3或其他停車場，需依實際位置重新估算。",
        "步行",
        "約30分鐘，短程往返",
      ],
      [
        "13:30–14:00左右",
        "第二組：高千穗峽划船；第一組：步道周邊等候／觀景",
        "第二組依已預約的13:30船班及現場要求提前報到。第一組可在乘船處附近觀景，不必再走遠；兩組預計14:00–14:20集合。實際船程及報到時間以預約通知、現場規定為準。",
        "步行／划船",
        "依預約及現場安排",
      ],
      [
        "約14:20–15:30",
        "高千穗峽前往阿蘇草千里",
        "自駕約70分鐘作為基準估算，另預留山路、停車及天候緩衝。冬季高地可能有積雪、結冰或濃霧；若路況不佳，取消草千里，直接返回福岡。",
        "自駕",
        "約70分鐘，另加緩衝",
      ],
      [
        "約15:30–16:15",
        "草千里短暫散步及拍照",
        "建議停留約30–45分鐘。若抵達延誤、天候不佳或路面有結冰疑慮，不勉強停留；以安全及白天行車為優先。",
        "步行",
        "約30–45分鐘",
      ],
      [
        "最晚約16:15",
        "草千里出發返回福岡天神飯店",
        "草千里至福岡市區基準行車約2小時以上，實際可能因假日車流、休息及冬季路況增加；預估約18:45–19:30抵達，僅供規劃。夜間山路請降低車速，不要為趕時間冒險。",
        "自駕",
        "約2小時以上，另加交通緩衝",
      ],
      [
        "晚上",
        "返回飯店休息／晚餐彈性安排",
        "不安排固定時間的晚餐。若前段延誤或天候不佳，優先取消小火車或草千里，保留安全返程時間。",
        "步行",
        "依實際抵達時間彈性",
      ],
    ],
  },
  {
    date: "2027-01-12",
    label: "二",
    title: "Marine World 海之中道＋志賀島環島＋大東園",
    group: "one",
    items: [
      [
        "09:00",
        "從飯店出發",
        "自駕前往海之中道。一般導航路線約25–35分鐘，另預留停車及入館時間。",
        "自駕",
        "約25–35分鐘",
      ],
      [
        "10:00–12:30",
        "Marine World 海之中道水族館",
        "冬季營業時間10:00–17:00，最晚入館16:00。注意：官方公告2027/1/12–4/9因表演池整修，海獅及海豚表演暫停，觀眾席也不開放；仍可參觀館內水族展示。",
        "步行",
        "約2–2.5小時",
      ],
      [
        "12:30–13:15",
        "午餐",
        "可先以水族館館內餐飲為主；若選擇附近餐廳，請確認平日週二是否營業，避免拉長行程。",
        "步行",
        "約45分鐘",
      ],
      [
        "13:15–15:15",
        "志賀島環島及海景停留",
        "由海之中道接志賀島和白線，沿環島道路行駛，挑選1–2個安全停車點短暫看海、拍照。冬季海風強，留意天候及路面狀況。",
        "自駕",
        "約1.5–2小時（含停留）",
      ],
      [
        "15:15–16:00",
        "返回福岡市區／飯店",
        "Marine World→志賀島→大東園→飯店的路線估算約49公里、純行車約1小時12分鐘；不含水族館停留、環島停靠、停車及尖峰車流。",
        "自駕",
        "約40–60分鐘回市區，視路況",
      ],
      [
        "18:00",
        "大東園本店燒肉晚餐",
        "安排18:00於大東園本店用餐。地址：福岡市博多區上川端町1-1-1。週二平日營業資訊為11:30–14:30、16:00–23:00（最後點餐22:30）；預留回飯店停車／還車及前往餐廳的時間。",
        "步行／計程車",
        "約90–120分鐘",
      ],
    ],
  },

  {
    date: "2027-01-13",
    label: "三",
    title: "退房・市區自由活動・返程",
    group: "one",
    items: [
      [
        "11:00前",
        "退房／寄放行李",
        "東急ステイ福岡天神退房；若飯店可寄放行李，先寄放再外出。",
        "步行",
        "約15–30分鐘",
      ],
      [
        "11:15–13:30",
        "市區輕鬆逛街及午餐",
        "建議以飯店附近天神地下街、博多站或川端商店街擇一，不要安排跨區景點；保留回飯店取行李時間。",
        "步行／地鐵",
        "約2小時",
      ],
      [
        "13:45–14:15",
        "前往福岡機場",
        "可搭地鐵至福岡空港站，再依航廈動線前往國際線；國際線與地鐵站之間需搭免費接駁巴士。",
        "地鐵＋接駁巴士",
        "約30–45分鐘",
      ],
      [
        "15:00",
        "抵達福岡機場",
        "依需求辦理退稅、報到及行李託運；退稅查驗請安排在託運前。",
        "步行",
        "預留充足時間",
      ],
      [
        "18:45",
        "福岡起飛",
        "第一組虎航 IT271，預計20:45抵達高雄。",
        "飛機",
        "航班資料依航空公司為準",
      ],
    ],
  },
  {
    date: "2027-01-14",
    label: "四",
    title: "福岡自由活動",
    group: "two",
    items: [["全天", "第二組自由行程", "同行人更新後補入", "待安排", "待安排"]],
  },
  {
    date: "2027-01-15",
    label: "五",
    title: "第二組返程",
    group: "two",
    items: [
      ["11:00前", "退房", "東急ステイ福岡天神", "步行", "退房"],
      [
        "11:40",
        "福岡起飛",
        "中華航空 CI139，預計13:45抵達高雄",
        "飛機",
        "已提供航班資料",
      ],
    ],
  },
];
const JAN09_TICKET_BACKUP = [
  ["08:40", "飯店出發", "前往地鐵「天神南站」", "步行", "約5分鐘"],
  [
    "08:50",
    "搭乘地鐵七隈線",
    "從天神南站搭至「博多站」",
    "地鐵",
    "車程約 4～6 分鐘，早班車次約 4～7 分鐘一班",
  ],
  [
    "09:05",
    "走地下連通道至 KITTE 博多",
    "博多站下車後跟隨「KITTE博多 / 博多マルイ」指標走地下通道抵達，預留約 10 分鐘找整隊動線與排隊。",
    "步行",
    "走路約5分鐘",
  ],
  [
    "09:20",
    "寶可夢中心 /  KITTE 博多(停留2hr)",
    "在指定集合地點開始發放整理券，發到沒有為止。兩人都需要各自領取。依整理券的時間，提早10分鐘要再回來集合地點。",
    "步行",
    "https://shop.pokemon.co.jp/ja/shop/pokemoncenter-fukuoka/news/202612/000768.html",
  ],
  [
    "09:40",
    "早餐: 粥餐庁",
    "KITTE 博多B1F 。 推薦餐點：單點小碗熱粥（如鮮蝦雲吞粥或蒸雞粥）。湯水佔比高、消化快",
    "步行",
    "依整理券時段調整",
  ],
  [
    "12:00",
    "搭七隈線",
    "KITTE 博多 B1F 連通道走出來，距離七隈線博多站閘口步行約 2～3 分鐘。至「櫛田神社前站」下車， 1 號或 2 號出口抵達川端通南側入口",
    "地鐵",
    "約8分鐘",
  ],
  [
    "12:10",
    "川端通商店街(停留1.5hr)",
    "午餐: 伽哩本舗博多本店。",
    "步行",
    "約45–60分鐘",
  ],
  [
    "13:40",
    "住吉神社參拜(停留40min)",
    "從川端通商店街南側出口出來，先經過櫛田神社，接著穿過博多運河城周邊，沿著「住吉(こくてつ)通り」往南直走即可抵達住吉神社。",
    "步行",
    "約17分鐘",
  ],
  [
    "14:40",
    "藍瓶咖啡(停留40min)",
    "步行約20分鐘，沿住吉通り往西走過那珂川（住吉橋），穿過渡邊通即可抵達藍瓶咖啡。",
    "藍瓶咖啡推薦:手沖咖啡、NOLA 冰咖啡、福岡限定列日鬆餅、都松庵羊羹。",
    "步行",
    "步行15分鐘：沿渡邊通往北走到 Solaria Stage B1F 的 西鐵超市 Reganet 天神店，挑選福岡甘王、熊紅或淡雪草莓",
  ],
  [
    "15:30",
    "西鐵超市 Reganet 天神店買草莓(停留20min) + 回飯店",
    "步行15分鐘：沿渡邊通往北走到 Solaria Stage B1F 的 西鐵超市 Reganet 天神店，挑選福岡甘王、熊紅或淡雪草莓",
    "步行",
    "後續步行約 8 分鐘，穿過天神南側走回東急STAY",
  ],
  [
    "16:15",
    "天神商圈逛街(停留1.5hr)",
    "從東急STAY步行 5 分鐘至地下街最南端的 12番街（天神南站）開始，建議從 西12番街往北逛到 5番街， 再走東側通道逛回來。",
    "步行",
    "鈴懸（Suzukake） 和菓子、Familiar（地下街限定款式）、RINGO 蘋果派、 BAKE 起司塔、NATURAL KITCHEN（百元日系鄉村風雜貨）、3COINS+plus",
  ],
  [
    "18:00",
    "晚餐：博多水炊き濱田屋（警固神社社務所大樓 2F 204室）",
    "從地下街「西12a」或「西11」出口上地面，。餐點目前以博多水炊きセット（¥3,800／人）。",
    "步行",
    "約60分鐘",
  ],
  [
    "19:30",
    "唐吉訶德(停留1.5hr)",
    "零食、藥妝、生活雜貨一站補齊",
    "步行",
    "後續步行回飯店約10分鐘，可以去隔壁Lawson買隔天早餐",
  ],
];

const itineraryLinks: Record<string, { label: string; url: string }[]> = {
  "2027-01-08": [
    {
      label: "東急ステイ福岡天神｜飯店交通及附近便利商店",
      url: "https://www.tokyustay.co.jp/en/hotel/fukuoka-tenjin/",
    },
  ],
  "2027-01-09": [
    {
      label: "寶可夢中心福岡｜官方1月活動及整理券公告",
      url: "https://shop.pokemon.co.jp/ja/shop/pokemoncenter-fukuoka/events/202611/000728.html",
    },
    {
      label: "寶可夢中心福岡｜店鋪資訊",
      url: "https://shop.pokemon.co.jp/en/shop/pokemoncenter-fukuoka/",
    },
    { label: "天神地下街｜官方資訊", url: "https://www.tenchika.com/" },
  ],
  "2027-01-10": [
    {
      label: "JR九州｜2026/3/14–2027/2/28時刻表",
      url: "https://www.jrkyushu.co.jp/english/pdf/timetable_20260314_20270228.pdf",
    },
    {
      label: "九州自然動物園 African Safari｜官方網站",
      url: "https://africansafari.co.jp/",
    },
    {
      label: "九州自然動物園｜官方FAQ（叢林巴士）",
      url: "https://africansafari.co.jp/faq/",
    },
  ],
  "2027-01-11": [
    { label: "熊本城｜官方參觀資訊", url: "https://castle.kumamoto-guide.jp/" },
    {
      label: "城彩苑｜官方營業資訊",
      url: "https://sakuranobaba-johsaien.jp/english/",
    },
    {
      label: "高千穗天照鐵道｜官方冬季營運及售票公告",
      url: "https://amaterasu-railway.jp/",
    },
    {
      label: "高千穗觀光協會｜官方旅遊資訊",
      url: "https://takachiho-kanko.info/",
    },
  ],
  "2027-01-12": [
    {
      label: "海之中道海濱公園｜官方開園日曆",
      url: "https://uminaka-park.jp/",
    },
    {
      label: "Marine World｜官方營業時間及休館資訊",
      url: "https://marine-world.jp/general-guide/hours/?stt_lang=ja",
    },
    { label: "Marine World｜官方網站", url: "https://marine-world.jp/" },
    {
      label: "大東園本店｜官方營業時間及訂位資訊",
      url: "https://ssl.daitoen.com/sitemap.html",
    },
  ],
};

const initialPacking = [
  {
    key: "passport",
    label: "護照（確認效期）",
    category: "重要文件",
    groups: "both",
  },
  {
    key: "flight-docs",
    label: "機票／登機資訊、住宿訂單",
    category: "重要文件",
    groups: "both",
  },
  {
    key: "insurance",
    label: "旅遊平安險／不便險資料",
    category: "重要文件",
    groups: "both",
  },
  {
    key: "license",
    label: "台灣駕照、日文譯本、租車文件",
    category: "自駕用品",
    groups: "one",
  },
  {
    key: "cash-card",
    label: "日圓現金、信用卡／金融卡",
    category: "重要文件",
    groups: "both",
  },
  {
    key: "copies",
    label: "護照及重要文件電子備份",
    category: "重要文件",
    groups: "both",
  },
  {
    key: "phone",
    label: "手機、充電器、充電線",
    category: "3C用品",
    groups: "both",
  },
  {
    key: "powerbank",
    label: "行動電源（隨身攜帶，不託運）",
    category: "3C用品",
    groups: "both",
  },
  {
    key: "adapter",
    label: "日本可用插頭／轉接頭（日本電壓100V）",
    category: "3C用品",
    groups: "both",
  },
  {
    key: "earphones",
    label: "耳機、手錶及其他裝置充電器",
    category: "3C用品",
    groups: "both",
  },
  {
    key: "esim",
    label: "網卡／eSIM、漫遊設定",
    category: "3C用品",
    groups: "both",
  },
  { key: "outerwear", label: "防風保暖外套", category: "衣物", groups: "both" },
  {
    key: "layers",
    label: "發熱衣、長袖上衣及保暖中層",
    category: "衣物",
    groups: "both",
  },
  {
    key: "pants",
    label: "長褲、保暖褲襪／內搭褲",
    category: "衣物",
    groups: "both",
  },
  { key: "shoes", label: "好走、防滑的鞋子", category: "衣物", groups: "both" },
  { key: "socks", label: "厚襪、替換襪子", category: "衣物", groups: "both" },
  {
    key: "accessories",
    label: "圍巾、手套、毛帽",
    category: "衣物",
    groups: "both",
  },
  { key: "rain", label: "折疊傘／輕便雨衣", category: "衣物", groups: "both" },
  {
    key: "laundry",
    label: "換洗衣物、睡衣、貼身衣物",
    category: "衣物",
    groups: "both",
  },
  {
    key: "toiletries",
    label: "牙刷牙膏、洗面乳、保養品",
    category: "盥洗用品",
    groups: "both",
  },
  {
    key: "meds",
    label: "個人常備藥、處方藥及藥袋／處方箋",
    category: "健康用品",
    groups: "both",
  },
  {
    key: "mask",
    label: "口罩、酒精／消毒用品",
    category: "健康用品",
    groups: "both",
  },
  {
    key: "warmers",
    label: "暖暖包（注意航空公司攜帶規定）",
    category: "健康用品",
    groups: "both",
  },
  {
    key: "towel",
    label: "衛生紙、濕紙巾、備用塑膠袋",
    category: "日用品",
    groups: "both",
  },
  { key: "bottle", label: "水壺／保溫瓶", category: "日用品", groups: "both" },
  {
    key: "bag",
    label: "購物袋、折疊袋及行李秤",
    category: "日用品",
    groups: "both",
  },
  {
    key: "luggage-lock",
    label: "行李吊牌、行李鎖",
    category: "日用品",
    groups: "both",
  },
  {
    key: "child-seat",
    label: "兒童安全座椅／租車預約確認",
    category: "兒童用品",
    groups: "two",
  },
  {
    key: "child-clothes",
    label: "小孩保暖衣物、備用衣褲",
    category: "兒童用品",
    groups: "two",
  },
  {
    key: "child-food",
    label: "孩子慣用零食、奶粉／副食品及餐具",
    category: "兒童用品",
    groups: "two",
  },
  {
    key: "child-care",
    label: "尿布、濕紙巾、尿布墊、換洗袋",
    category: "兒童用品",
    groups: "two",
  },
  {
    key: "child-sleep",
    label: "安撫玩具、睡眠用品／推車",
    category: "兒童用品",
    groups: "two",
  },
  {
    key: "child-meds",
    label: "兒童常用藥、體溫計及健康用品",
    category: "兒童用品",
    groups: "two",
  },
  {
    key: "car-kit",
    label: "租車保險、ETC卡／費用方案確認",
    category: "自駕用品",
    groups: "one",
  },
];
const checkinPlaces = [
  { key: "sumiyoshi", title: "住吉神社", emoji: "⛩️", group: "one" },
  {
    key: "fuk-coffee",
    title: "FUK COFFEE 祇園町店",
    emoji: "☕",
    group: "one",
  },
  { key: "hakata", title: "博多車站／KITTE 博多", emoji: "🚉", group: "one" },
  { key: "pokemon", title: "寶可夢中心福岡", emoji: "⚡", group: "one" },
  { key: "kawabata-curry", title: "川端通咖哩午餐", emoji: "🍛", group: "one" },
  { key: "tenjin", title: "天神地下街／大名商圈", emoji: "🛍️", group: "one" },
  { key: "mizutaki", title: "博多水炊鍋", emoji: "🍲", group: "one" },
  { key: "fukuoka-tower", title: "福岡塔", emoji: "🗼", group: "one" },
  { key: "animal", title: "九州自然動物園", emoji: "🦁", group: "one" },
  {
    key: "takachiho",
    title: "高千穗天照鐵道／高千穗峽／草千里",
    emoji: "🌿",
    group: "one",
  },
  { key: "kumamoto-castle", title: "熊本城", emoji: "🏯", group: "one" },
  { key: "josaien", title: "櫻之馬場 城彩苑", emoji: "🍡", group: "one" },
  {
    key: "kamitori",
    title: "熊本上下通商店街（1/11時間不足時取消）",
    emoji: "🛍️",
    group: "one",
  },
  {
    key: "marine-world",
    title: "Marine World 海之中道",
    emoji: "🐬",
    group: "one",
  },
  {
    key: "uminonakamichi",
    title: "海之中道海濱公園（1/12休園）",
    emoji: "🌊",
    group: "one",
  },
  { key: "shikanoshima", title: "志賀島環島", emoji: "🚗", group: "one" },
  { key: "daitoen", title: "大東園燒肉", emoji: "🥩", group: "one" },
  { key: "yufuin", title: "由布院街道／金鱗湖", emoji: "♨️", group: "two" },
  { key: "food-ramen", title: "福岡豚骨拉麵", emoji: "🍜", group: "both" },
  { key: "food-mentsuyu", title: "明太子料理", emoji: "🍚", group: "both" },
  { key: "food-sweets", title: "日式甜點／伴手禮", emoji: "🍰", group: "both" },
];
const tabs = [
  { id: "overview" as Tab, label: "航班住宿", icon: Plane },
  { id: "budget" as Tab, label: "總支出", icon: Wallet },
  { id: "itinerary" as Tab, label: "每日行程", icon: Map },
  { id: "expenses" as Tab, label: "旅行記帳", icon: Wallet },
  { id: "packing" as Tab, label: "行李準備", icon: ClipboardList },
  { id: "checkins" as Tab, label: "景點打卡", icon: MapPin },
];
export default function Home() {
  const [tab, setTab] = useState<Tab>("overview");
  const [user, setUser] = useState<any>(null);
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [rows, setRows] = useState<Row[]>([]);
  const [group, setGroup] = useState("all");
  const [day, setDay] = useState("2027-01-08");
  const [expense, setExpense] = useState({
    date: "2027-01-08",
    item: "",
    category: "餐飲",
    amount: "",
    currency: "JPY",
    payer: "第一組",
    group_id: "group-one",
    paid: true,
  });
  const [packText, setPackText] = useState("");
  const [packCategory, setPackCategory] = useState("個人用品");
  const [checkText, setCheckText] = useState("");
  const [packGroup, setPackGroup] = useState("group-one");
  const [checkinGroup, setCheckinGroup] = useState("group-one");
  const [pokemonTicketBackup, setPokemonTicketBackup] = useState(false);
  const [amaterasuTicketBackup, setAmaterasuTicketBackup] = useState(false);
  const supabase = useMemo(() => {
    try {
      return createClient();
    } catch {
      return null;
    }
  }, []);
  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getUser().then(({ data }) => setUser(data.user));
    const { data: listener } = supabase.auth.onAuthStateChange((_e, s) =>
      setUser(s?.user ?? null),
    );
    return () => listener.subscription.unsubscribe();
  }, [supabase]);
  async function load() {
    if (!supabase || !user) return;
    const { data, error } = await supabase
      .from("travel_items")
      .select("*")
      .order("created_at", { ascending: true });
    if (error) setMessage(error.message);
    else setRows((data || []) as Row[]);
  }
  useEffect(() => {
    load();
  }, [user]);
  useEffect(() => {
    if (!supabase || !user) return;
    const channel = supabase
      .channel("travel-items-live")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "travel_items" },
        () => load(),
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);
  async function signIn(e: React.FormEvent) {
    e.preventDefault();
    if (!supabase) return;
    setBusy(true);
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: window.location.origin },
    });
    setMessage(error?.message || "登入連結已寄出，請至信箱點擊連結完成登入。");
    setBusy(false);
  }
  async function signOut() {
    await supabase?.auth.signOut();
    setUser(null);
    setRows([]);
  }
  async function save(type: string, data: any, id?: string) {
    if (!supabase || !user) {
      setMessage("請先登入並連接 Supabase。");
      return;
    }
    setBusy(true);
    const payload = {
      type,
      data,
      group_id: data.group_id || "group-one",
      user_id: user.id,
    };
    const result = id
      ? await supabase.from("travel_items").update(payload).eq("id", id)
      : await supabase.from("travel_items").insert(payload);
    if (result.error) setMessage(result.error.message);
    else {
      setMessage("已儲存並同步給旅伴");
      await load();
    }
    setBusy(false);
  }
  async function remove(id: string) {
    if (!supabase) return;
    const { error } = await supabase.from("travel_items").delete().eq("id", id);
    setMessage(error?.message || "已刪除");
    load();
  }
  const expenses = rows.filter((r) => r.type === "expense");
  const totalJPY = expenses
    .filter((r) => r.data.currency === "JPY")
    .reduce((s, r) => s + Number(r.data.amount || 0), 0);
  const totalTWD = expenses
    .filter((r) => r.data.currency === "TWD")
    .reduce((s, r) => s + Number(r.data.amount || 0), 0);
  const visibleDays = DAYS.filter(
    (d) =>
      group === "all" ||
      (group === "group-one" ? d.group !== "two" : d.group !== "one"),
  );
  const dayInfo = DAYS.find((d) => d.date === day);
  const field = (label: string, content: React.ReactNode) => (
    <label className="field">
      <span>{label}</span>
      {content}
    </label>
  );
  return (
    <main className="shell">
      <header className="hero">
        <div className="hero-top">
          <span className="eyebrow">✿ WINTER TRAVEL JOURNAL · 2027</span>
          <div className="auth">
            {user ? (
              <>
                <span className="userpill">
                  <Cloud size={14} /> 已連線
                </span>
                <button className="ghost small" onClick={signOut}>
                  <LogOut size={14} /> 登出
                </button>
              </>
            ) : (
              <span className="userpill">
                <Cloud size={14} /> 示範預覽
              </span>
            )}
          </div>
        </div>
        <div className="hero-title">
          <div>
            <h1>福岡冬日旅行手帖</h1>
            <p>FUKUOKA · 1.08 — 1.15, 2027</p>
          </div>
          <div className="stamp">
            旅の
            <br />
            しおり
          </div>
        </div>
        <div className="hero-meta">
          <span>
            <CalendarDays size={15} /> 2027.01.08 – 01.15
          </span>
          <span>
            <Users size={15} /> 兩組旅客・共 5 位
          </span>
          <span>
            <MapPin size={15} /> 日本・福岡
          </span>
        </div>
      </header>
      <nav className="tabs">
        {tabs.map((t) => (
          <button
            key={t.id}
            className={tab === t.id ? "tab active" : "tab"}
            onClick={() => setTab(t.id)}
          >
            <t.icon size={17} />
            <span>{t.label}</span>
          </button>
        ))}
      </nav>
      {message && (
        <div className="notice" role="status">
          {message}
          <button onClick={() => setMessage("")}>×</button>
        </div>
      )}
      {!user && (
        <section className="loginbar">
          <div>
            <b>開啟多人共編</b>
            <p>登入後即可同步花費、行李清單及景點打卡狀態。</p>
          </div>
          <form onSubmit={signIn}>
            <input
              type="email"
              placeholder="輸入電子郵件"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <button className="primary" disabled={busy}>
              <LogIn size={15} /> 寄送登入連結
            </button>
          </form>
        </section>
      )}
      <div className="groupbar">
        <span>查看旅客：</span>
        {[
          { id: "all", name: "全部行程" },
          { id: "group-one", name: "第一組" },
          { id: "group-two", name: "第二組" },
        ].map((g) => (
          <button
            key={g.id}
            className={group === g.id ? "chip selected" : "chip"}
            onClick={() => setGroup(g.id)}
          >
            {g.name}
          </button>
        ))}
      </div>
      {tab === "overview" && (
        <section className="content">
          <div className="section-heading">
            <div>
              <span className="kicker">01 / FLIGHTS & STAYS</span>
              <h2>航班與住宿</h2>
            </div>
            <span className="tag">旅程總覽</span>
          </div>
          <div className="grid two">
            {(group === "all" || group === "group-one") && (
              <article className="card">
                <div className="card-head">
                  <span className="tag blue">第一組・2 位成人</span>
                  <Plane />
                </div>
                <h3>台灣虎航 Tigerair</h3>
                <div className="flight">
                  <div>
                    <small>去程・1/8（五）</small>
                    <b>15:25</b>
                    <span>高雄 KHH</span>
                  </div>
                  <div className="flight-line">
                    ✈<i />
                  </div>
                  <div>
                    <small>IT270</small>
                    <b>18:55</b>
                    <span>福岡 FUK</span>
                  </div>
                </div>
                <div className="flight">
                  <div>
                    <small>回程・1/13（三）</small>
                    <b>18:45</b>
                    <span>福岡 FUK</span>
                  </div>
                  <div className="flight-line">
                    ✈<i />
                  </div>
                  <div>
                    <small>IT271</small>
                    <b>20:45</b>
                    <span>高雄 KHH</span>
                  </div>
                </div>
                <div className="stay">
                  <Hotel />
                  <div>
                    <b>東急ステイ福岡天神</b>
                    <span>1/8 約20:00入住 · 1/13 11:00前退房</span>
                  </div>
                </div>
              </article>
            )}
            {(group === "all" || group === "group-two") && (
              <article className="card">
                <div className="card-head">
                  <span className="tag green">
                    第二組・2 成人＋1 位 2 歲小孩
                  </span>
                  <Plane />
                </div>
                <h3>中華航空 China Airlines</h3>
                <div className="flight">
                  <div>
                    <small>去程・1/8（五）</small>
                    <b>07:15</b>
                    <span>高雄 KHH</span>
                  </div>
                  <div className="flight-line">
                    ✈<i />
                  </div>
                  <div>
                    <small>CI138</small>
                    <b>10:40</b>
                    <span>福岡 FUK</span>
                  </div>
                </div>
                <div className="flight">
                  <div>
                    <small>回程・1/15（五）</small>
                    <b>11:40</b>
                    <span>福岡 FUK</span>
                  </div>
                  <div className="flight-line">
                    ✈<i />
                  </div>
                  <div>
                    <small>CI139</small>
                    <b>13:45</b>
                    <span>高雄 KHH</span>
                  </div>
                </div>
                <div className="stay">
                  <Hotel />
                  <div>
                    <b>由布院飯店</b>
                    <span>1/8 15:00後入住 · 1/10 11:00前退房</span>
                    <b>東急ステイ福岡天神</b>
                    <span>1/10 15:00後入住 · 1/15 11:00前退房</span>
                  </div>
                </div>
              </article>
            )}
          </div>
          <div className="hint">
            ✎
            航班與住宿資訊依目前提供資料整理；尚未提供的訂房編號、地址及接駁方式不自行補填。
          </div>
        </section>
      )}
      {tab === "overview" && (
        <section className="content tax-section">
          <div className="section-heading">
            <div>
              <span className="kicker">TAX REFUND / 2027.01.01</span>
              <h2>福岡機場退稅指南</h2>
            </div>
            <span className="tag">2026/11/1 新制</span>
          </div>
          <div className="tax-alert">
            <Info size={19} />
            <div>
              <b>
                重要：2027 年 1 月已適用「先付含稅價、出境海關確認後退款」制度。
              </b>
              <p>
                2026 年 11 月 1
                日起的免稅購物，結帳時先支付含消費稅價格；離境時完成海關確認後，才由店家／退款業者退回相當於消費稅的金額。
              </p>
            </div>
          </div>
          <div className="grid two">
            <article className="card tax-card">
              <div className="card-head">
                <span className="tag blue">購物時</span>
                <Banknote />
              </div>
              <h3>先確認店家與退款方式</h3>
              <ul>
                <li>選擇有免稅資格的店家，結帳時出示護照。</li>
                <li>先支付含稅價格，並依店家流程登記退款方式。</li>
                <li>一般門檻為同一店家同一天未稅合計滿 ¥5,000。</li>
                <li>
                  購買後 90 天內須攜帶商品離境；商品須能在離境時供海關查驗。
                </li>
                <li>
                  食品、飲料、化妝品等消耗品若在日本境內使用／消耗，可能不符合退稅條件。
                </li>
              </ul>
            </article>
            <article className="card tax-card">
              <div className="card-head">
                <span className="tag green">離境前</span>
                <ShieldCheck />
              </div>
              <h3>先海關確認，再辦理行李託運</h3>
              <ol>
                <li>前往福岡機場國際線航廈 3 樓、航空公司報到／託運前。</li>
                <li>
                  使用海關退稅確認自助機台掃描護照，或在指定區域使用 Visit Japan
                  Web。
                </li>
                <li>
                  顯示 GREEN：確認完成；顯示
                  RED：帶齊相關購買商品及護照到海關查驗區。
                </li>
                <li>海關確認完成後，再辦理航空公司報到及行李託運。</li>
              </ol>
            </article>
          </div>
          <article className="card tax-card">
            <div className="card-head">
              <span className="tag">退款方式</span>
              <Banknote />
            </div>
            <h3>現金退款 vs. 非現金退款</h3>
            <div className="grid two">
              <div className="refund-option">
                <b>
                  <Banknote size={17} /> 現金退款（日圓）
                </b>
                <p>
                  福岡機場設有 Cash Japan
                  現金退款機台／櫃檯。完成海關確認及出境手續後，到國際線 3
                  樓管制區內、HAKATA FOOD HALL 入口附近辦理。機台
                  06:00–21:00；人工櫃檯 07:00–21:00。僅提供日圓現金。
                </p>
                <p>
                  <b>資安提醒：</b>若介意向退款業者提供信用卡、銀行帳戶或退款
                  App
                  資料，可在購物時先詢問店家是否支援機場現金退款，並選擇現金方式。現金退款不代表完全沒有個資處理：店家仍會依規定處理護照及購買紀錄。
                </p>
              </div>
              <div className="refund-option">
                <b>
                  <Smartphone size={17} /> 非現金退款
                </b>
                <p>
                  依店家／退款業者提供的方式，可能包含信用卡、銀行轉帳或 App
                  退款。退款方式及登記流程因店家而異，購買時務必確認，不要假設每家店都能在機場領現金。
                </p>
                <p>
                  若使用 Visit Japan
                  Web，請確認網址及連線環境，勿透過陌生人提供的連結輸入個人資料。
                </p>
              </div>
            </div>
          </article>
          <div className="hint">
            ✈ 第一組 1/13 回程、第二組 1/15
            回程：建議把退稅查驗安排在當天抵達國際線航廈後、行李託運前，並預留排隊與
            RED
            人工查驗時間。退稅櫃檯營運資訊及個別店家退款方式，出發前仍請再次確認。
          </div>
          <div className="source-links">
            <b>官方資訊：</b>
            <a
              href="https://www.fukuoka-airport.jp/tw/taxrefund.html"
              target="_blank"
              rel="noreferrer"
            >
              福岡機場：退稅制度與辦理流程
            </a>
            <a
              href="https://www.mlit.go.jp/kankocho/tax-free/page01_000001_00027.html"
              target="_blank"
              rel="noreferrer"
            >
              日本觀光廳：旅客退稅常見問題
            </a>
            <a
              href="https://www.customs.go.jp/kaigairyoko/taxrefund.htm"
              target="_blank"
              rel="noreferrer"
            >
              日本海關：退稅制度說明
            </a>
          </div>
        </section>
      )}
      {tab === "budget" && (
        <section className="content">
          <div className="section-heading">
            <div>
              <span className="kicker">02 / TRIP BUDGET</span>
              <h2>旅遊總支出</h2>
            </div>
            <span className="tag">即時統計</span>
          </div>
          <div className="grid two">
            <div className="stat">
              <small>日圓支出合計</small>
              <strong>¥{totalJPY.toLocaleString("ja-JP")}</strong>
              <span>依已登錄記帳資料</span>
            </div>
            <div className="stat">
              <small>新台幣支出合計</small>
              <strong>NT${totalTWD.toLocaleString("zh-TW")}</strong>
              <span>不含其他幣別</span>
            </div>
          </div>
          <div className="grid two">
            {GROUPS.map((g) => (
              <article className="card" key={g.id}>
                <span className="tag">{g.name}</span>
                <h3>{g.range}</h3>
                <p>已登錄支出</p>
                <strong className="amount">
                  {expenses
                    .filter((e) => e.data.group_id === g.id)
                    .reduce((s, e) => s + Number(e.data.amount || 0), 0)
                    .toLocaleString()}{" "}
                  <small>
                    {expenses.find((e) => e.data.group_id === g.id)?.data
                      .currency || "依記帳幣別"}
                  </small>
                </strong>
              </article>
            ))}
          </div>
          <p className="hint">
            提醒：不同幣別不直接相加；目前未提供的機票、住宿及其他預估金額不會自行估算。請至「旅行記帳」新增已支付或預計支出。
          </p>
        </section>
      )}
      {tab === "itinerary" && (
        <section className="content">
          <div className="section-heading">
            <div>
              <span className="kicker">03 / DAILY PLAN</span>
              <h2>每日行程</h2>
            </div>
            <span className="tag">1/8 – 1/15</span>
          </div>
          <div className="daystrip">
            {visibleDays.map((d) => (
              <button
                key={d.date}
                className={day === d.date ? "day active" : "day"}
                onClick={() => setDay(d.date)}
              >
                <small>{d.date.slice(5).replace("-", "/")}</small>
                <b>{d.label}</b>
              </button>
            ))}
          </div>
          {dayInfo && (
            <>
              <div className="day-title">
                <div>
                  <span className="kicker">{dayInfo.date}</span>
                  <h3>{dayInfo.title}</h3>
                </div>
                <span className="tag">
                  {dayInfo.group === "both"
                    ? "兩組行程"
                    : dayInfo.group === "one"
                      ? "第一組"
                      : "第二組"}
                </span>
              </div>
              {dayInfo.date === "2027-01-11" && (
                <div
                  className="notice"
                  style={{ display: "block", marginBottom: 14 }}
                >
                  <b>天照鐵道售票備案</b>
                  <p>
                    抵達高千穗後先確認當日現場票況。若買到合適班次，選擇「有買到票」；若售完或班次不合適，切換「沒買到票備案」，改走舊車站周邊／高千穗神社並提早午餐。兩種版本共用後續高千穗峽及草千里行程。
                  </p>
                  <div
                    style={{
                      display: "flex",
                      gap: 8,
                      flexWrap: "wrap",
                      marginTop: 10,
                    }}
                  >
                    <button
                      type="button"
                      className={!amaterasuTicketBackup ? "primary" : "ghost"}
                      onClick={() => setAmaterasuTicketBackup(false)}
                    >
                      有買到票
                    </button>
                    <button
                      type="button"
                      className={amaterasuTicketBackup ? "primary" : "ghost"}
                      onClick={() => setAmaterasuTicketBackup(true)}
                    >
                      沒買到票備案
                    </button>
                  </div>
                </div>
              )}
              {dayInfo.date === "2027-01-09" && (
                <div
                  className="notice"
                  style={{ display: "block", marginBottom: 14 }}
                >
                  <b>1/9 寶可夢中心：兩種行程版本</b>
                  <p>
                    方案A「上午入場」保留你原本09:20領券後依票面時段上午入場的安排；方案B「下午入場」同樣固定09:20到博多丸井2樓領券，再安排早餐、櫛田神社及川端通午餐，下午依票面時間回來入場。每位入場者都須本人領券，且按先後順序發券、不能指定時段；若領到的不是下午時段，請改用方案A。兩位成人須各持一張，並在票面時段前10分鐘回到入店待機列入口。
                  </p>
                  <div
                    style={{
                      display: "flex",
                      gap: 8,
                      flexWrap: "wrap",
                      marginTop: 10,
                    }}
                  >
                    <button
                      type="button"
                      className={!pokemonTicketBackup ? "primary" : "ghost"}
                      onClick={() => setPokemonTicketBackup(false)}
                    >
                      方案B｜下午入場（09:20先領券）
                    </button>
                    <button
                      type="button"
                      className={pokemonTicketBackup ? "primary" : "ghost"}
                      onClick={() => setPokemonTicketBackup(true)}
                    >
                      方案A｜上午入場（原方案）
                    </button>
                  </div>
                </div>
              )}
              <div className="timeline">
                {(dayInfo.date === "2027-01-09" && pokemonTicketBackup
                  ? JAN09_TICKET_BACKUP
                  : dayInfo.date === "2027-01-11"
                    ? dayInfo.items.filter((it) =>
                        amaterasuTicketBackup
                          ? !String(it[0]).startsWith("版本A")
                          : !String(it[0]).startsWith("版本B"),
                      )
                    : dayInfo.items
                ).map((it, i) => (
                  <div className="event" key={i}>
                    <div className="time">{it[0]}</div>
                    <div className="event-dot" />
                    <article className="event-card">
                      <h4>{it[1]}</h4>
                      <p>{it[2]}</p>
                      <div className="event-meta">
                        <span>
                          <Train size={13} />
                          {it[3]}
                        </span>
                        <span>
                          <Clock size={13} />
                          {it[4]}
                        </span>
                      </div>
                    </article>
                  </div>
                ))}
              </div>
              <div className="stay-note">
                <Hotel size={17} />
                <span>
                  <b>當日住宿：</b>
                  {dayInfo.date <= "2027-01-09"
                    ? "第一組：東急ステイ福岡天神（1/8起）；第二組：由布院飯店（1/8–1/10）"
                    : dayInfo.date === "2027-01-10"
                      ? "第一組：東急ステイ福岡天神；第二組：由布院退房後入住東急ステイ福岡天神"
                      : "東急ステイ福岡天神（依各組住宿日期）"}
                </span>
                <span>
                  <b>餐廳抵達時的日文會話：</b>
                  'こんばんは。18時に予約している〇〇です。（Konbanwa.
                  Jūhachi-ji ni yoyaku shite iru 〇〇
                  desu.）晚安，我是預約晚上六點的〇〇。'
                  <br />
                  '2名です。（Futari desu.）'
                  <br />
                  'はい、全員そろっています。（Hai, zen'in sorotte
                  imasu.）是的，人都到齊了。'
                </span>
              </div>
              {itineraryLinks[dayInfo.date]?.length ? (
                <div className="source-links">
                  <b>官方查詢／預約資訊：</b>
                  {itineraryLinks[dayInfo.date].map((link) => (
                    <a
                      key={link.url}
                      href={link.url}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {link.label}
                    </a>
                  ))}
                </div>
              ) : null}
            </>
          )}
        </section>
      )}
      {tab === "expenses" && (
        <section className="content">
          <div className="section-heading">
            <div>
              <span className="kicker">04 / EXPENSE TRACKER</span>
              <h2>旅行記帳</h2>
            </div>
            <span className="tag">共編帳本</span>
          </div>
          <form
            className="formcard"
            onSubmit={(e) => {
              e.preventDefault();
              save("expense", {
                ...expense,
                amount: Number(expense.amount),
                group_id: expense.group_id,
              });
              setExpense({ ...expense, item: "", amount: "" });
            }}
          >
            <h3>
              <Plus size={18} /> 新增一筆花費
            </h3>
            <div className="formgrid">
              {field(
                "日期",
                <input
                  type="date"
                  value={expense.date}
                  onChange={(e) =>
                    setExpense({ ...expense, date: e.target.value })
                  }
                />,
              )}
              {field(
                "項目",
                <input
                  placeholder="例如：拉麵、停車費"
                  value={expense.item}
                  onChange={(e) =>
                    setExpense({ ...expense, item: e.target.value })
                  }
                  required
                />,
              )}
              {field(
                "分類",
                <select
                  value={expense.category}
                  onChange={(e) =>
                    setExpense({ ...expense, category: e.target.value })
                  }
                >
                  {[
                    "餐飲",
                    "住宿",
                    "交通",
                    "門票",
                    "伴手禮",
                    "購物",
                    "其他",
                  ].map((x) => (
                    <option key={x}>{x}</option>
                  ))}
                </select>,
              )}
              {field(
                "金額",
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={expense.amount}
                  onChange={(e) =>
                    setExpense({ ...expense, amount: e.target.value })
                  }
                  required
                />,
              )}
              {field(
                "幣別",
                <select
                  value={expense.currency}
                  onChange={(e) =>
                    setExpense({ ...expense, currency: e.target.value })
                  }
                >
                  <option>JPY</option>
                  <option>TWD</option>
                  <option>USD</option>
                </select>,
              )}
              {field(
                "付款人",
                <input
                  value={expense.payer}
                  onChange={(e) =>
                    setExpense({ ...expense, payer: e.target.value })
                  }
                />,
              )}
              {field(
                "所屬群組",
                <select
                  value={expense.group_id}
                  onChange={(e) =>
                    setExpense({ ...expense, group_id: e.target.value })
                  }
                >
                  <option value="group-one">第一組</option>
                  <option value="group-two">第二組</option>
                </select>,
              )}
              {field(
                "付款狀態",
                <select
                  value={expense.paid ? "paid" : "unpaid"}
                  onChange={(e) =>
                    setExpense({ ...expense, paid: e.target.value === "paid" })
                  }
                >
                  <option value="paid">已付款</option>
                  <option value="unpaid">未付款／預計</option>
                </select>,
              )}
            </div>
            <button className="primary" disabled={busy}>
              <Plus size={16} /> 儲存花費
            </button>
          </form>
          <div className="listhead">
            <h3>花費明細</h3>
            <b>{expenses.length} 筆</b>
          </div>
          {expenses.length ? (
            expenses.map((r) => (
              <div className="listrow" key={r.id}>
                <div>
                  <b>{r.data.item}</b>
                  <small>
                    {r.data.date} · {r.data.category} · {r.data.payer} ·{" "}
                    {r.data.group_id === "group-one" ? "第一組" : "第二組"}
                  </small>
                </div>
                <div className="rowend">
                  <b>
                    {r.data.currency} {Number(r.data.amount).toLocaleString()}
                  </b>
                  <small>{r.data.paid ? "已付款" : "未付款"}</small>
                  <button
                    className="iconbtn"
                    onClick={() => remove(r.id)}
                    aria-label="刪除"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="empty">
              還沒有記帳資料，從上方新增第一筆花費吧。
            </div>
          )}
        </section>
      )}
      {tab === "packing" && (
        <section className="content">
          <div className="section-heading">
            <div>
              <span className="kicker">05 / PACKING LIST</span>
              <h2>行李準備</h2>
            </div>
            <span className="tag">冬季日本自由行</span>
          </div>
          <div className="formgrid" style={{ maxWidth: 360, marginBottom: 14 }}>
            {field(
              "管理哪一組的行李",
              <select
                value={packGroup}
                onChange={(e) => setPackGroup(e.target.value)}
              >
                <option value="group-one">第一組・2 位成人</option>
                <option value="group-two">第二組・2 成人＋1 位幼兒</option>
              </select>,
            )}
          </div>
          <form
            className="addline"
            onSubmit={(e) => {
              e.preventDefault();
              if (packText.trim())
                save("packing", {
                  label: packText.trim(),
                  category: packCategory,
                  done: false,
                  group_id: packGroup,
                });
              setPackText("");
            }}
          >
            <input
              value={packText}
              onChange={(e) => setPackText(e.target.value)}
              placeholder="新增行李項目…"
            />
            <select
              value={packCategory}
              onChange={(e) => setPackCategory(e.target.value)}
            >
              {[
                "重要文件",
                "3C用品",
                "衣物",
                "盥洗用品",
                "健康用品",
                "日用品",
                "兒童用品",
                "自駕用品",
                "個人用品",
              ].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
            <button className="primary">
              <Plus size={16} /> 新增
            </button>
          </form>
          <div className="packinglist">
            {initialPacking
              .filter(
                (p) =>
                  p.groups === "both" ||
                  (packGroup === "group-two"
                    ? p.groups === "two"
                    : p.groups === "one"),
              )
              .filter(
                (p) =>
                  !rows.some(
                    (r) =>
                      r.type === "packing" &&
                      r.group_id === packGroup &&
                      r.data.base_key === p.key &&
                      r.data.removed,
                  ),
              )
              .map((p) => {
                const saved = rows.find(
                  (r) =>
                    r.type === "packing" &&
                    r.group_id === packGroup &&
                    r.data.base_key === p.key,
                );
                const item = saved?.data || p;
                return (
                  <div className="packrow" key={p.key}>
                    <input
                      type="checkbox"
                      checked={!!item.done}
                      onChange={(e) =>
                        save(
                          "packing",
                          {
                            ...item,
                            base_key: p.key,
                            group_id: packGroup,
                            done: e.target.checked,
                          },
                          saved?.id,
                        )
                      }
                    />
                    <span className={item.done ? "done" : ""}>
                      {item.label}
                    </span>
                    <small>{item.category}</small>
                    <button
                      type="button"
                      className="iconbtn"
                      aria-label="編輯"
                      onClick={() => {
                        const next = window.prompt("修改行李項目", item.label);
                        if (next?.trim())
                          save(
                            "packing",
                            {
                              ...item,
                              base_key: p.key,
                              group_id: packGroup,
                              label: next.trim(),
                            },
                            saved?.id,
                          );
                      }}
                    >
                      ✎
                    </button>
                    <button
                      type="button"
                      className="iconbtn"
                      aria-label="移除此預設項目"
                      onClick={() =>
                        save(
                          "packing",
                          {
                            ...item,
                            base_key: p.key,
                            group_id: packGroup,
                            removed: true,
                          },
                          saved?.id,
                        )
                      }
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                );
              })}
            {rows
              .filter(
                (r) =>
                  r.type === "packing" &&
                  r.group_id === packGroup &&
                  !r.data.base_key,
              )
              .map((r) => (
                <div className="packrow" key={r.id}>
                  <input
                    type="checkbox"
                    checked={!!r.data.done}
                    onChange={(e) =>
                      save(
                        "packing",
                        { ...r.data, done: e.target.checked },
                        r.id,
                      )
                    }
                  />
                  <span className={r.data.done ? "done" : ""}>
                    {r.data.label}
                  </span>
                  <small>{r.data.category}</small>
                  <button
                    type="button"
                    className="iconbtn"
                    aria-label="編輯"
                    onClick={() => {
                      const next = window.prompt("修改行李項目", r.data.label);
                      if (next?.trim())
                        save(
                          "packing",
                          { ...r.data, label: next.trim() },
                          r.id,
                        );
                    }}
                  >
                    ✎
                  </button>
                  <button
                    type="button"
                    className="iconbtn"
                    aria-label="刪除"
                    onClick={() => remove(r.id)}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
          </div>
          <p className="hint">
            清單依冬季日本旅遊常見提醒整理，並加入自駕與 2
            歲幼兒用品。請依航空公司最新規定確認行動電源、藥品及特殊用品的攜帶方式；暖暖包也請確認航空公司規範。勾選、修改及刪除狀態會同步給同組旅伴。
          </p>
        </section>
      )}
      {tab === "checkins" && (
        <section className="content">
          <div className="section-heading">
            <div>
              <span className="kicker">06 / PLACES & FOOD CHECKLIST</span>
              <h2>必拍景點＆美食</h2>
            </div>
            <span className="tag">打卡清單</span>
          </div>
          <form
            className="addline"
            onSubmit={(e) => {
              e.preventDefault();
              if (checkText.trim())
                save("checkin", {
                  title: checkText.trim(),
                  done: false,
                  group_id: checkinGroup,
                });
              setCheckText("");
            }}
          >
            <input
              value={checkText}
              onChange={(e) => setCheckText(e.target.value)}
              placeholder="新增想打卡的景點或美食…"
            />
            <select
              value={checkinGroup}
              onChange={(e) => setCheckinGroup(e.target.value)}
            >
              <option value="group-one">第一組</option>
              <option value="group-two">第二組</option>
            </select>
            <button className="primary">
              <Plus size={16} /> 新增
            </button>
          </form>
          <div className="checkin-groups">
            <h3>行程景點與美食</h3>
            <div className="grid two">
              {checkinPlaces
                .filter(
                  (p) =>
                    p.group === "both" ||
                    p.group === checkinGroup.replace("group-", ""),
                )
                .map((p) => {
                  const saved = rows.find(
                    (r) =>
                      r.type === "checkin" &&
                      r.group_id === checkinGroup &&
                      r.data.base_key === p.key,
                  );
                  const done = !!saved?.data.done;
                  return (
                    <label className="checkcard checkcard-action" key={p.key}>
                      <input
                        type="checkbox"
                        checked={done}
                        onChange={(e) =>
                          save(
                            "checkin",
                            {
                              title: p.title,
                              base_key: p.key,
                              done: e.target.checked,
                              group_id: checkinGroup,
                            },
                            saved?.id,
                          )
                        }
                      />
                      <div className="check-placeholder">{p.emoji}</div>
                      <div>
                        <b>{p.title}</b>
                        <small>{done ? "已完成打卡" : "待打卡"}</small>
                      </div>
                    </label>
                  );
                })}
            </div>
          </div>
          {rows
            .filter(
              (r) =>
                r.type === "checkin" &&
                r.group_id === checkinGroup &&
                !r.data.base_key,
            )
            .map((r) => (
              <div className="listrow" key={r.id}>
                <label className="check-custom">
                  <input
                    type="checkbox"
                    checked={!!r.data.done}
                    onChange={(e) =>
                      save(
                        "checkin",
                        { ...r.data, done: e.target.checked },
                        r.id,
                      )
                    }
                  />
                  <b className={r.data.done ? "done" : ""}>{r.data.title}</b>
                </label>
                <button
                  className="iconbtn"
                  onClick={() => remove(r.id)}
                  aria-label="刪除"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          <p className="hint">
            此頁僅保存景點／美食名稱及打卡狀態，不上傳照片、不使用相簿或照片儲存空間。勾選狀態會同步給同組旅伴。
          </p>
        </section>
      )}

      <footer>
        <span>✿ 福岡冬日旅行手帖</span>
        <span>Made for our little journey · 2027</span>
      </footer>
    </main>
  );
}
