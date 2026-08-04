"use client";

import { type FormEvent, useEffect, useMemo, useState } from "react";
import { siteApi } from "./site-api";

type ServiceMode = "topup" | "rental" | "register";
type HubCategory = "ai" | "media";

const hubServices: Record<
  HubCategory,
  Array<{ name: string; code: string; detail: string; tone: string }>
> = {
  ai: [
    { name: "ChatGPT", code: "GPT", detail: "会员订阅与账号服务", tone: "green" },
    { name: "Gemini", code: "GEM", detail: "Google AI 服务", tone: "blue" },
    { name: "Claude", code: "CLD", detail: "Pro 与项目账号", tone: "orange" },
    { name: "Perplexity", code: "PPX", detail: "Pro 搜索服务", tone: "violet" },
    { name: "Grok", code: "GRK", detail: "Premium AI 服务", tone: "white" },
  ],
  media: [
    { name: "Facebook", code: "FB", detail: "主页与广告账号", tone: "blue" },
    { name: "WhatsApp", code: "WA", detail: "个人与商业账号", tone: "green" },
    { name: "X", code: "X", detail: "创作者与品牌账号", tone: "white" },
    { name: "TikTok", code: "TT", detail: "短视频媒体账号", tone: "violet" },
    { name: "YouTube", code: "YT", detail: "频道与创作者账号", tone: "orange" },
  ],
};

const tickerPlatforms = [
  "ChatGPT",
  "Gemini",
  "Claude",
  "Perplexity",
  "Grok",
  "Gmail",
  "Facebook",
  "WhatsApp",
  "Instagram",
  "TikTok",
  "YouTube",
  "X",
];

const modes: Array<{
  id: ServiceMode;
  index: string;
  label: string;
  title: string;
  description: string;
}> = [
  {
    id: "topup",
    index: "01",
    label: "会员充值",
    title: "AI 会员订阅",
    description: "ChatGPT、Gemini、Claude 等主流 AI 产品，按月或按需开通。",
  },
  {
    id: "rental",
    index: "02",
    label: "账号租用",
    title: "即取即用账号",
    description: "短期项目、功能体验或团队协作，灵活选择使用周期。",
  },
  {
    id: "register",
    index: "03",
    label: "账号注册",
    title: "全球账号助手",
    description: "Gmail 与自媒体账号注册引导，关键验证由用户本人完成。",
  },
];

const offers: Record<
  ServiceMode,
  Array<{
    name: string;
    tag: string;
    price: string;
    unit: string;
    detail: string;
    accent: string;
  }>
> = {
  topup: [
    {
      name: "ChatGPT Plus",
      tag: "热门",
      price: "¥ 168",
      unit: "/ 月起",
      detail: "官方订阅 · 到期提醒 · 售后协助",
      accent: "GPT",
    },
    {
      name: "Gemini Advanced",
      tag: "推荐",
      price: "¥ 158",
      unit: "/ 月起",
      detail: "Google AI Pro · 订阅状态可查",
      accent: "GEM",
    },
    {
      name: "Claude Pro",
      tag: "稳定",
      price: "¥ 178",
      unit: "/ 月起",
      detail: "个人方案 · 人工确认后开通",
      accent: "CLD",
    },
  ],
  rental: [
    {
      name: "ChatGPT 团队席位",
      tag: "24H",
      price: "¥ 19",
      unit: "/ 天起",
      detail: "独立会话 · 到期自动退出 · 即租即用",
      accent: "GPT",
    },
    {
      name: "Gemini 体验账号",
      tag: "灵活",
      price: "¥ 15",
      unit: "/ 天起",
      detail: "适合功能体验与短期任务",
      accent: "GEM",
    },
    {
      name: "Claude 项目账号",
      tag: "长文本",
      price: "¥ 25",
      unit: "/ 天起",
      detail: "适合文档分析与内容项目",
      accent: "CLD",
    },
  ],
  register: [
    {
      name: "Gmail 注册助手",
      tag: "引导",
      price: "¥ 29",
      unit: "/ 次起",
      detail: "流程引导 · 本人验证 · 信息归用户",
      accent: "GM",
    },
    {
      name: "海外自媒体套装",
      tag: "组合",
      price: "¥ 69",
      unit: "/ 套起",
      detail: "X / YouTube / Instagram 注册指引",
      accent: "SOC",
    },
    {
      name: "创作者启动包",
      tag: "定制",
      price: "询价",
      unit: "",
      detail: "按目标地区与平台制定注册清单",
      accent: "PRO",
    },
  ],
};

const faq = [
  {
    q: "通常多久可以完成？",
    a: "标准会员充值通常在确认信息后 10–30 分钟内处理；账号租用在库存可用时可即时交付；注册服务所需时间取决于平台验证流程。",
  },
  {
    q: "需要把密码交给平台吗？",
    a: "优先采用邀请、兑换或用户本人操作的方案。若特定服务确需临时协助，页面会在下单前明确说明；服务完成后应立即更新密码并开启双重验证。",
  },
  {
    q: "注册服务会绕过平台验证吗？",
    a: "不会。我们只提供流程引导与环境检查，短信、人脸或身份等关键验证必须由用户本人按平台规则完成，不提供批量注册或绕过风控。",
  },
];

function scrollToId(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
}

export default function Home() {
  const [mode, setMode] = useState<ServiceMode>("topup");
  const [selectedOffer, setSelectedOffer] = useState(0);
  const [hubCategory, setHubCategory] = useState<HubCategory>("ai");
  const [menuOpen, setMenuOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [orderOpen, setOrderOpen] = useState(false);
  const [submittingOrder, setSubmittingOrder] = useState(false);
  const [toast, setToast] = useState("");

  const activeMode = useMemo(
    () => modes.find((item) => item.id === mode) ?? modes[0],
    [mode],
  );

  useEffect(() => {
    const onPointerMove = (event: PointerEvent) => {
      document.documentElement.style.setProperty("--mouse-x", `${event.clientX}px`);
      document.documentElement.style.setProperty("--mouse-y", `${event.clientY}px`);
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => window.removeEventListener("pointermove", onPointerMove);
  }, []);

  useEffect(() => {
    const navigation = performance.getEntriesByType(
      "navigation",
    )[0] as PerformanceNavigationTiming | undefined;
    if (navigation?.type === "reload") {
      void siteApi.refresh();
    } else {
      void siteApi.bootstrap();
    }
  }, []);

  useEffect(() => {
    const onButtonClick = (event: MouseEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const button = target.closest("button");
      if (!button) return;
      void siteApi.action("button_click", {
        action: button.dataset.action ?? button.getAttribute("aria-label") ?? "button",
        label: button.textContent?.trim().replace(/\s+/g, " ").slice(0, 80) ?? "",
      });
    };
    document.addEventListener("click", onButtonClick);
    return () => document.removeEventListener("click", onButtonClick);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    if (!orderOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOrderOpen(false);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [orderOpen]);

  const chooseMode = (nextMode: ServiceMode) => {
    setMode(nextMode);
    setSelectedOffer(0);
  };

  const openOrder = () => {
    setOrderOpen(true);
  };

  const submitOrder = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const offer = offers[mode][selectedOffer];
    const formData = new FormData(event.currentTarget);
    setSubmittingOrder(true);
    const result = await siteApi.createOrder({
      mode,
      offer: offer.name,
      price: offer.price,
      contact: String(formData.get("contact") ?? ""),
      note: String(formData.get("note") ?? ""),
    });
    setSubmittingOrder(false);
    setOrderOpen(false);
    setToast(
      result.ok
        ? `订单需求已提交：${offer.name}`
        : "提交接口已预留，请稍后接入真实订单服务",
    );
  };

  const trackedScroll = (target: string) => {
    scrollToId(target);
  };

  return (
    <main>
      <div className="ambient-grid" aria-hidden="true" />
      <div className="cursor-glow" aria-hidden="true" />

      <header className="site-header">
        <a className="brand" href="#top" aria-label="星云通首页">
          <span className="brand-mark" aria-hidden="true">
            <i />
            <i />
          </span>
          <span>星云通</span>
          <small>NEBULA PASS</small>
        </a>

        <nav className={menuOpen ? "nav-links is-open" : "nav-links"} aria-label="主导航">
          <button onClick={() => trackedScroll("services")}>服务</button>
          <button onClick={() => trackedScroll("how")}>流程</button>
          <button onClick={() => trackedScroll("security")}>保障</button>
          <button onClick={() => trackedScroll("faq")}>问答</button>
        </nav>

        <button
          className="header-cta"
          onClick={() => trackedScroll("console")}
        >
          立即咨询 <span aria-hidden="true">↗</span>
        </button>
        <button
          className="menu-button"
          aria-label={menuOpen ? "关闭菜单" : "打开菜单"}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((value) => !value)}
        >
          <span />
          <span />
        </button>
      </header>

      <section className="hero" id="top">
        <div className="hero-copy reveal-up">
          <div className="eyebrow">
            <span className="live-dot" /> 全球数字服务连接中
          </div>
          <h1>
            全球 AI 服务，
            <span>一次连接。</span>
          </h1>
          <p>
            为国内用户解决海外 AI 订阅、账号使用与注册流程难题。
            清楚报价，快速响应，每一步都可追踪。
          </p>
          <div className="hero-actions">
            <button className="button-primary" onClick={() => trackedScroll("console")}>
              探索服务 <span aria-hidden="true">→</span>
            </button>
            <button className="button-ghost" onClick={() => trackedScroll("how")}>
              <span className="play" aria-hidden="true">▶</span> 如何使用
            </button>
          </div>
          <div className="trust-row" aria-label="服务特点">
            <div><strong>10 min</strong><span>最快响应</span></div>
            <div><strong>7 × 16</strong><span>在线支持</span></div>
            <div><strong>100%</strong><span>价格透明</span></div>
          </div>
        </div>

        <div className="hero-visual" aria-label="服务运行状态演示">
          <div className="orbit orbit-one" aria-hidden="true"><i /></div>
          <div className="orbit orbit-two" aria-hidden="true"><i /></div>
          <div className="console-card glass-card">
            <div className="console-topline">
              <span><i /> NEBULA / SERVICE HUB</span>
              <b>ONLINE</b>
            </div>
            <div className="connection-core">
              <div className="core-rings" aria-hidden="true">
                <span>{hubCategory === "ai" ? "AI" : "SOC"}</span>
              </div>
              <div className="connection-text">
                <small>GLOBAL CONNECTION</small>
                <strong>{hubCategory === "ai" ? "AI 通道正常" : "媒资通道正常"}</strong>
              </div>
            </div>
            <div className="signal-list">
              {hubServices[hubCategory].map((service) => (
                <div key={service.name}>
                  <span className={`signal-logo ${service.tone}`}>{service.code}</span>
                  <p><strong>{service.name}</strong><small>{service.detail}</small></p>
                  <em>READY</em>
                </div>
              ))}
            </div>
            <div className="hub-tabs" role="tablist" aria-label="服务中心分类">
              <button
                role="tab"
                aria-selected={hubCategory === "ai"}
                className={hubCategory === "ai" ? "is-active" : ""}
                onClick={() => setHubCategory("ai")}
              >
                AI 平台
              </button>
              <button
                role="tab"
                aria-selected={hubCategory === "media"}
                className={hubCategory === "media" ? "is-active" : ""}
                onClick={() => setHubCategory("media")}
              >
                海外媒资账号
              </button>
            </div>
            <div className="console-footer">
              <span>SECURE LINK</span>
              <div><i /><i /><i /><i /><i /></div>
              <strong>36 ms</strong>
            </div>
          </div>
          <div className="float-chip chip-a"><i /> 已完成交付 <b>+1</b></div>
          <div className="float-chip chip-b"><span>⌁</span> 安全通道已连接</div>
        </div>
      </section>

      <section className="ticker" aria-label="支持的服务平台">
        <span className="ticker-label">SUPPORTED SERVICES</span>
        <div className="ticker-window">
          <div className="ticker-track">
            {[0, 1].map((group) => (
              <div className="ticker-group" aria-hidden={group === 1} key={group}>
                {tickerPlatforms.map((platform) => (
                  <span className="ticker-item" key={`${group}-${platform}`}>
                    <b>{platform}</b><i />
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section services-section" id="services">
        <div className="section-heading">
          <div>
            <span className="kicker">SERVICES / 01</span>
            <h2>不再被支付与注册<br />挡在门外。</h2>
          </div>
          <p>从一次充值到完整的创作者账号组合，按你真正需要的方式提供支持。</p>
        </div>

        <div className="service-grid">
          {modes.map((item) => (
            <button
              className={`service-card ${mode === item.id ? "is-active" : ""}`}
              key={item.id}
              onClick={() => {
                chooseMode(item.id);
                scrollToId("console");
              }}
            >
              <span className="card-index">{item.index}</span>
              <span className={`service-symbol ${item.id}`} aria-hidden="true">
                {item.id === "topup" ? "↗" : item.id === "rental" ? "∞" : "+"}
              </span>
              <strong>{item.title}</strong>
              <p>{item.description}</p>
              <span className="card-link">查看方案 <i>→</i></span>
            </button>
          ))}
        </div>
      </section>

      <section className="section selector-section" id="console">
        <div className="selector-shell">
          <div className="selector-copy">
            <span className="kicker">QUICK SELECT / 02</span>
            <h2>选择你要连接的服务</h2>
            <p>价格为首版展示参考。正式下单前，我们会再次确认账号地区、服务周期与交付方式。</p>
            <div className="mode-tabs" role="tablist" aria-label="服务类型">
              {modes.map((item) => (
                <button
                  role="tab"
                  aria-selected={mode === item.id}
                  className={mode === item.id ? "is-active" : ""}
                  key={item.id}
                  onClick={() => chooseMode(item.id)}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <div className="mode-note">
              <span>{activeMode.index}</span>
              <div><strong>{activeMode.title}</strong><p>{activeMode.description}</p></div>
            </div>
          </div>

          <div className="offer-panel glass-card">
            <div className="panel-head">
              <span>可选方案</span>
              <small><i /> 当前通道可用</small>
            </div>
            <div className="offer-list">
              {offers[mode].map((offer, index) => (
                <button
                  key={offer.name}
                  className={selectedOffer === index ? "offer is-selected" : "offer"}
                  onClick={() => {
                    setSelectedOffer(index);
                  }}
                >
                  <span className="offer-logo">{offer.accent}</span>
                  <span className="offer-info">
                    <strong>{offer.name} <em>{offer.tag}</em></strong>
                    <small>{offer.detail}</small>
                  </span>
                  <span className="offer-price"><strong>{offer.price}</strong><small>{offer.unit}</small></span>
                  <span className="radio" aria-hidden="true" />
                </button>
              ))}
            </div>
            <div className="panel-action">
              <div><small>当前选择</small><strong>{offers[mode][selectedOffer].name}</strong></div>
              <button className="button-primary" onClick={openOrder}>立即下单 <span>↗</span></button>
            </div>
          </div>
        </div>
      </section>

      <section className="section process-section" id="how">
        <div className="section-heading compact">
          <div><span className="kicker">HOW IT WORKS / 03</span><h2>三步，完成连接。</h2></div>
          <p>没有复杂表单，也没有隐藏费用。提交需求后，由服务顾问与你确认。</p>
        </div>
        <div className="process-line">
          <article><span>01</span><div className="process-icon">⌁</div><h3>选择服务</h3><p>选择产品、周期与大致交付方式。</p></article>
          <article><span>02</span><div className="process-icon">✓</div><h3>确认信息</h3><p>顾问确认地区、库存与平台要求。</p></article>
          <article><span>03</span><div className="process-icon">↗</div><h3>开始使用</h3><p>完成交付，获得状态与售后提醒。</p></article>
        </div>
      </section>

      <section className="section security-section" id="security">
        <div className="security-card">
          <div className="security-visual" aria-hidden="true">
            <div className="shield"><span>✓</span></div>
            <i className="scan-line" />
            <span className="secure-tag tag-one">2FA READY</span>
            <span className="secure-tag tag-two">DATA MINIMIZED</span>
          </div>
          <div className="security-copy">
            <span className="kicker">SECURITY / 04</span>
            <h2>你的账号，始终由你掌控。</h2>
            <p>我们坚持最少信息原则，优先采用无需共享密码的交付方式，并明确每项服务的操作边界。</p>
            <ul>
              <li><span>✓</span><div><strong>最少信息收集</strong><small>仅在完成服务所需范围内使用信息</small></div></li>
              <li><span>✓</span><div><strong>过程状态可追踪</strong><small>关键节点主动通知，异常及时响应</small></div></li>
              <li><span>✓</span><div><strong>遵守平台规则</strong><small>不提供绕过验证、批量注册或滥用服务</small></div></li>
            </ul>
          </div>
        </div>
      </section>

      <section className="section faq-section" id="faq">
        <div className="faq-title"><span className="kicker">FAQ / 05</span><h2>你可能还想知道</h2></div>
        <div className="faq-list">
          {faq.map((item, index) => (
            <article className={openFaq === index ? "is-open" : ""} key={item.q}>
              <button
                onClick={() => {
                  setOpenFaq(openFaq === index ? null : index);
                }}
                aria-expanded={openFaq === index}
              >
                <span>{String(index + 1).padStart(2, "0")}</span>
                <strong>{item.q}</strong>
                <i aria-hidden="true">+</i>
              </button>
              <div><p>{item.a}</p></div>
            </article>
          ))}
        </div>
      </section>

      <section className="final-cta">
        <div className="cta-orb" aria-hidden="true" />
        <span className="kicker">READY WHEN YOU ARE</span>
        <h2>准备好连接全球服务了吗？</h2>
        <p>告诉我们你的目标，剩下的流程交给星云通。</p>
        <button className="button-primary light" onClick={() => trackedScroll("console")}>开始选择服务 <span>→</span></button>
      </section>

      <footer>
        <div className="brand footer-brand">
          <span className="brand-mark" aria-hidden="true"><i /><i /></span>
          <span>星云通</span><small>NEBULA PASS</small>
        </div>
        <p>全球数字服务连接平台 · 请遵守所使用平台的服务条款</p>
        <div><button onClick={() => trackedScroll("security")}>服务条款</button><button onClick={() => trackedScroll("security")}>隐私说明</button></div>
      </footer>

      {orderOpen && (
        <div
          className="order-modal-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setOrderOpen(false);
          }}
        >
          <section
            className="order-modal glass-card"
            role="dialog"
            aria-modal="true"
            aria-labelledby="order-title"
          >
            <button
              className="modal-close"
              aria-label="关闭下单窗口"
              onClick={() => setOrderOpen(false)}
            >
              ×
            </button>
            <div className="order-modal-heading">
              <span className="kicker">ORDER / NEW</span>
              <h2 id="order-title">确认你的服务方案</h2>
              <p>提交后将进入订单确认流程；当前为接口预留版本，不会产生实际扣款。</p>
            </div>
            <div className="order-summary">
              <span className="offer-logo">{offers[mode][selectedOffer].accent}</span>
              <div>
                <small>已选方案</small>
                <strong>{offers[mode][selectedOffer].name}</strong>
                <p>{offers[mode][selectedOffer].detail}</p>
              </div>
              <b>{offers[mode][selectedOffer].price}<small>{offers[mode][selectedOffer].unit}</small></b>
            </div>
            <form className="order-form" onSubmit={submitOrder}>
              <label>
                <span>联系方式</span>
                <input
                  name="contact"
                  placeholder="微信号 / 邮箱 / 手机号"
                  autoComplete="email"
                  required
                />
              </label>
              <label>
                <span>补充需求 <small>选填</small></span>
                <textarea
                  name="note"
                  placeholder="例如：账号地区、使用周期或目标平台"
                  rows={3}
                />
              </label>
              <div className="order-form-footer">
                <p><i /> 订单创建接口已预留</p>
                <button className="button-primary" type="submit" disabled={submittingOrder}>
                  {submittingOrder ? "提交中…" : "确认提交"}<span>→</span>
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      <div className={toast ? "toast is-visible" : "toast"} role="status" aria-live="polite">
        <span>✓</span>{toast}
      </div>
    </main>
  );
}
