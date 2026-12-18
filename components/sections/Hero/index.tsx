import { MonoMeta } from '@/components/typography/MonoMeta';
import { SplitHeadline } from '@/components/typography/SplitHeadline';
import { MagneticButton } from '@/components/ui/MagneticButton';
import { footer } from '@/data/footer';
import { copy } from '@/data/copy';
import { HeroChoreography } from './HeroChoreography';

export default function Hero() {
  const { headline, metadata, cta } = copy.hero;
  return (
    <section id="departure" data-act="departure" aria-labelledby="hero-heading" className="hero">
      <HeroChoreography>
        <div className="hero__meta" data-hero-depart="">
          <div data-hero-reveal="">
            <MonoMeta items={metadata} className="hero__meta-line chapter-label" />
          </div>
        </div>
        <SplitHeadline as="h1" id="hero-heading" lines={headline} className="hero__headline" />
        <div className="hero__cta" data-hero-depart="">
          <div data-hero-reveal="">
            <MagneticButton href={cta.href}>{cta.label}</MagneticButton>
          </div>
        </div>
        <div className="hero__foot" data-hero-depart="">
          <a href="#manifesto" className="hero__scroll type-meta" data-hero-reveal="">
            <svg aria-hidden="true" width="20" height="26" viewBox="0 0 20 26" fill="none">
              <path d="M10 1v23m-7-7 7 7 7-7" stroke="currentColor" strokeWidth="1.4" />
            </svg>
            {copy.hero.scroll}
          </a>
          <span aria-hidden="true" className="hero__horizon" data-hero-horizon="" />
          <div className="hero__location type-meta" data-hero-reveal="">
            <svg aria-hidden="true" width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor">
              <circle cx="11" cy="11" r="7.5" />
              <circle cx="11" cy="11" r="1.5" fill="currentColor" />
              <path d="M11 0v6m0 10v6M0 11h6m10 0h6" />
            </svg>
            {footer.coordinates}
          </div>
        </div>
      </HeroChoreography>
    </section>
  );
}
