// The glass and its highlight move on separate, bounded compositor layers.
export default function SpiderIntro() {
  return (
    <div className="spider-intro" aria-hidden="true">
      <div className="spider-zoom">
        <img
          width="640"
          height="640"
          fetchPriority="high"
          src="/assets/liquid-spider.webp"
          alt=""
        />
        <div className="spider-glint" />
      </div>
    </div>
  );
}
