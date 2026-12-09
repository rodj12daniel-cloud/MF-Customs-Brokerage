import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import freightAircraftImage from '../../../assets/hero.jpg';
import cargoShipImage from '../../../assets/hero-cargo-ship.jpg';

const heroBackgrounds = [
  { src: cargoShipImage, alt: 'Container ship at sea' },
  { src: freightAircraftImage, alt: 'Cargo aircraft, truck, and shipping containers' },
];

export default function AgencyHeroSection() {
  const [activeBackground, setActiveBackground] = useState(0);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setActiveBackground((current) => (current + 1) % heroBackgrounds.length);
    }, 5000);

    return () => window.clearInterval(interval);
  }, []);

  return (
    <section
      id="home"
      aria-labelledby="hero-title"
      className="home-hero"
    >
      <div className="home-hero__backdrop" aria-hidden="true">
        {heroBackgrounds.map((image, index) => (
          <img
            key={image.src}
            src={image.src}
            alt=""
            className={index === activeBackground ? 'is-active' : ''}
            aria-hidden="true"
            fetchPriority={index === 0 ? 'high' : undefined}
          />
        ))}
      </div>
      <main id="main" className="home-hero__content">
        <div className="home-hero__eyebrow">
          <span aria-hidden="true" />
          <span className="home-hero__eyebrow-copy">Customs brokerage / Philippines</span>
        </div>
        <h1 id="hero-title" className="home-hero__title">
          <span>Efficiency meets</span>
          <em>reliability.</em>
        </h1>
        <p className="home-hero__copy">
          Expert customs brokerage and logistics, built around your cargo, your timeline, and your business.
        </p>
        <div className="home-hero__actions">
          <Button asChild className="home-hero__button home-hero__button--primary quote-button">
            <a href="contact.html">
              Request a quote
            </a>
          </Button>
          <Button asChild className="home-hero__button quote-button">
            <a href="services.html">
              Explore services
            </a>
          </Button>
        </div>
      </main>
    </section>
  );
}