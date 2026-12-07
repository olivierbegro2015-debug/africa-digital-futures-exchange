// Render localized Word guides from the same instructional content used by /tutoriels.
const fs = require('fs');
const path = require('path');
const {Document,Packer,Paragraph,TextRun,Header,Footer,PageNumber,HeadingLevel,AlignmentType,ExternalHyperlink,BorderStyle} = require('docx');
const guides = JSON.parse(fs.readFileSync('src/lib/tutorial-guide.json','utf8'));
const out=process.argv[2] || '/tmp/edfe-tutorials';
fs.mkdirSync(out,{recursive:true});
async function main(){
 for(const [lang,g] of Object.entries(guides)){
  const rtl=lang==='ar';
  const para=(text,opts={})=>new Paragraph({bidirectional:rtl,spacing:{after:180},...opts,children:[new TextRun({text, rightToLeft:rtl})]});
  const doc=new Document({title:g.title,creator:'LEGALIS AFRICA',description:g.subtitle,
   styles:{default:{document:{run:{font:rtl?'Noto Sans Arabic':'Inter',size:22,color:'222222'}}},paragraphStyles:[
    {id:'Heading1',name:'Heading 1',basedOn:'Normal',next:'Normal',quickFormat:true,run:{font:rtl?'Noto Sans Arabic':'Source Serif 4',size:38,bold:true,color:'111111'},paragraph:{spacing:{before:140,after:220},outlineLevel:0}},
    {id:'Heading2',name:'Heading 2',basedOn:'Normal',next:'Normal',quickFormat:true,run:{font:rtl?'Noto Sans Arabic':'Source Serif 4',size:26,bold:true,color:'111111'},paragraph:{spacing:{before:200,after:90},outlineLevel:1}}
   ]},sections:g.sections.map((s,i)=>({properties:{page:{size:{width:11906,height:16838},margin:{top:1000,bottom:1000,left:1200,right:1200}}},
    headers:{default:new Header({children:[para('E-DFE  |  LEGALIS AFRICA',{border:{bottom:{style:BorderStyle.SINGLE,size:8,color:'D5AD4E',space:6}}})]})},
    footers:{default:new Footer({children:[new Paragraph({alignment:AlignmentType.CENTER,children:[new TextRun({text:'E-DFE · 07/12/2026 · ',size:18}),new TextRun({children:[PageNumber.CURRENT],size:18})]})]})},
    children:[para(g.title,{spacing:{after:60}}),para(`${i+1} / 4`,{spacing:{after:80}}),para(s.title,{heading:HeadingLevel.HEADING_1}),
     ...s.steps.flatMap(([t,b],j)=>[para(`${j+1}. ${t}`,{heading:HeadingLevel.HEADING_2}),para(b)]),
     ...(i===0?[para(g.note,{spacing:{before:180,after:180}})]:[]),
     ...(i===3?[new Paragraph({children:[new ExternalHyperlink({link:'https://dfe.legalisafrica1.com/tutoriels',children:[new TextRun({text:'dfe.legalisafrica1.com/tutoriels',style:'Hyperlink'})]})]})]:[])
    ]}))});
  fs.writeFileSync(path.join(out,`guide-edfe-${lang}.docx`),await Packer.toBuffer(doc));
  console.log(`Guide ${lang} created`);
 }
}
main().catch(e=>{console.error(e);process.exitCode=1});
