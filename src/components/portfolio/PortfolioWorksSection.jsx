import React from 'react';
import { Link } from 'react-router-dom';

/** 每个项目分别写小标题，配图和正文共用同一个作品链接。 */
function linkKind(href = '') {
  if (/^https?:\/\//.test(href) || href.startsWith('/play/') || href.startsWith('/portfolio/covers/')) return 'newTab';
  return href.startsWith('/') ? 'route' : 'plain';
}

function WorkLink({ href, children, ...rest }) {
  const kind = linkKind(href);
  if (kind === 'route') return <Link to={href} {...rest}>{children}</Link>;
  return (
    <a href={href} {...(kind === 'newTab' ? { target: '_blank', rel: 'noreferrer noopener' } : {})} {...rest}>
      {children}
    </a>
  );
}

function PortfolioWorksSection({ works }) {
  return (
    <section id="works" className="portfolio-section portfolio-projects" aria-label="项目案例">
      <div className="portfolio-section__heading">
        <p>作品选 · WORKS</p>
        <h1>项目与作品</h1>
        <small>我把做产品时碰到的难题和当时的选择写在这里。点开配图，可以看产品界面或试用原型。</small>
      </div>

      <div className="portfolio-project-list">
        {works.map((work, index) => {
          const arrow = linkKind(work.href) === 'newTab' ? '↗' : '→';
          const gallery = work.supplementalScreenshots ?? [];
          const mediaClass = [
            'portfolio-project-card__media',
            `portfolio-project-card__media--${work.mediaFormat ?? 'pending'}`,
            work.href && gallery.length > 0 ? 'portfolio-project-card__media--gallery' : '',
          ].filter(Boolean).join(' ');
          const cover = <img src={work.screenshot} alt={work.screenshotAlt ?? `${work.title} 产品截图`} loading="lazy" />;

          return (
            <article
              id={work.id}
              key={work.title}
              className={work.hideMedia ? 'portfolio-project-card portfolio-project-card--text' : 'portfolio-project-card'}
            >
              {!work.hideMedia && <figure className={mediaClass}>
                {!work.screenshot && (
                  <div className="portfolio-project-card__asset-pending">
                    <span>暂无截图</span>
                    <p>{work.assetNote ?? '可以先看旁边的项目介绍。'}</p>
                  </div>
                )}
                {work.screenshot && work.href && gallery.length > 0 && (
                  <div className="portfolio-project-card__gallery">
                    <WorkLink className="portfolio-project-card__gallery-main" href={work.href} aria-label={`查看 ${work.title}`}>
                      {cover}
                      <span>{work.actionLabel} {arrow}</span>
                    </WorkLink>
                    {gallery.map((shot) => (
                      <WorkLink
                        key={shot.src}
                        className="portfolio-project-card__gallery-detail"
                        href={shot.href ?? work.href}
                        aria-label={`查看 ${work.title}：${shot.label}`}
                      >
                        <img src={shot.src} alt={shot.alt} loading="lazy" />
                        <span>{shot.label}</span>
                      </WorkLink>
                    ))}
                  </div>
                )}
                {work.screenshot && work.href && gallery.length === 0 && (
                  <WorkLink href={work.href} aria-label={`查看 ${work.title}`}>
                    {cover}
                    <span>{work.mediaLabel ?? `${work.actionLabel} ${arrow}`}</span>
                  </WorkLink>
                )}
                {work.screenshot && !work.href && (
                  <div className="portfolio-project-card__media-static">
                    {cover}
                    <span>{work.mediaLabel ?? '项目截图'}</span>
                  </div>
                )}
                <figcaption>项目 {String(index + 1).padStart(2, '0')} · {work.subtitle}</figcaption>
              </figure>}

              <div className="portfolio-project-card__content">
                <div className="portfolio-project-card__title">
                  <div className="portfolio-project-card__title-meta">
                    <p>{work.kicker ?? (work.type === 'external' ? '可在线体验' : '实习项目')}</p>
                    {work.period && <span>{work.period}</span>}
                  </div>
                  <h3>
                    <span>{work.title}</span>
                    {work.identityTag && <em>{work.identityTag}</em>}
                  </h3>
                  <span>{work.subtitle}</span>
                </div>

                {work.sections.length > 0 && (
                  <dl className="portfolio-project-card__frontmatter">
                    {work.sections.map(({ label, text }) => (
                      <div key={label}>
                        <dt>{label}</dt>
                        <dd>{text}</dd>
                      </div>
                    ))}
                  </dl>
                )}

                <dl className="portfolio-project-card__details">
                  <div>
                    <dt>{work.detail.label}</dt>
                    <dd>{work.detail.text}</dd>
                  </div>
                </dl>

                <div className="portfolio-project-card__evidence">
                  <p>{work.highlightsTitle}</p>
                  <ul className="portfolio-bullets portfolio-bullets--compact">
                    {work.practiceHighlights.map((item) => <li key={item}>{item}</li>)}
                  </ul>
                </div>

                <div className="portfolio-project-card__footer">
                  <div className="portfolio-chip-list">
                    {work.tech.map((item) => <span key={item} className="portfolio-chip portfolio-chip--ghost">{item}</span>)}
                  </div>
                  {work.href ? (
                    <WorkLink className="portfolio-project-card__link" href={work.href}>
                      {work.actionLabel} <span aria-hidden="true">{arrow}</span>
                    </WorkLink>
                  ) : work.actionLabel && (
                    <span className="portfolio-project-card__link portfolio-project-card__link--disabled">{work.actionLabel}</span>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

export default PortfolioWorksSection;
