import organigramme from '@/assets/reference/dgi-organigramme.asset.json';
export const ciTaxDirectorySource = { url: organigramme.url, revision: 'Mai 2026', checked: '2026-12-07' };
// Source page = physical PDF page, not printed folio. Organization is not territorial competence.
export const ciTaxDirectory = [
  { region:'Abengourou',page:30,offices:['CDI Abengourou'] },
  { region:'Abidjan Nord I',page:31,offices:['CDI II Plateaux 2','CDI Cocody','CDI II Plateaux 3','CDI II Plateaux Djibi','CDI II Plateaux 1'] },
  { region:'Abidjan Nord II',page:32,offices:['CDI Abobo 1 Alépé Anyama','CDI Abobo 2 et 3'] },
  { region:'Abidjan Nord III',page:33,offices:['CDI Adjamé 1','CDI Adjamé 2 et Attécoubé','CDI Adjamé 3 et Williamsville','CDI Plateau 1','CDI Plateau 2'] },
  { region:'Abidjan Nord IV',page:34,offices:['CDI Yopougon 1 et 2'] },
  { region:'Abidjan Nord V',page:35,offices:['CDI Yopougon 3 et 5','CDI Yopougon 4'] },
  { region:'Abidjan Nord VI',page:36,offices:['CDI Riviera 2','CDI Riviera 1'] },
  { region:'Abidjan Sud I',page:37,offices:['CDI Port-Bouët','CDI Treichville 2','CDI Treichville 1'] },
  { region:'Abidjan Sud II',page:38,offices:['CDI Biéttry','CDI Koumassi 1','CDI Koumassi 2','CDI Marcory 1 et 2','CDI Zone 4'] },
  { region:'Aboisso',page:39,offices:['CDI Grand-Bassam','SAID Aboisso','SAID Adiaké','SAID Bonoua','SAID Tiapoum'] },
  { region:'Agboville',page:40,offices:['CDI Adzopé','SAID Agboville','SAID Tiassalé','SAID Taabo'] },
  { region:'Bondoukou',page:41,offices:['CDI Bondoukou','SAID Bouna','SAID Tanda','SAID Koun-Fao'] },
  { region:'Bouaké I',page:42,offices:['CDI Bouaké I','SAI Katiola','SAI Dabakala'] },
  { region:'Bouaké II',page:43,offices:['CDI Bouaké II','SAI Béoumi','SAI Sakassou'] },
  { region:'Dabou',page:44,offices:['SAID Dabou','SAID Songon','SAID Jacqueville','SAID Grand-Lahou','SAID Sikensi'] },
  { region:'Daloa',page:45,offices:['CDI Daloa','SAID Daloa 1','SAID Daloa 2','SAID Issia','SAID Séguéla','SAID Mankono'] },
  { region:'Dimbokro',page:46,offices:['CDI Dimbokro','SAID Daoukro','SAID Bocanda','SAID Arrah','SAID Bongouanou','SAID M’Batto'] },
  { region:'Gagnoa',page:47,offices:['CDI Gagnoa','CDI Divo','SAID Lakota','SAID Oumé'] },
  { region:'Guiglo',page:48,offices:['CDI Guiglo','SAID Duékoué','SAID Bloléquin','SAID Toulepleu'] },
  { region:'Korhogo',page:49,offices:['CDI','SAID Ferke','SAI Boundiali','SAI Kong','SAI Tengrela'] },
  { region:'Man',page:50,offices:['CDI Man'] },
  { region:'Odienné',page:51,offices:['SAID Odienné','SAI Touba'] },
  { region:'San-Pédro',page:52,offices:['CDI San-Pédro'] },
  { region:'Yamoussoukro',page:53,offices:['CDI Yamoussoukro','CDI Bouaflé'] },
];
export function searchCiTaxOffices(query: string) {
  const normalized=(value:string)=>value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[’'-]/g,' ');
  const input=normalized(query.trim()).slice(0,120);
  return ciTaxDirectory.flatMap(entry=>entry.offices.map(name=>({name,region:entry.region,page:entry.page}))).filter(office=>!input || normalized(`${office.name} ${office.region}`).includes(input));
}