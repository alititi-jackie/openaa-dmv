export default function NotFound() {
  return (
    <section className="bg-white">
      {/* Standalone 404 (openaa-ui 0.7.2): hide the layout chrome and frame, keep only the oa-404 block on plain white. */}
      <style>{`
        html.oa-layout{background:#fff !important}
        html.oa-layout body{max-width:none !important;margin:0 !important;background:#fff !important;box-shadow:none !important}
        header.oa-header,footer.oa-footer,.oa-floating-navigation{display:none !important}
      `}</style>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      <link
        href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700&display=swap"
        rel="stylesheet"
      />
      <div className="oa-404">
        <a
          className="oa-404-brand"
          href="https://openaa.com/"
          target="_blank"
          rel="noopener"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.png" alt="OpenAA" />
          <span className="oa-404-word">
            <em>Open</em>AA
          </span>
        </a>
        <p className="oa-404-tagline">生活在美国，发现更多精彩</p>
        <p className="oa-404-code">404</p>
        <p className="oa-404-msg">这个页面找不到了，可能已被移动或删除。</p>
        <div className="oa-404-actions">
          <a className="oa-404-btn oa-404-btn-pri" href="/">
            回首页
          </a>
          <a
            className="oa-404-btn"
            href="https://go.openaa.com/"
            target="_blank"
            rel="noopener"
          >
            GO 首页
          </a>
          <a
            className="oa-404-btn"
            href="https://openaa.com/"
            target="_blank"
            rel="noopener"
          >
            OpenAA 主站
          </a>
        </div>
      </div>
    </section>
  )
}
