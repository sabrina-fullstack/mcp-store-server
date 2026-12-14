import fs from 'node:fs'
import path from 'node:path'

const file = path.resolve('index.js')
const server = { command: 'node', args: [file] }

function save(name, settings) {
  const config = { mcpServers: { customers: settings } }
  fs.writeFileSync(name, JSON.stringify(config, null, 2))
  console.log('Fichier créé : ' + name)
}

fs.mkdirSync('.cursor', { recursive: true })
save('.cursor/mcp.json', server)
save('.mcp.json', { type: 'stdio', ...server, tools: ['*'] })