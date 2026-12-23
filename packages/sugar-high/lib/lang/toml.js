// @ts-check
import { onCommentEnd, onCommentStart } from '../presets/hash-comment-base.js'
import { literal } from '../presets/strings.js'
export const keywords = new Set(['false','true'])
export const keys = '='
export { onCommentEnd, onCommentStart }

// Literal strings have no escapes. Quoted keys still go through the default strings.
export const onLiteral = literal("'", /'''[\s\S]*?(?:'{3,5}|$)/, /'[^'\r\n]*'(?![ \t]*=)/)
