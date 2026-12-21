import {existsSync, readFileSync} from 'node:fs'
import katex from 'katex'
import {loadRiddle, marked} from '../riddles.mjs'

// Read NUL-separated paths from git diff so whitespace in filenames is safe.
function changedRiddles() {
  const paths = readFileSync(0, 'utf8').split('\0').filter(Boolean)
  const folders = new Set(paths.map(path => path.split('/').slice(0, 3).join('/') + '/'))
  return [...folders].filter(existsSync)
}

function checkMarkdown(text) {
  marked.walkTokens(marked.lexer(text), token => {
    if (token.type === 'inlineMath' || token.type === 'displayMath') {
      katex.renderToString(token.text, {displayMode: token.type === 'displayMath', throwOnError: true})
    }
  })
}

function validateRiddle(dir) {
  const {problem, sections} = loadRiddle(dir)
  const [title, ...body] = problem.trim().split('\n')
  if (!/^# \S/.test(title) || !body.join('').trim()) {
    throw Error('Expected a # Title followed by a problem statement')
  }
  const solutions = sections.filter(section => section.label === 'Solution')
  if (solutions.length !== 1 || !solutions[0].text.trim()) {
    throw Error('Expected exactly one nonempty Solution section')
  }
  checkMarkdown(problem)
  for (const section of sections) {
    if (!section.lean) checkMarkdown(section.text)
  }
}

const folders = changedRiddles()
if (!folders.length) console.log('No changed riddles.')
for (const dir of folders) {
  console.log('Checking', dir)
  try {
    validateRiddle(dir)
  } catch (error) {
    console.error(dir, error.message)
    process.exitCode = 1
  }
}
