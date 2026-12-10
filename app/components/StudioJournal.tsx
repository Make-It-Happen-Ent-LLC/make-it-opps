import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { readPublishedJournal, type JournalEntry } from '@/lib/journal-published';
import styles from './StudioJournal.module.css';

function JournalImage({ entry, sizes }: { entry: JournalEntry; sizes: string }) {
  return (
    <div className={styles.photo}>
      <Image src={entry.image} alt={entry.alt} fill sizes={sizes} style={{ objectPosition: entry.imagePosition }} />
    </div>
  );
}

export function StudioJournal({ standalone = false }: { standalone?: boolean }) {
  const [feature, ...notes] = readPublishedJournal();
  const Heading = standalone ? 'h1' : 'h2';
  const EntryHeading = standalone ? 'h2' : 'h3';
  if (!feature) {
    return standalone ? <section id="journal" className={`st-paper ${styles.section} ${styles.standalone}`}><h1>Room notes.</h1><p>No stories have been published yet.</p></section> : null;
  }
  return (
    <section id="journal" aria-labelledby="journal-heading" className={`st-paper ${styles.section} ${standalone ? styles.standalone : ''}`}>
      <div className={styles.masthead}>
        <div>
          <p className={styles.kicker}>DJ YS / Editorial</p>
          <Heading id="journal-heading">Room <em>notes.</em></Heading>
        </div>
        <p>On music, timing, and what happens before the room moves.</p>
      </div>
      <div className={styles.spread}>
        <article className={styles.feature}>
          <Link href={`/journal/${feature.slug}`} className={styles.featureLink}>
            <JournalImage entry={feature} sizes="(max-width: 700px) 100vw, 55vw" />
            <div className={styles.featureCaption}>
              <div>
                <p className={styles.kicker}>{feature.category} / Featured</p>
                <EntryHeading className={styles.storyTitle}>{feature.title}</EntryHeading>
                <p className={styles.dek}>{feature.description}</p>
              </div>
              <ArrowUpRight aria-hidden="true" />
            </div>
          </Link>
        </article>
        <div className={styles.index}>
          <p className={styles.kicker}>More room notes</p>
          {notes.map((entry, index) => (
            <article key={entry.slug} className={styles.note}>
              <Link href={`/journal/${entry.slug}`}>
                <span className={styles.number}>0{index + 2}</span>
                <div>
                  <p className={styles.kicker}>{entry.category}</p>
                  <EntryHeading className={styles.storyTitle}>{entry.title}</EntryHeading>
                  <p className={styles.dek}>{entry.description}</p>
                </div>
                <ArrowUpRight aria-hidden="true" />
              </Link>
            </article>
          ))}
          {!standalone && <Link className="st-text-link" href="/journal">Read the journal <ArrowUpRight aria-hidden="true" /></Link>}
        </div>
      </div>
    </section>
  );
}

export function JournalArticle({ entry }: { entry: JournalEntry }) {
  return (
    <article className={`st-paper ${styles.section} ${styles.article}`}>
      <Link className="st-text-link" href="/journal">Back to Room notes <ArrowUpRight aria-hidden="true" /></Link>
      <header className={styles.articleHeader}>
        <p className={styles.kicker}>{entry.category} / Room notes</p>
        <h1>{entry.title}</h1>
        <p>{entry.description}</p>
      </header>
      <JournalImage entry={entry} sizes="(max-width: 850px) 100vw, 1100px" />
      <div className={styles.articleBody}>
        {entry.sections.map((section, sectionIndex) => (
          <section key={sectionIndex}>
            <h2>{section.heading}</h2>
            {section.blocks.map((block, index) => {
              if (block.type === 'paragraph') return <p key={index}>{block.text}</p>;
              if (block.type === 'quote') return <blockquote key={index}>{block.text}</blockquote>;
              if (block.type === 'list') {
                const List = block.ordered ? 'ol' : 'ul';
                return <List key={index}>{block.items.map((item, itemIndex) => <li key={itemIndex}>{item}</li>)}</List>;
              }
              return null;
            })}
          </section>
        ))}
        <Link className="st-text-link" href={entry.href}>{entry.relatedLabel} <ArrowUpRight aria-hidden="true" /></Link>
      </div>
    </article>
  );
}
