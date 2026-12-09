import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import ReadingMorphCard from './components/ui/reading-morph-card';

const mount = document.getElementById('services-morph-root');

if (!mount) throw new Error('Services morph root was not found.');

const serviceButtons = Array.from(
  document.querySelectorAll<HTMLButtonElement>('.service-gallery--services [data-gallery-open]'),
);

if (!serviceButtons.length) throw new Error('Services page cards were not found.');

const services = serviceButtons.map((button) => {
  const image = button.querySelector('img');
  const title = button.dataset.serviceTitle;
  const synopsis = button.dataset.serviceOverview;

  if (!image || !title || !synopsis) {
    throw new Error('A services page card is missing its title, image, or overview.');
  }

  return {
    title,
    synopsis,
    image: {
      src: image.src,
      alt: image.alt,
    },
  };
});

function ServicesMorphCards() {
  return (
    <div className="services-page-morph-grid">
      {services.map((service, index) => (
        <div className="services-page-morph-card" key={service.title}>
          <ReadingMorphCard
            title={service.title}
            author=""
            synopsis={service.synopsis}
            resumeLabel="View Details"
            scenes={[service.image]}
            stats={[]}
            width="100%"
            height="480px"
            onResume={() => serviceButtons[index].click()}
          />
        </div>
      ))}
    </div>
  );
}

createRoot(mount).render(
  <StrictMode>
    <ServicesMorphCards />
  </StrictMode>,
);
