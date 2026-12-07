import paysVideo from '@/assets/tutorials/pays.mp4.asset.json';
import compteVideo from '@/assets/tutorials/compte.mp4.asset.json';
import dossierVideo from '@/assets/tutorials/dossier.mp4.asset.json';
import paysPoster from '@/assets/tutorials/pays.png.asset.json';
import comptePoster from '@/assets/tutorials/compte.png.asset.json';
import dossierPoster from '@/assets/tutorials/dossier.png.asset.json';
import frGuide from '@/assets/tutorials/guide-fr.docx.asset.json';
import enGuide from '@/assets/tutorials/guide-en.docx.asset.json';
import ptGuide from '@/assets/tutorials/guide-pt.docx.asset.json';
import esGuide from '@/assets/tutorials/guide-es.docx.asset.json';
import arGuide from '@/assets/tutorials/guide-ar.docx.asset.json';

export const tutorialVideos = [
  { id: 'pays', video: paysVideo.url, poster: paysPoster.url, duration: '0:36' },
  { id: 'compte', video: compteVideo.url, poster: comptePoster.url, duration: '0:37' },
  { id: 'dossier', video: dossierVideo.url, poster: dossierPoster.url, duration: '0:45' },
] as const;

export const tutorialGuides = { fr: frGuide.url, en: enGuide.url, pt: ptGuide.url, es: esGuide.url, ar: arGuide.url };