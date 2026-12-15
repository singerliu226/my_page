import React, { useEffect, useRef, useState } from 'react';

// 花园窄屏时改为单列，桌面显示左栏截图。
const featuredImageSizes = '(max-width: 640px) calc(100vw - 30px), (max-width: 1000px) calc(100vw - 48px), (max-width: 1248px) calc(51.923vw - 47.77px), 600px';

function GardenPlayLink({ game, className = 'portfolio-garden__play' }) {
  return (
    <a className={className} href={game.play.href}>
      {game.play.label}
      <span aria-hidden="true"> ▸</span>
    </a>
  );
}

function GardenFilm({ film }) {
  const videoRef = useRef(null);
  const [posterReady, setPosterReady] = useState(() => typeof IntersectionObserver === 'undefined');

  useEffect(() => {
    if (posterReady) return undefined;

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) setPosterReady(true);
    }, { rootMargin: '240px 0px' });
    observer.observe(videoRef.current);
    return () => observer.disconnect();
  }, [posterReady]);

  return (
    <article className={film.landscape ? 'portfolio-garden-film portfolio-garden-film--landscape' : 'portfolio-garden-film'}>
      <video
        ref={videoRef}
        className="portfolio-garden-film__video"
        controls
        playsInline
        preload="none"
        poster={posterReady ? film.poster : undefined}
        aria-label={`《${film.title}》${film.meta}，${film.posterAlt}`}
      >
        <source src={film.video} type="video/mp4" />
      </video>
      <div className="portfolio-garden-film__text">
        <p className="portfolio-garden__meta">{film.meta}</p>
        <h3>{film.title}</h3>
        <p>{film.summary}</p>
      </div>
    </article>
  );
}

function GardenFeaturedGame({ game, priority = false }) {
  const headingId = `garden-${game.id}-title`;
  return (
    <article id={game.id} className="portfolio-garden-lead" aria-labelledby={headingId}>
      <figure className="portfolio-garden-lead__shot">
        <img
          src={game.image.src}
          srcSet={game.image.srcSet}
          sizes={featuredImageSizes}
          alt={game.image.alt}
          loading={priority ? 'eager' : 'lazy'}
          fetchPriority={priority ? 'high' : undefined}
          decoding="async"
        />
        {game.caption && <figcaption className="portfolio-garden__meta">{game.caption}</figcaption>}
      </figure>

      <div className="portfolio-garden-lead__text">
        <p className="portfolio-garden__kicker">{game.kicker}</p>
        <h2 id={headingId}>{game.title}</h2>
        <p className="portfolio-garden-lead__tagline">{game.tagline}</p>
        <p className="portfolio-garden-lead__summary">{game.summary}</p>
        <h3>{game.howTitle}</h3>
        <dl className="portfolio-garden-lead__how">
          {game.how.map((item) => (
            <div key={item.label}>
              <dt>{item.label}</dt>
              <dd>{item.text}</dd>
            </div>
          ))}
        </dl>
        {game.play && (
          <div className="portfolio-garden-lead__cta">
            <GardenPlayLink game={game} className="portfolio-garden__play portfolio-garden__play--big" />
            <span>{game.play.note}</span>
          </div>
        )}
      </div>
    </article>
  );
}

function PortfolioGardenSection({ garden }) {
  const { masthead, headline, bishan, games, films, neighbor, credits } = garden;

  return (
    <section id="garden" className="portfolio-section portfolio-garden" aria-label="后花园">
      <div className="portfolio-section__heading portfolio-section__heading--page">
        <p>{masthead.eyebrow}</p>
        <h1>{masthead.title}</h1>
        <small>{masthead.lead}</small>
      </div>

      <GardenFeaturedGame game={headline} priority />
      <GardenFeaturedGame game={bishan} />

      <h2 className="portfolio-garden__section-title">{garden.gamesTitle}</h2>
      <div className="portfolio-garden-games">
        {games.map((game) => (
          <article key={game.id} className="portfolio-garden-game">
            <div className="portfolio-garden-game__shots">
              <figure className="portfolio-garden-game__device">
                <img src={game.image.src} srcSet={game.image.srcSet} alt={game.image.alt} loading="lazy" decoding="async" />
              </figure>
              {game.extra && (
                <figure className="portfolio-garden-game__extra">
                  <img src={game.extra.src} srcSet={game.extra.srcSet} alt={game.extra.alt} loading="lazy" decoding="async" />
                  <figcaption>{game.extra.caption}</figcaption>
                </figure>
              )}
            </div>
            <h3>{game.title}</h3>
            <p className="portfolio-garden-game__tagline">{game.tagline}</p>
            <p className="portfolio-garden__how"><b>怎么玩</b>{game.how}</p>
            <div className="portfolio-garden-game__cta">
              <GardenPlayLink game={game} />
              <span>{game.play.note}</span>
            </div>
          </article>
        ))}
      </div>

      <h2 className="portfolio-garden__section-title">{garden.filmsTitle}</h2>
      <p className="portfolio-garden__section-lead">{garden.filmsLead}</p>
      <div className="portfolio-garden-films">
        {films.map((film) => <GardenFilm key={film.id} film={film} />)}
      </div>

      <aside className="portfolio-garden-neighbor" aria-label={neighbor.kicker}>
        <p className="portfolio-garden__kicker">{neighbor.kicker}</p>
        <h3>{neighbor.title}</h3>
        <p>{neighbor.summary}</p>
        <a href={neighbor.href} target="_blank" rel="noreferrer noopener">{neighbor.label} ↗</a>
      </aside>

      <footer className="portfolio-garden-credits">
        <h2>{garden.creditsTitle}</h2>
        <ul>
          {credits.map((credit) => (
            <li key={credit.text}>
              {credit.text}
              {credit.links?.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  {...(link.href.startsWith('http') ? { target: '_blank', rel: 'noreferrer noopener' } : {})}
                >
                  {link.label}
                </a>
              ))}
            </li>
          ))}
        </ul>
      </footer>

    </section>
  );
}

export default PortfolioGardenSection;
