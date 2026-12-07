import { createFileRoute, Link } from '@tanstack/react-router';
import { useState } from 'react';
import { BookOpen, Download, FileText, PlayCircle, ArrowRight, MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { UI_LANGS, useUiLang } from '@/lib/ui-lang';
import guides from '@/lib/tutorial-guide.json';
import captions from '@/lib/tutorial-captions.json';
import { tutorialGuides, tutorialVideos } from '@/lib/tutorials';
import { withUiTranslation } from '@/lib/dom-translate';

export const Route = createFileRoute('/tutoriels')({
  head: () => ({
    meta: [
      { title: 'Tutoriels vidéo et guides Word — E-DFE | LEGALIS AFRICA' },
      { name: 'description', content: 'Guides E-DFE : pays et diagnostic, compte client, RCCM, pièces, signature et suivi. Vidéos en français, guides et sous-titres en cinq langues.' },
      { property: 'og:title', content: 'Tutoriels E-DFE — LEGALIS AFRICA' },
      { property: 'og:description', content: 'Les étapes pour préparer et suivre votre dossier fiscal, en vidéo et en guide Word.' },
      { property: 'og:type', content: 'website' },
      { name: 'twitter:card', content: 'summary' },
    ],
    links: [{ rel: 'canonical', href: 'https://dfe.legalisafrica1.com/tutoriels' }],
  }),
  component: withUiTranslation(Tutorials),
});

function Tutorials() {
  const lang = useUiLang();
  const guide = guides[lang];
  const [chapter, setChapter] = useState(0);
  const media = tutorialVideos[chapter];
  const section = guide.sections[chapter];
  if (!media || !section) return null;

  return (
    <>
      <section className="border-b border-border bg-secondary">
        <div className="mx-auto flex max-w-7xl flex-wrap items-end justify-between gap-6 px-6 py-10 md:py-14">
          <div className="max-w-3xl">
            <p className="text-sm font-semibold text-primary">LEGALIS AFRICA · E-DFE</p>
            <h1 className="mt-3 text-3xl font-semibold text-primary md:text-5xl">Tutoriels & guides</h1>
            <p className="mt-4 text-muted-foreground" translate="no">{guide.subtitle}</p>
          </div>
          <Button asChild className="h-auto max-w-full whitespace-normal px-5 py-3">
            <a href={tutorialGuides[lang]} download={`guide-edfe-${lang}.docx`}><Download className="h-4 w-4 shrink-0" />Guide Word · <span translate="no">{UI_LANGS.find((l) => l.code === lang)?.label}</span></a>
          </Button>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-10">
        <div className="grid min-w-0 items-start gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <div className="min-w-0">
            <div className="flex items-start justify-between gap-3">
              <h2 className="text-2xl font-semibold text-primary" translate="no">{section.title}</h2>
              <span className="shrink-0 text-sm text-muted-foreground" translate="no">{media.duration}</span>
            </div>
            <video key={`${media.id}-${lang}`} aria-label={section.title} controls playsInline preload="none" poster={media.poster} className="mt-5 aspect-video w-full rounded-md bg-ink object-contain">
              <source src={media.video} type="video/mp4" />
              {UI_LANGS.map((l) => <track key={l.code} kind="subtitles" src={`/tutorials/${media.id}-${l.code}.vtt`} srcLang={l.code} label={l.label} default={l.code === lang} />)}
            </video>
            <p className="mt-4 text-sm text-muted-foreground" translate="no">{guide.note}</p>
            <div className="mt-4 flex flex-wrap gap-3">
              <Button asChild variant="outline"><a href={media.video} download={`edfe-${media.id}.mp4`}><Download className="h-4 w-4" />Télécharger la vidéo</a></Button>
              <Button asChild variant="ghost"><Link to="/diagnostic"><ArrowRight className="h-4 w-4" />Diagnostic gratuit</Link></Button>
            </div>
            <details className="mt-5 border-y border-border py-4">
              <summary className="cursor-pointer text-sm font-semibold text-primary">Transcription de la vidéo</summary>
              <div className="mt-3 space-y-3 text-sm text-muted-foreground" translate="no">{captions[media.id][lang].map((line) => <p key={line}>{line}</p>)}</div>
            </details>
          </div>
          <div className="min-w-0">
            <h2 className="flex items-center gap-2 text-lg font-semibold text-primary"><PlayCircle className="h-5 w-5" />Les vidéos</h2>
            <div className="mt-4 grid gap-2" role="group" aria-label="Choisir un tutoriel">
              {tutorialVideos.map((video, i) => <Button key={video.id} variant={chapter === i ? 'secondary' : 'ghost'} aria-pressed={chapter === i} onClick={() => setChapter(i)} className="h-auto w-full justify-start gap-3 whitespace-normal px-3 py-3 text-start">
                <PlayCircle className="h-5 w-5 shrink-0" />
                <span className="min-w-0 flex-1" translate="no">{guide.sections[i]?.title}</span>
                <span className="shrink-0 text-xs text-muted-foreground" translate="no">{video.duration}</span>
              </Button>)}
            </div>
            <div className="mt-6 border-t border-border pt-5">
              <h3 className="flex items-center gap-2 font-semibold text-primary"><BookOpen className="h-5 w-5" />Guides Word</h3>
              <div className="mt-3 flex flex-wrap gap-2">
                {UI_LANGS.map((l) => <Button key={l.code} asChild variant="outline" size="sm"><a href={tutorialGuides[l.code]} download={`guide-edfe-${l.code}.docx`} translate="no"><FileText className="h-4 w-4" />{l.label}</a></Button>)}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-border bg-secondary">
        <div className="mx-auto max-w-7xl px-6 py-10">
          <h2 className="text-2xl font-semibold text-primary">Les étapes, à votre rythme</h2>
          <div className="mt-8 grid gap-x-12 gap-y-10 md:grid-cols-2">
            {guide.sections.map((s, i) => <div key={s.title} translate="no">
              <h3 className="border-b border-border pb-3 text-xl font-semibold text-primary">{i + 1}. {s.title}</h3>
              <ol className="mt-4 space-y-5">
                {s.steps.map(([title, body], j) => <li key={title} className="flex gap-3"><span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent text-sm font-semibold text-accent-foreground">{j + 1}</span><div className="min-w-0"><h4 className="font-semibold">{title}</h4><p className="mt-1 text-sm leading-relaxed text-muted-foreground">{body}</p></div></li>)}
              </ol>
            </div>)}
          </div>
          <div className="mt-10 border-t border-border pt-6"><Button asChild variant="outline"><a href="https://wa.me/2250777346136" target="_blank" rel="noopener noreferrer"><MessageCircle className="h-4 w-4" />WhatsApp · <span translate="no">+225 07 77 34 61 36</span></a></Button></div>
        </div>
      </section>
    </>
  );
}