import {copyFileSync, readFileSync, readdirSync, existsSync, mkdirSync, writeFileSync, rmSync} from 'node:fs'
import {marked} from "marked"
const read = path => readFileSync(path,'utf8')
const escape = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
// Tokenize before Markdown can consume TeX escapes or alignment markers.
marked.use({extensions: ['block','inline'].map(level => {
  const display = level === 'block'
  const name = display ? 'displayMath' : 'inlineMath'
  const pattern = display ? /^\$\$\r?\n([\s\S]*?)\r?\n\$\$(?:\r?\n|$)/ : /^\$([^$\n]+)\$/
  return {
    name, level,
    start(src) { return src.indexOf(display ? '$$' : '$') },
    tokenizer(src) {
      const match = pattern.exec(src)
      if (match) return {type:name, raw:match[0], text:match[1]}
    },
    renderer({text}) {
      const tag = display ? 'div' : 'span'
      return `<${tag} class="math-${level === 'block' ? 'display' : 'inline'}" data-tex>${escape(text)}</${tag}>`
    }
  }
})})
const mathAssets = `<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.22/dist/katex.min.css">
<script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.22/dist/katex.min.js"></script>
<script>
document.addEventListener('DOMContentLoaded', () => {
  if (!window.katex) return
  for (const el of document.querySelectorAll('[data-tex]')) {
    katex.render(el.textContent, el, {displayMode: el.classList.contains('math-display'), throwOnError: false})
  }
})
</script>`
const root = 'content/riddles'
const cards = []
rmSync('dist',{recursive:true,force:true})
function page(path,title,body) {
  const base = '../'.repeat(path.split('/').filter(Boolean).length) || './'
  const about = path==='about/'
  mkdirSync('dist/'+path,{recursive:true})
  writeFileSync('dist/'+path+'index.html',`<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escape(title)} · Beyond YAML</title>
<link rel="icon" href="${base}favicon.svg" type="image/svg+xml">
${body.includes("data-tex") ? mathAssets : ""}
<style>${read('style.css')}</style>
<body><header><a class="brand" href="${base}"><img src="${base}logo.svg" width="40" height="40" alt="">Beyond YAML</a>
<nav><a ${about?'':'aria-current="true"'} href="${base}">Riddles</a><a ${about?'aria-current="page"':''} href="${base}about/">About</a></nav></header>
<main>${body}</main></body></html>`)
}
// A level-two heading starts a section. Keep fenced code and math blocks intact.
function loadRiddle(dir) {
  const source = dir+'riddle.md'
  if (!existsSync(source)) {
    return {
      problem: read(dir+'problem.md'),
      sections: [['Hint','hint.md'], ['Solution','solution.md'], ['Lean source','Proof.lean']]
        .filter(([, file]) => file === 'solution.md' || existsSync(dir+file))
        .map(([label,file]) => ({label, text: read(dir+file), lean: file.endsWith('.lean')}))
    }
  }

  const parts = []
  for (const token of marked.lexer(read(source))) {
    if (token.type === 'heading' && token.depth === 2) {
      parts.push({label: token.text, text: ''})
    } else if (parts.length) {
      parts.at(-1).text += token.raw
    } else if (token.raw.trim()) {
      throw Error(source+' must start with ## Problem')
    }
  }
  if (parts[0]?.label !== 'Problem') throw Error('Expected ## Problem in '+source)
  for (const part of parts) {
    part.text = part.text.trim()
    const link = part.text.match(/^\[[^\]\n]*\]\(([\w.-]+\.(?:md|lean))\)$/)
    if (link) {
      part.text = read(dir+link[1])
      part.lean = link[1].endsWith('.lean')
    }
    if (!part.text.trim()) throw Error('Empty section in '+source+': '+part.label)
  }
  const [problem, ...sections] = parts
  return {problem: problem.text, sections}
}

function renderSection({label, text, lean}) {
  const body = lean ? '<pre><code>'+escape(text)+'</code></pre>' : marked.parse(text)
  return `<details><summary>${escape(label)}</summary>${body}</details>`
}

for(const slug of readdirSync(root).sort().reverse()){
  if(!/^[a-z0-9-]+$/.test(slug)) throw Error('Invalid slug '+slug)
  const dir = root+'/'+slug+'/'
  const optional = file => existsSync(dir+file)?read(dir+file):''
  const {problem, sections} = loadRiddle(dir)
  const title = problem.match(/^# (.+)/)?.[1]
  if(!title) throw Error('Missing title in '+dir)
  const url = 'riddles/'+slug+'/'
  const intro = marked.lexer(problem).find(token => token.type === 'paragraph')?.text ?? ''
  const sentence = intro.match(/^.{1,60}?[.!?](?=\s|$)/)?.[0]
  const excerpt = sentence || (intro.length > 55 ? intro.slice(0,55).replace(/\s+\S*$/, '')+'…' : intro)
  const hasBanner = existsSync(dir+'banner.webp')
  const banner = prefix => hasBanner ? `<img class="banner" src="${prefix}banner.webp" alt="">` : ''
  const discussion = optional('discussion.txt').trim()
  const repo = process.env.GITHUB_REPOSITORY || 'hx9bit/beyond-yaml'
  const share = discussion || 'https://github.com/'+repo+'/discussions/new?title='+encodeURIComponent(title)
  page(url,title,`<article><a class="back" href="../../">← All riddles</a>
    ${marked.parse(problem).replace("</h1>", () => "</h1>"+banner(""))}${optional('figure.html')}
    ${sections.map(renderSection).join('')}
    <p><a href="${escape(share)}">Share your solution on GitHub ↗</a></p></article>`)
  if(hasBanner) copyFileSync(dir+'banner.webp','dist/'+url+'banner.webp')
  cards.push(`<a class="card" href="${url}"><div><h2>${escape(title)}</h2><p>${escape(excerpt)}</p>
    <span>Try the riddle →</span></div>${banner(url)}${optional('figure.html')}</a>`)
}
page('','Riddles','<h1>Riddles</h1>'+cards.join(''))
page('about/','About','<article>'+marked.parse(read('about.md'))+'</article>')
writeFileSync('dist/logo.svg',read('logo.svg'))
writeFileSync('dist/favicon.svg',read('favicon.svg'))
