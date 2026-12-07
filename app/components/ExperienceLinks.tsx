import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import styles from './PublicJourney.module.css';

const experiences = [
  { title: 'Weddings & company events', links: [['Weddings', '/weddings'], ['Corporate events', '/corporate-events']] },
  { title: 'Artists & nightlife', links: [['Artists', '/live-music'], ['Nightlife', '/live']] },
  { title: 'Sports & arena', links: [['Game nights', '/sports']] },
  { title: 'Music & Jordan', links: [['Music', '/music'], ['About DJ YS', '/about']] },
  { title: 'Make It Happen Entertainment', links: [['How we work', '/make-it-happen']] },
] as const;

export function ExperienceLinks({ routeKey }: { routeKey: string }) {
  const currentPath = `/${routeKey}`;
  return (
    <nav className={styles.experienceLinks} aria-labelledby="experience-links-title">
      <h2 id="experience-links-title">Explore the other rooms</h2>
      <ul>
        {experiences.map(({ title, links }) => (
          <li key={title}>
            <h3>{title}</h3>
            {links.map(([label, href]) => <Link key={href} href={href} aria-current={href === currentPath ? 'page' : undefined}>
              {label}<ArrowUpRight aria-hidden="true" size={15} />
            </Link>)}
          </li>
        ))}
      </ul>
    </nav>
  );
}
