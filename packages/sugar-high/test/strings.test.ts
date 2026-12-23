import { describe, expect, it } from 'vitest'
import { SugarHigh, tokenize } from '../lib/core.js'
import { configs } from '../lib/presets/configs.js'

const named = (code: string, lang: string) =>
  tokenize(code, configs[lang]).map(([type, value]) => [SugarHigh.TokenTypes[type], value])

// Each literal must stay one string token, and the code after it must not be a string.
const cases: Array<[lang: string, literal: string, after: string]> = [
  ['go', '`a"b // c`', 'x := 1'],
  ['go', '`a\\`', 'x := 1'],
  ['kotlin', '"""a\n"b\n"""', 'val y = 1'],
  ['kotlin', '"""a\\"""', 'val y = 1'],
  ['csharp', '@"a\\"', 'var y = 1;'],
  ['csharp', '@"say ""hi"""', 'var y = 1;'],
  ['csharp', '$@"a\\{x}"', 'var y = 1;'],
  ['csharp', '"""a "" b"""', 'var y = 1;'],
  ['csharp', '""""a """ b""""', 'var y = 1;'],
  ['powershell', '"C:\\Temp\\"', '$y = 1'],
  ['powershell', '"say `"hi`""', '$y = 1'],
  ['powershell', "'C:\\Temp\\'", '$y = 1'],
  ['powershell', '@"\n{ "path": "C:\\" }\n"@', '$y = 1'],
  ['shell', "'\\'", 'x=1'],
  ['shell', "$'it\\'s'", 'x=1'],
  ['toml', "'C:\\Temp\\'", 'x = 1'],
  ['toml', "'''\nit's in C:\\Temp\\'''", 'x = 1'],
  ['yaml', "'C:\\Temp\\'", 'x: 1'],
]

describe('language string literals', () => {
  it.each(cases)('%s closes %j', (lang, literal, after) => {
    const code = `${literal}\n${after}`
    const tokens = named(code, lang)
    expect(tokens.map(([, value]) => value).join('')).toBe(code)
    expect(tokens).toContainEqual(['string', literal])
    const rest = tokens.slice(tokens.findIndex(([, value]) => value === '\n') + 1)
    expect(rest.filter(([type]) => type === 'string')).toEqual([])
  })

  it('does not open a shell string at an escaped quote', () => {
    const tokens = named("echo 'it'\\''s' \\\"\nx=1", 'shell')
    expect(tokens.filter(([type]) => type === 'string').map(([, value]) => value)).toEqual([
      "'it'", "\\'", "'s'", '\\"',
    ])
  })

  it.each([
    ['toml', "'a b' = 'C:\\'\nx = 1"],
    ['yaml', "'a b': 'C:\\'\nx: 1"],
  ])('%s keeps single-quoted keys as properties', (lang, code) => {
    const tokens = named(code, lang)
    expect(tokens.filter(([type]) => type === 'property')).toEqual([['property', "'a b'"], ['property', 'x']])
  })

  it.each([
    ['go', '`open'],
    ['kotlin', '"""open'],
    ['csharp', '@"open'],
  ])('%s keeps an unclosed literal to the end', (lang, code) => {
    expect(named(code, lang)).toEqual([['string', code]])
  })
})
