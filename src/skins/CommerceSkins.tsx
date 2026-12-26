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
const teaOneTeaTwoFood = "data:image/webp;base64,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";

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
    id: "order-002",
    merchant: "海底捞·拌饭（北京望京万象店）",
    logo: "捞",
    tone: "red",
    status: "已完成",
    products: [
      { name: "招牌烤牛肉拌饭·单人餐", emoji: "🍚", tone: "spicy" },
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
      { name: "和牛寿司精选单人拼盘", emoji: "🍣", tone: "mango" },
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
      { name: "烤冷面＋火鸡面＋炸串·单人份", emoji: "🍢", tone: "hotpot" },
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
      { name: "招牌火锅菜·单人餐", emoji: "🍲", tone: "noodles" },
    ],
    price: "79.9",
    quantity: 1,
    nearby: "附近火锅",
  },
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
