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
