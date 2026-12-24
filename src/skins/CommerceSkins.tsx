import {
  BadgePercent,
  ChevronLeft,
  ChevronRight,
  Home,
  MessageCircle,
  MoreHorizontal,
  Receipt,
  Search,
  ShoppingBag,
  ShoppingCart,
  Star,
  Store,
  Ticket,
  Truck,
  Utensils,
  UserRound,
  Wallet,
  Zap,
} from "lucide-react";
import { useState } from "react";
import {
  Empty,
  Header,
  Media,
  meta,
  SearchBox,
  Tabs,
  useContent,
  type Props,
} from "./shared";
export function AlipaySkin(p: Props) {
  const { tab, setTab, q, setQ, items } = useContent(p, "账单");
  const list =
    tab === "卡包"
      ? items.filter((i) => i.folder === "卡包" || i.folder === "票券")
      : items.filter((i) => !["卡包", "票券"].includes(i.folder));
  return (
    <div className="catalog-skin alipay-ui">
      <Header p={p} />
      <div className="alipay-blue">
        <h2>{tab}</h2>
        <div>
          <button onClick={() => setTab("账单")}>
            <Receipt size={28} />
            账单
          </button>
          <button onClick={() => setTab("卡包")}>
            <Ticket size={28} />
            卡包
          </button>
        </div>
        <small>作品内的虚构支付记录</small>
      </div>
      <div className="catalog-scroll">
        <SearchBox value={q} set={setQ} />
        {list.map((i) =>
          tab === "卡包" ? (
            <button
              className="alipay-ticket"
              key={i.id}
              onClick={() => p.onItem(i)}
            >
              <Ticket size={23} />
              <div>
                <strong>{i.title}</strong>
                <p>{i.body}</p>
                <small>{i.time}</small>
              </div>
            </button>
          ) : (
            <button
              className="alipay-bill"
              key={i.id}
              onClick={() => p.onItem(i)}
            >
              <Wallet size={27} />
              <div>
                <strong>{i.title}</strong>
                <small>
                  {meta(i, "merchant", i.sender)} · {i.time.slice(5, 16)}
                </small>
              </div>
              <span>
                <strong>{meta(i, "amount", "—")}</strong>
                <small>{meta(i, "status", "账单记录")}</small>
              </span>
            </button>
          ),
        )}
        <Empty items={list} />
      </div>
      <Tabs
        tabs={["账单", "卡包"]}
        value={tab}
        set={setTab}
        icons={[<Receipt />, <Ticket />]}
      />
    </div>
  );
}
export function TaobaoSkin(p: Props) {
  const { tab, setTab, q, setQ, items } = useContent(p, "商品");
  const [status, setStatus] = useState("全部");
  const list = items
    .filter((i) =>
      tab === "商品"
        ? i.folder !== "订单" && i.folder !== "物流"
        : i.folder === tab,
    )
    .filter((i) => status === "全部" || meta(i, "status") === status);
  return (
    <div className="catalog-skin taobao-ui">
      <Header p={p} />
      <div className="taobao-search">
        <SearchBox value={q} set={setQ} placeholder="搜索商品或订单" />
      </div>
      <div className="catalog-scroll">
        {tab === "商品" ? (
          <div className="taobao-products">
            {list.map((i) => (
              <button key={i.id} onClick={() => p.onItem(i)}>
                <Media item={i} />
                <strong>{i.title}</strong>
                <p>
                  ¥ <b>{meta(i, "price", "—")}</b>
                </p>
                <small>{i.sender}</small>
              </button>
            ))}
          </div>
        ) : (
          <>
            <div className="taobao-status">
              {["全部", "待付款", "待发货", "待收货", "已完成"].map((s) => (
                <button
                  className={s === status ? "selected" : ""}
                  key={s}
                  onClick={() => setStatus(s)}
                >
                  {s}
                </button>
              ))}
            </div>
            {list.map((i) => (
              <button
                className="taobao-order"
                key={i.id}
                onClick={() => p.onItem(i)}
              >
                <div>
                  <ShoppingBag size={16} />
                  <strong>{i.sender}</strong>
                  <small>{meta(i, "status", "订单记录")}</small>
                </div>
                <section>
                  <Media item={i} />
                  <span>
                    <strong>{i.title}</strong>
                    <p>
                      {tab === "物流" ? meta(i, "tracking", i.body) : i.body}
                    </p>
                    <b>¥ {meta(i, "price", "—")}</b>
                  </span>
                </section>
                <footer>{meta(i, "number", i.time)}</footer>
              </button>
            ))}
          </>
        )}
        <Empty items={list} />
      </div>
      <Tabs
        tabs={["商品", "订单", "物流"]}
        value={tab}
        set={(t) => {
          setTab(t);
          setStatus("全部");
        }}
        icons={[<Home />, <ShoppingBag />, <Truck />]}
      />
    </div>
  );
}
type DeliveryMerchant = {
  id: string;
  name: string;
  emoji: string;
  tone: string;
  sales: string;
  kitchen: string;
  starting: string;
  fee: string;
  distance: string;
  eta: string;
  rating: string;
  note: string;
  coupons: string[];
  ad?: boolean;
};

const deliveryMerchants: DeliveryMerchant[] = [
  {
    id: "cold-noodles",
    name: "猫猫爱吃烤冷面·火鸡面·炸串",
    emoji: "🍢",
    tone: "warm",
    sales: "月售4000+",
    kitchen: "明厨亮灶",
    starting: "35",
    fee: "5.9",
    distance: "3.5km",
    eta: "23分钟",
    rating: "4.6",
    note: "刚刚有用户看过 · 最近30分钟34人看过",
    coupons: ["满28减10", "满38减12", "学生减0.1"],
  },
  {
    id: "haidilao-rice",
    name: "海底捞·拌饭（北京望京万象店）",
    emoji: "🍚",
    tone: "rice",
    sales: "月售1000+",
    kitchen: "无堂食·无明厨亮灶",
    starting: "20",
    fee: "1.9",
    distance: "2.7km",
    eta: "22分钟",
    rating: "4.7",
    note: "招牌烤牛肉拌饭 · 黑鸭味很好吃啊！",
    coupons: ["满20减8.5", "满28减11.5"],
  },
  {
    id: "kfc-ad",
    name: "肯德基铁板鱿鱼鸡腿堡",
    emoji: "🍔",
    tone: "red",
    ad: true,
    sales: "跨年鱿鱼派对吃鱿鱼堡",
    kitchen: "风味浓郁，过瘾满足",
    starting: "41.9",
    fee: "0",
    distance: "",
    eta: "",
    rating: "",
    note: "神抢手5件套41.9元起",
    coupons: [],
  },
  {
    id: "sushi",
    name: "臻品和牛·sushi食堂（望京店）",
    emoji: "🍣",
    tone: "sushi",
    sales: "月售900+",
    kitchen: "明厨亮灶",
    starting: "30",
    fee: "0",
    distance: "2.9km",
    eta: "38分钟",
    rating: "4.8",
    note: "最近24小时277人看过",
    coupons: ["满28减11", "满38减13", "新客减2"],
  },
  {
    id: "hotpot",
    name: "海底捞下饭火锅菜（望京万象店）",
    emoji: "🍲",
    tone: "hotpot",
    sales: "月售3000+",
    kitchen: "无堂食·无明厨亮灶",
    starting: "15",
    fee: "0",
    distance: "2.7km",
    eta: "22分钟",
    rating: "4.8",
    note: "招牌锅底 · 今日人气好店",
    coupons: ["满20减8", "满28减11"],
  },
  {
    id: "wei-noodles",
    name: "魏家凉皮（旺角广场店）",
    emoji: "🥙",
    tone: "green",
    sales: "月售7000+",
    kitchen: "堂食店·无明厨亮灶",
    starting: "25",
    fee: "3.7",
    distance: "1.4km",
    eta: "20分钟",
    rating: "4.6",
    note: "朝阳区三鲜米线排行榜第1名",
    coupons: ["满28减10", "满38减12"],
  },
  {
    id: "banjiang",
    name: "拌将麻辣拌·麻辣烫（望京西店）",
    emoji: "🥘",
    tone: "spicy",
    sales: "月售3000+",
    kitchen: "堂食店·明厨亮灶",
    starting: "20",
    fee: "1.3",
    distance: "891m",
    eta: "20分钟",
    rating: "4.9",
    note: "近期96人好评 · 最近24小时685人看过",
    coupons: ["满28减11", "满38减14", "新客减1"],
  },
  {
    id: "fried-chicken",
    name: "临榆炸鸡腿（阜通地铁站店）",
    emoji: "🍗",
    tone: "chicken",
    sales: "月售4000+",
    kitchen: "无明厨亮灶",
    starting: "20",
    fee: "1.7",
    distance: "2.0km",
    eta: "20分钟",
    rating: "4.8",
    note: "望京炸鸡炸物商家排行榜第1名",
    coupons: ["满28减11", "满38减13", "收藏领2元券"],
  },
  {
    id: "tea",
    name: "沪上阿姨·精选茶饮（东湖渠店）",
    emoji: "🧋",
    tone: "tea",
    sales: "月售2000+",
    kitchen: "无堂食·无明厨亮灶",
    starting: "22",
    fee: "0",
    distance: "2.4km",
    eta: "20分钟",
    rating: "4.4",
    note: "精选好店 · 大众点评高分店铺",
    coupons: ["满28减8", "收藏领8折券"],
  },
];

const teaYanseLogo = "data:image/webp;base64,UklGRugEAABXRUJQVlA4INwEAADwGACdASpgAGAAPp0+m0mloyIhK5J94LATiWZpZVYlLoVDME9Umi0MjxPelv5jKaArS1fD/oOJmY5EczTvJt9V+wQxk29OaXI9459A67cVAeVDcdASbnETPn9XZEBCwOToUXr1YbI9tRZgsdyfqCW5g1T7uh6YiXPS2nt8BrOjPO3x9pquSOCFl1swrAlkqQS00mnBkndBZhbevJ2fZVKjaZhxhYBi6i4blf9QLY06Ajwp9lwE+9133j9Br/JxGEXJJLcJaayVMw+2BB27jgPAAP78yVk8wOQPjw2slotJ8QjooVIAXp9DzNR/X6jdj9pUIElEUMAvv6dHthM7pG2JrFJTWj8ShsejfYbHnf1Z0IcbTdjKmnT9B26irtxwh16GgC+no2ZOmhXgJA0P+d5eUBJ6sdp2wU2Xq47s6BiqHEHlDSTmP3jyXLfJ03JUKY/pJeii2u6ObYM0WvTcu47idSB9zga3AVP9/22gGLB14evgqSfu+179zZGEK9hUaVMvoC3yk8KLlvzLAfC0qNW8d8HoeUGcB12p95ewbKabVLV1Foi77v+bDnKYWGZ1MgIt9lB/9SpMUcITl+8KNYEztfX6Jfs2bdKyMzqfhlOk5MHR94IU3oTzjeAFmR6P4n6vIJJkkUKkSldTawKWa69z+XRcYr8MmtOGEiHYYpx1EvTVmBGf8j5NsFSFPrTBPQkwzNj94zcv+DWTLreZ2xScqSy5x49ASj/7tLc/mMcQiDCOlfptIBaMXRFgQwh5Q/vzqLEljvdCOj687F/FIEs89peQH/hSrsE7mV4xwowOKeO+pAoFXxmzv3yxGwa2sBxqwCe0ckpZNJWhpjkuTJii5Iued9u70WSgH/zK2r4TtE2Sc/ANIb326A+EAUmFSXBgkw2TrmxcR2UeGmwJkFJ0lrk7Wa5yhOM5pgwyZShV93lEFUmLiZLKsgAknm2bTzSx+NCuKCdfE0dkqoNX0yN0r2P9QAjbi+dM3/owZ6d4/DxZGuspId0nLNlK2uP0qi4FS+SWYAcfHqss9ZsCqZPA4s3vmIhBZ4IsnkcsJmnULTZ+fZ4aCRR9aqifAbdbft0izxg69hkGDtXLDElCYKAQz+FsgYLr2WWcGoqswEw7UbbZ6OnQJwhTx7XuSsyrRR+Jb1k91vl/1EZRyB0x637b7I8FyDw8F6xezg1n9g3YZTbXc03na7AP/bRNxWuXFB3CsIgMLSSCQvOkNqSlZ+aVGk6UvAlWKqmc/1o1w2ZYuhVC+aei9eVy7TjIyNvAvEbs457BLauk3upzXTSnoZUQxK9FwVuZYF+S23bd0v8eMdZcgE9Dx1O9iBOiWas6mJYH2yAkyzXw1FUI93iSdAF36vjoN1rt15Xm3FbgOw8R2+2O5h+uPPHLRfAscorzPrYh2Nr6umazZgO3m0Owu8oUHLfH6mr6ytUel+7RQEIZerTkicOXTVHNmBVx506vahgcxvCN+fvvyApiXTgZl0TfoPdN6/AqeW3C0Bdg+PtuKbaE604tZv/K+Ycz3J8yQETI67D7UgsVDk811k8QpjtO01KJJuJWq6AN6zw+O7jC7aXeDWCWCHMHCsdSj/mS5aoZ543jw/kqqPqR9/Y+vnEXiwW8EO/xcTceZfNn65u8TRhrxNITgyM4QwjUAA==";
const teaOneTeaTwoFood = "data:image/webp;base64,UklGRv4QAABXRUJQVlA4IPIQAACwUQCdASq0ALQAPp1EnUqlo6KkqFPsULATiWM7TAkCWfxrka7PUUHoAdMpX1P6vwp8vnzDQAzZ2l/aH+L59d+/yv1C3rfLL0C/d37p4DGrvFT+MrQN/Snqwf7Hmu+wS12clDs+lTKfwkxClelLHgo96Qs1bUm400ecLma0z+uFAs6ebo9FSNX/WQlq6/gWzZl154/SmCoO6Tlg8P23RKHheewDKwlJI5S6Lag+hQ1cZRqXeQpz0i6EjSxbZNzEpzj1jl6PPxrLiPWj5TPtj8Wb61UxzR3k5eiP9VHdBaybkIaKuh98wsx3w9Kf+2V5P13QcUxwvJ5yaiUfgTxUOISROHvdR6VvgOzi0bLKZCB3FCVUWcle2pxidz0ooF8KBxzzkE/R7SPt7UgBxUzDGeruEHf2VUSUou58ep7M1mZxvrvoof+blbPvmuXG3zMTJfBsI+Gv0O84ofWERFb2aR44a+9lmT1D9QpFQH7fi/ns8diMcqg1ESSCiOy/n/EaE/UKpxA/nbWpuN85J/te7FO3ABSzpNisLDD/xnAwI6ZV1xRhTLP1M/PEHQEkG+ZMHfTZArk4y6Z0CKsqyrU8rrm/pZOr1vHiMMAvUkaIiN8gvYOza/Q6v7DjWXzutywstWOzPgQYtJVauXxfUIvSN0c7gvuoW3uAVF1cikL1f8v5DsaErBK9Hvrrx/59+ESxKhP+V/Nv/936Sn13MCMIhE9V4JzkP0Q9NAbaBqUOn0JqzKzsEeEWHFI+vD8tR1OxZRjp5BRwA5zC9mG3Q7KZ918r53sch02tmMWuaMzr0lZgOy2bppWVtQeF3S0PDRxgKyLkwInTM5G+3MojdpWY6wy8I9HeZIlMWCRhb8T85LgzJbM4Xv056AD+/feSJqtx+40/uS/hR4Lahm8JgNU8fit/3+vm5ONQgTC9ySutv0gfG2zzp6urvc0tyuw92p0YfTWIyVT5gxZH/8Up3/CW6h+vughtdIq65u/zoHGfJC8vYwtBeCTiG4e1wJunjr9Mu7bjFDDL6rNCTIPZP4f8Za2p+UIad73cP1sx7fGhv9LW12zHCeYvHh+XV5pX/sG7UAPHZ4tHn+87FuHk4P/d7arjPwGZoc0I2E31/7bE1kTBvIHl1T/y+oL/4ILl0RqXBXrDtu5POeHElT4HO9WdK4BeIKczUThyuynvh+ZfLTiTvLejvepqjEX8h5Xt/bqc74yeXALpIeQSPnRcN6rMT0uBSWWPVFoQiZ6Zf7di2fEAkqvalAvs7cxH+lpDaaV90ZYs7EQuSHnHBUmzg6XraX8McGtwo+fktpX20VMI+HvBVkNyGOxJQj66oVJfa8q3dVcrjRf/pcDWpP6+CmpZR6lzeJwL8YqRtDzDucViFbiWJ8y57FrCkuqVGXk0/z2lZA8d9oxWE+aGUPPz5we9ua7CmiXACMrAKXQ7E8qZVop9mZ79DIzlqI+uH5H2OdT5vJyPuuyktMBXif3jkyRF1Zm9PKd4lMFJBX6lMEhfCW+zoJfSu5Sh+4nWffm55o6HBNQH3leuE+h7D+Wb7penMLLHcfCEoIcgQrOrVgKK3/gipGKn4RVq69BtJss9LueDn3fVDXLZoT/lQodZd+3BYfsB0/7Hksi2OuVYbBG+k8jhbZc29Sk0KIh2VYyULy398f0erd/M46LhWirkZsL3bLj9y/x7r3iRm9sOYyUSU2Gr0FvgHYJTZLbaywEat8BQDtfxwnDS2+Ix+mMG1sCIAASE4QC2BgYvR+Yl5zk04ltvLLjrtiJ4301Fbj0JloLF0eqh73fsmetoN7tO2ZKEtWkMmF9jgHMfo3F1wgVG75Olg+p/cNKm07HVq4D3WownC1NMpt33EBB5T1I4YHpGh1SFu2Ttg2KDywMCBs8Dtj4MUTTnBNAlYqzV9AIIdlwMUR33Z0tbmtT/WacceVZb/7WHYOxbmFEqyISokBwo2yD77x9geketTc8aSkuhgFx/2vHdK1fbR1S9gyqs3Qa54eK178J5XTLHJ2JNhUgl+GO6CNa5edGyUFDXDQdDGHFSFsXjKH/NL8eTdgqWpA3QGnTb2wPD/hgBDbM36cvaDSiAyJ2ArQgeOmw9xdQBod6+sIX+vdvQzpS/kF6HKl/I/5EH2w/Dx7wpifm1k2BpM2lvlHeYWTOtGmJjgovDjCHp5rqTf31fNnGSrCz8ABD/pcq7F0Q41BFu2+RUDUvZqGm0RYZhfZr23Bf2Sr74O9JUV+280rLWWJWRvseAyHIGSEJCSExzVJQRXWBBQh4Cpw5cxwItliwMpRX5YFspAfN0zj6MwG3zLuv40YfRaQwfLtiNF1uhAB5PoFOcqHqlbj602Epih3lGNra82DDh1lONi2imckX5i5vAb7fKqadqFbW3h5qmH4CIa8xrJJIYza9ouV9ixC0NQXnoqI/NEXDIytXLEZRJZ8vXIUephWCfVae9Z6aKzlYVpYOO8W1448hDCU62dBazF0OdkpPwCjQXd+bG4oAVuLe2p3fWvC+sGG4UEDf46aWacmMbuGr5K33DQKgVc6Z0cZ4s2aUNvFk9lRZn7RGcW84RmB2Syhltgmn7Peqo2noDRazCQ3/GbrC3KNCFxrZ9tmBHGRvXQS7RR5eNTr1hHVyqbGjqZVFiimgnAJ9yecRP8l2/NXWcTDS8Qev2y8ma5TXhQt1L7BG2h+oKa8hPdNnysd4pEU4AWaj3vWq+A/AiW/fViyvbu1mpmXEqxjsgXEFkPH3ZAhuqg8cLoGQ88dh/H2tFgiryq/pw/Uc11m/Fg3gBphT35gbrGAf17aZYKkcDjsRXhLkPTY0WEZCV+QkPSYb99QAGHFecXinrieoykk5tS4LW0TLCWF9tIBxVRA9J0Lyr5RXMZgtAV+W8HTmFfwAmlSp7dmeC0J2QaOVsojezlG2+yy3DqhGMnGUqb0SDqgwjpJBALx4EKdFSh/T8IZwn9LpjzB6gt40fwadwvfwfSFmR4Bs6c3KqdLkcDEbv0Qu77N+v84jMpOiyCTOUbnNa6Oeegz1Vo9uNKSmQlfTQq4ux7xkGzoldpVFK8m2CpxoaI0ofCnYJx7R0K/wM8cuW72hiXlDXwTMEv9vFBE4fe/eF7IA2uCrPNrCYV3ApIl1+ONvTlhkmtYpi+rufFU8EyL9fJ0YJy9zLi3b/TZh/y0+JwW/it3xArY0wfldn/z6MGMLP53xBgOyjCSJpd/piH4Yx/C00Dv/B+4AL7x+rC1nB6lnmQWpl361ixdZOQOMgfX+DRf95AC9/3UZf+3QGdPBV89JFxr246D+MnyHrKjC9CtMmeSeZdj2O4MrWFJZxn08W+0i9DMnEGIqe8qvSfmY4wSRGqyd13ihgUgTYCIGvFts5upd07Usdb+vcAsutn+5droI/xPIFVSvoeFbzFaLyhOnBoBIp/quyv1/z6M6ph5dF9jy+wXGlsa987l0nCIeKYcFXYryfI9n7EYlVhOry5nvlwonvgjeNKNOt3vDaRVN5+9gb2UUM+HcjGlbSlxoJBjiWXXQgeqAHxMIunwYAL7uex8SasrGQVRMT8tcO3MRlhsYtj5wEmgc7CxzWiuYQtJ6Zrus/1njB4jag4AvvROI7MrWAXP4QK8k8Kwt9GPIMgb7oR0zedRwNYKciIxpMbjW+vODnFIHx25oM5K0YC0PYL3isSGTQuRat8+MlJzuCfoDx1IUXIPFv5U2fCDgkr5cof/Dz9Jal8YMdcgl6g1+bgSUQ/XchSuwNZ4ocS5mXOgB5C7+W5sTrCBc+fp44zTI/adilIO3a8Mg9aodAXXv3A5cUw5MhCNOejEyDvRvcO+bgPR9cFVaaqGvXQDgnzFspxo62Xfeh0XRKx711oNv8Y/NNyqLafHggfrfTme4x+C+OPpUUp6CaTVdhGuxa/jWv64Wk7L/yBkiYL0kXCyS2jIhTIkk7Akn5czFNgx789wnlhR3z72LwSqytxP9EsM8jlVhhFoLG7napOtV4bZabtxispLuugYaS4eiNfIrt3t/jC8P1fCR6eaP6XdvtFysMf0KS4m39+A7k/A1kDyaC5vWvuU1Mz4whc0IBYG6CPSYWM75IJYVLT4F8WyMRPTc2tQVosW5In5uXulElBfePtyz9TojoFTKG2zt2H75uZGKCbUwwrWFuMdNyOgs8tg+8oXBwexTm44Cpuzay1pNi/nauG0e4ZU5Pd7OFG+GFzDxjRH0bm3i40Lpsa4DoOzJB7qRGuPBUKn9jkrd8zHM5CseVYdg6xY+3CuIS7iEm8/na8BocgvYouvM5EW3+P7Kt2fCxXE5bya/faMc/x2ZvlVOfSXtMcTnJfQg0uBcUo7exnB1pNSKtpq64pqmNthWKRzXd2dWYEupsZqAVS02ZAO3x1pERd6PEFH21mymiteI35NFH/ZXx5w6eAwMWTyhE/w1SWrAdfT3//ByAc9Zu251psqfQ1eAWK7tmzv7X1mJH122cHQYnsJVUBX9bOkht7Ua/cC3OkecaqeGB9Z7AYUTRt7qOZiZhucIYZhkXIdNNWWqQbLG0/gBM2rruKB5UNvRmgrK93t0R5nsu7lyBspGb9X6v2HmUUvrTmXEgwNzTqnrSUgQ7R0itXkLGox7fOp6PldPXJHuRWubtHJENDh9L/ww8q6GQ7XlPY0K+QAITj2ZXZlHqyBovu0z3xwK5GH8EWMSOAjoRWxOpjRe3Glr8CzYRY3IT4RoeT8l5hduvt2t7FbI250N/e6Sf8Zih6nw/h2Vm0vCpMFy5auzmsBA4Xd1zUXk5tiHVHkt8ECoppcWqRT4R0VzA2kDnO7otIDNzdbkuMzzD/IPFMHTlpu4qF1znOTkxDclblmEqpqnM/DFRTLc5xnZXCpgyVpJrPc/oKJQ8FlPx+MKAIj4HvLXSSPvN6UGATDskc9JA9+1pP4qbt0DEVcl90nAp43LSd8MeEO0BCeridBt3Js/VUUBUvF6wPGApysQxj9gS+6QCh1RmplTP4YJL5O9YHf0HJkW221zmS8I6bULzpuEM6HMjcThqDnGj3p1q6fDPOtI9gJjGS+daOJesEgLXBBxfiQSWAJig2KjuCdj4sY/bIJjvPpzAa2RvjqH8TfH36/T9H7PXWklBX/QvpOZGBxX+p782K0c+2xmRyvyfYblD3TqgEISf0mtP2lzqhdGm5DtBOgj+nBTHsQ17Kj5QWPuEj2k8fcsE94OQK6WHwpSc0E/Zlh3/2g3g1cEYIDeq7hreL3xJin8k2UKD3gTA8a1NN64mM46E2u8ueSZeqF0SLeQuOuseO32jZsUmFcnUfBMQLF9C+QAc4Qgoc4XbWGa3sbyMuCA9AAiuKUnhBGHr1lBbs7XkBxsJy3DxK9t7+/PYnSt2LfM2P90/MjYiqrhaYcoI4XjgUdJtOP56y+Ks4FZl46wFhx4iYCr6oAs+vJ2ssl/08aFyVs2bViGZuVl4Cm4+otg3krWCRungnJ2OWXFZ2755CX/D15++n0JoGUAgaH1TOpoWbK2FZhVdMiZQAdLPdiV7ZZOLpJWtLJyZ7Y9FJCids2D/l1JHjOKS026xuRYhUX2i5FtcmgLNGf/FJmI0ik3WZstQbfBgXHo2ghIUVZA7HWZl7UkazWtQN/wkU6v+gqg4EXXXwgbEwYWYVveV0pbYVi3bDFVai+MlT02R/bfB6CFtIAHHc2lIkwCmwYMZFjLLRvNfh8je2Mtj316XicBSi+fCGxN6TnJCtFWcwDL43q+NJbyvvhV0H//wb1NTYFsT04ptV2B1N6Eih6fINKeNUyD6i68RUlR8AAA==";

type DemoOrder = {
  id: string;
  merchant: string;
  logo: string;
  logoImage?: string;
  tone: string;
  status: string;
  outOfRange?: boolean;
  products: { name: string; emoji: string; tone: string; image?: string }[];
  price: string;
  quantity: number;
  nearby: string;
};

const demoOrders: DemoOrder[] = [
  {
    id: "order-001",
    merchant: "茶颜悦色·柠檬奶咖啡（重庆长嘉汇店）",
    logo: "茶",
    logoImage: teaYanseLogo,
    tone: "tea",
    status: "已完成",
    outOfRange: true,
    products: [
      { name: "一键起送·一茶两食", emoji: "🧋", tone: "tea", image: teaOneTeaTwoFood },
    ],
    price: "19.9",
    quantity: 1,
    nearby: "附近奶茶",
  },
  {
    id: "order-002",
    merchant: "海底捞·拌饭（北京望京万象店）",
    logo: "捞",
    tone: "red",
    status: "已完成",
    products: [
      { name: "招牌烤牛肉拌饭双人套餐", emoji: "🍚", tone: "spicy" },
    ],
    price: "88",
    quantity: 1,
    nearby: "附近拌饭",
  },
  {
    id: "order-003",
    merchant: "臻品和牛·sushi食堂（望京店）",
    logo: "寿",
    tone: "yellow",
    status: "已完成",
    products: [
      { name: "和牛寿司精选拼盘套餐", emoji: "🍣", tone: "mango" },
    ],
    price: "96",
    quantity: 1,
    nearby: "附近寿司",
  },
  {
    id: "order-004",
    merchant: "猫猫爱吃烤冷面·火鸡面·炸串",
    logo: "猫",
    tone: "warm",
    status: "已完成",
    products: [
      { name: "烤冷面＋火鸡面＋炸串双人套餐", emoji: "🍢", tone: "hotpot" },
    ],
    price: "68.8",
    quantity: 1,
    nearby: "附近炸串",
  },
  {
    id: "order-005",
    merchant: "海底捞下饭火锅菜（望京万象店）",
    logo: "捞",
    tone: "green",
    status: "已完成",
    products: [
      { name: "招牌火锅菜双人套餐", emoji: "🍲", tone: "noodles" },
    ],
    price: "79.9",
    quantity: 1,
    nearby: "附近火锅",
  },
];

export function DeliverySkin(p: Props) {
  const [query, setQuery] = useState("");
  const [quick, setQuick] = useState("20分钟");
  const [market, setMarket] = useState("附近商家");
  const [tab, setTab] = useState<"delivery" | "orders">("delivery");
  const [orderFilter, setOrderFilter] = useState("全部订单");
  const filtered = deliveryMerchants.filter((shop) =>
    (shop.name + shop.note + shop.kitchen).toLowerCase().includes(query.trim().toLowerCase()),
  );
  const visibleOrders = demoOrders.filter((order) => {
    if (orderFilter === "待评价") return order.status === "待评价";
    if (orderFilter === "退款/售后") return order.status.includes("退款");
    return true;
  });

  return (
    <div className="catalog-skin delivery-ui" data-tab={tab}>
      {tab === "delivery" ? (
        <>
          <header className="delivery-searchbar">
            <button className="delivery-back" aria-label="返回桌面" onClick={p.onBack}>
              <ChevronLeft size={25} />
            </button>
            <div className="delivery-searchbox">
              <Search size={17} />
              <input
                aria-label="搜索附近商家"
                placeholder="搜索附近美食、商家"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
              {query && (
                <button
                  type="button"
                  className="delivery-clear"
                  aria-label="清除搜索"
                  onClick={() => setQuery("")}
                >
                  ×
                </button>
              )}
              <button type="button" className="delivery-search-submit" onClick={() => setQuery(query.trim())}>
                搜索
              </button>
            </div>
          </header>

          <div className="delivery-scroll">
            <div className="delivery-fast-strip">
              <span className="delivery-fast-label"><Zap size={13} fill="currentColor" /> 极速送达</span>
              <span>这些商家 <b>20分钟</b> 送达</span>
              <span className="delivery-fast-action">马上点 <ChevronLeft size={13} /></span>
            </div>

            <div className="delivery-market-switch">
              <button
                className={market === "附近商家" ? "selected" : ""}
                onClick={() => setMarket("附近商家")}
              >
                附近商家
              </button>
              <button
                className={market === "特价外卖" ? "selected" : ""}
                onClick={() => setMarket("特价外卖")}
              >
                特价外卖
              </button>
              <span className="delivery-one-tap"><BadgePercent size={13} /> 一键下单</span>
            </div>

            <div className="delivery-quick-filters">
              {["20分钟", "必点榜", "堂食店", "神券商家", "品质优选"].map((label) => (
                <button
                  key={label}
                  className={quick === label ? "selected" : ""}
                  onClick={() => setQuick(label)}
                >
                  {label === "必点榜" && <Star size={12} fill="currentColor" />}
                  {label === "神券商家" && <Ticket size={12} />}
                  {label}
                </button>
              ))}
            </div>

            <div className="delivery-list-heading">
              <strong>{market}</strong>
              <span>综合排序⌄　筛选☷</span>
            </div>

            {filtered.map((shop) =>
              shop.ad ? (
                <article className="delivery-ad-card" key={shop.id}>
                  <div className={"delivery-shop-art " + shop.tone}>
                    <span className="delivery-food-emoji">{shop.emoji}</span>
                    <small>新品上市</small>
                    <b>广告</b>
                  </div>
                  <div className="delivery-ad-copy">
                    <small>品质优选 · 品牌活动</small>
                    <h3>{shop.name}</h3>
                    <p>{shop.sales}</p>
                    <strong>{shop.note}</strong>
                    <span className="delivery-ad-cta">去下单</span>
                  </div>
                </article>
              ) : (
                <article className="delivery-shop-card" key={shop.id}>
                  <div className={"delivery-shop-art " + shop.tone}>
                    <span className="delivery-food-emoji">{shop.emoji}</span>
                    <small>{shop.id === "cold-noodles" ? "爆汁烤冷面" : shop.id === "sushi" ? "品质优选" : "招牌推荐"}</small>
                  </div>
                  <div className="delivery-shop-main">
                    <header>
                      <h3>{shop.name}</h3>
                      <MoreHorizontal size={15} />
                    </header>
                    <div className="delivery-shop-tags">
                      <span>{shop.sales}</span>
                      <span className="delivery-kitchen">{shop.kitchen}</span>
                      <em>美团快送</em>
                    </div>
                    <div className="delivery-shop-price">
                      <span>起送 ¥{shop.starting}</span>
                      <span>{shop.fee === "0" ? "免配送费" : "配送约 ¥" + shop.fee}</span>
                      <small>{shop.distance}　{shop.eta}</small>
                    </div>
                    <div className="delivery-shop-rating">
                      <b>{shop.rating}分</b>
                      <span>{shop.note}</span>
                    </div>
                    <div className="delivery-coupon-row">
                      <strong>神券</strong>
                      {shop.coupons.map((coupon) => <span key={coupon}>{coupon}</span>)}
                    </div>
                  </div>
                </article>
              ),
            )}

            {!filtered.length && (
              <div className="delivery-no-results">
                <Search size={30} />
                <strong>没有找到相关商家</strong>
                <span>试试其他关键词吧</span>
              </div>
            )}
            <div className="delivery-scroll-end">—— 已经到底啦 ——</div>
          </div>

          <div className="delivery-floating-cart" aria-hidden="true">
            <ShoppingCart size={25} />
            <i />
          </div>
        </>
      ) : (
        <section className="orders-page">
          <header className="orders-topbar">
            <span />
            <strong>订单</strong>
            <div className="orders-top-actions" aria-hidden="true">
              <Search size={22} />
              <span className="orders-message-icon">
                <MessageCircle size={22} />
                <i>99+</i>
              </span>
            </div>
          </header>

          <div className="orders-filter-tabs">
            {["全部订单", "待评价", "退款/售后"].map((label) => (
              <button
                key={label}
                className={orderFilter === label ? "selected" : ""}
                onClick={() => setOrderFilter(label)}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="orders-scroll">
            {visibleOrders.map((order) => (
              <article className="orders-card" key={order.id}>
                <header className="orders-merchant-row">
                  <div className={"orders-merchant-logo " + order.tone}>
                    {order.logoImage ? <img src={order.logoImage} alt={order.merchant} /> : <span>{order.logo}</span>}
                  </div>
                  <div className="orders-merchant-info">
                    <strong>{order.merchant}</strong>
                    {order.outOfRange && <small>超出配送范围</small>}
                  </div>
                  <ChevronRight className="orders-chevron" size={20} />
                  <span className={"orders-status " + (order.status === "待评价" ? "review" : order.status === "退款成功" ? "refund" : "")}>
                    {order.status}
                  </span>
                </header>

                <div className={"orders-products " + (order.products.length > 1 ? "multiple" : "")}>
                  <div className="orders-product-list">
                    {order.products.map((product, index) => (
                      <div className="orders-product" key={order.id + "-" + index}>
                        <div className={"orders-product-art " + product.tone}>
                          {product.image ? <img src={product.image} alt={product.name} /> : <span>{product.emoji}</span>}
                        </div>
                        <span className="orders-product-name">{product.name}</span>
                      </div>
                    ))}
                  </div>
                  <div className="orders-price">
                    <strong>¥{order.price}</strong>
                    <small>共 {order.quantity} 件</small>
                  </div>
                </div>

                <footer className="orders-card-footer">
                  <span className="orders-nearby"><Store size={14} /> {order.nearby}</span>
                </footer>
              </article>
            ))}

            {!visibleOrders.length && (
              <div className="orders-empty">
                <Receipt size={34} />
                <strong>暂无相关订单</strong>
                <span>这里暂时还没有订单记录</span>
              </div>
            )}
            <div className="orders-scroll-end">—— 已经到底啦 ——</div>
          </div>
        </section>
      )}

      <nav className="delivery-bottom-tabs" aria-label="外卖和订单导航">
        <button
          type="button"
          className={tab === "delivery" ? "selected" : ""}
          onClick={() => setTab("delivery")}
        >
          <span><Utensils size={20} /></span>
          <small>外卖</small>
        </button>
        <button
          type="button"
          className={tab === "orders" ? "selected" : ""}
          onClick={() => setTab("orders")}
        >
          <span><Receipt size={20} /></span>
          <small>订单</small>
        </button>
      </nav>
    </div>
  );
}
