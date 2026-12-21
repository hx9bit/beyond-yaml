import {readFileSync, existsSync} from 'node:fs'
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

export {marked, loadRiddle}
