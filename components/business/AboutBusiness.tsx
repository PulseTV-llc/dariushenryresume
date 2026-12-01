import { BUSINESS } from '@/lib/business/routes';
import { Band, ConsultButton, Heading, LinkButton } from './ui';

/** The second division, on the (English) About page. */
export default function AboutBusiness() {
  return (
    <Band tone="white" className="mb-16">
      <div className="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-center lg:gap-16">
        <Heading label="VexaOs Business Solutions" title="The same care, applied to how your business runs.">
          Alongside Industrial IoT, VexaOs offers technology consulting. We help small and medium-sized businesses automate workflows, connect their systems and build custom software.
        </Heading>
        <div className="flex flex-col gap-3">
          <ConsultButton placement="about" />
          <LinkButton href={BUSINESS}>Explore Business Solutions</LinkButton>
        </div>
      </div>
    </Band>
  );
}
