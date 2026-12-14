import { McpServer } from '@modelcontextprotocol/server'
import { serveStdio } from '@modelcontextprotocol/server/stdio'
import { z } from 'zod'

const API = 'http://localhost:4000'

function answer(text) {
  return { content: [{ type: 'text', text: text }] }
}

function fail(text) {
  return { isError: true, content: [{ type: 'text', text: text }] }
}

function send(method, path, data) {
  return fetch(API + path, {
    method: method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  })
}

function createServer() {
  const server = new McpServer({ name: 'customers', version: '1.0.0' })

  server.registerTool(
    'get_customers',
    { description: 'Returns the list of all customers' },
    async () => {
      const res = await fetch(API + '/customers')
      const customers = await res.json()
      return answer(JSON.stringify(customers))
    }
  )

  server.registerTool(
    'get_customer',
    {
      description: 'Returns one customer by id',
      inputSchema: z.object({ id: z.number() })
    },
    async ({ id }) => {
      const res = await fetch(API + '/customers/' + id)
      if (!res.ok) return fail('Aucun client avec le numéro ' + id)
      const customer = await res.json()
      return answer(JSON.stringify(customer))
    }
  )

  server.registerTool(
    'create_customer',
    {
      description: 'Adds a new customer. The id is created automatically',
      inputSchema: z.object({
        name: z.string().min(1),
        email: z.email(),
        city: z.string().min(1)
      })
    },
    async ({ name, email, city }) => {
      const res = await send('POST', '/customers', { name, email, city })
      if (!res.ok) return fail('Le client n\'a pas été ajouté')
      const customer = await res.json()
      return answer('Client ajouté, numéro ' + customer.id + ' : ' + customer.name)
    }
  )

  server.registerTool(
    'update_customer',
    {
      description: 'Updates a customer. Send only the fields that change',
      inputSchema: z.object({
        id: z.number(),
        name: z.string().min(1).optional(),
        email: z.email().optional(),
        city: z.string().min(1).optional()
      })
    },
    async ({ id, name, email, city }) => {
      const res = await send('PATCH', '/customers/' + id, { name, email, city })
      if (!res.ok) return fail('Aucun client avec le numéro ' + id)
      const customer = await res.json()
      return answer('Client modifié : ' + JSON.stringify(customer))
    }
  )

  server.registerTool(
    'delete_customer',
    {
      description: 'Deletes a customer forever. Ask the user to confirm first',
      inputSchema: z.object({ id: z.number() }),
      annotations: { destructiveHint: true }
    },
    async ({ id }) => {
      const res = await send('DELETE', '/customers/' + id)
      if (!res.ok) return fail('Aucun client avec le numéro ' + id)
      const customer = await res.json()
      return answer('Client supprimé : ' + customer.name)
    }
  )

  server.registerTool(
    'count_customers',
    { description: 'Compte le nombre de clients' },
    async () => {
      const res = await fetch(API + '/customers')
      const customers = await res.json()
      return answer('Nombre de clients : ' + customers.length)
    }
  )

  server.registerTool(
    'get_products',
    { description: 'Returns the list of all products in the store' },
    async () => {
      const res = await fetch(API + '/products')
      const products = await res.json()
      return answer(JSON.stringify(products))
    }
  )

  server.registerTool(
    'get_product',
    {
      description: 'Returns one product by id',
      inputSchema: z.object({ id: z.number() })
    },
    async ({ id }) => {
      const res = await fetch(API + '/products/' + id)
      if (!res.ok) return fail('Aucun produit avec le numéro ' + id)
      const product = await res.json()
      return answer(product.name + ' coûte ' + product.price + ' shekels')
    }
  )

  server.registerTool(
    'customers_in_city',
    {
      description: 'Returns the customers who live in a city',
      inputSchema: z.object({ city: z.string().min(1) })
    },
    async ({ city }) => {
      const res = await fetch(API + '/customers')
      const customers = await res.json()
      const found = customers.filter(c => c.city === city)
      if (found.length === 0) return answer('Aucun client à ' + city)
      const names = found.map(c => c.name)
      return answer(names.join(', '))
    }
  )

  server.registerTool(
    'create_product',
    {
      description: 'Adds a new product to the store',
      inputSchema: z.object({
        name: z.string().min(1),
        price: z.number().min(1),
        stock: z.number().min(0)
      })
    },
    async ({ name, price, stock }) => {
      const res = await send('POST', '/products', { name, price, stock })
      if (!res.ok) return fail("Le produit n'a pas été ajouté")
      const product = await res.json()
      return answer('Produit ajouté, numéro ' + product.id)
    }
  )

  server.registerTool(
    'update_price',
    {
      description: 'Changes the price of an existing product',
      inputSchema: z.object({ id: z.number(), price: z.number().min(1) })
    },
    async ({ id, price }) => {
      const res = await send('PATCH', '/products/' + id, { price })
      if (!res.ok) return fail('Aucun produit avec le numéro ' + id)
      const product = await res.json()
      return answer('Le nouveau prix : ' + product.price)
    }
  )
  server.registerTool(
    'delete_product',
    {
      description: 'Deletes a product from the store. Always ask the user to confirm before deleting.',
      inputSchema: z.object({ id: z.number() }),
      annotations: { destructiveHint: true }
    },
    async ({ id }) => {
      const res = await send('DELETE', '/products/' + id)
      if (!res.ok) return fail('Aucun produit avec le numéro ' + id)
      const product = await res.json()
      return answer('Produit supprimé : ' + product.name)
    }
  )
  server.registerTool(
    'customer_email',
    {
      description: 'Returns the email of a customer by id',
      inputSchema: z.object({ id: z.number() })
    },
    async ({ id }) => {
      const res = await fetch(API + '/customers/' + id)
      if (!res.ok) return fail('Aucun client avec le numéro ' + id)
      const customer = await res.json()
      return answer("L'email est " + customer.email)
    }
  )
  server.registerTool(
    'sell_product',
    {
      description: 'Sells a product and lowers the stock',
      inputSchema: z.object({
        id: z.number(),
        amount: z.number().min(1)
      })
    },
    async ({ id, amount }) => {
      const res = await fetch(API + '/products/' + id)
      if (!res.ok) return fail('Aucun produit avec le numéro ' + id)
      const product = await res.json()
      if (product.stock < amount) return fail('Pas assez de stock')
      const stock = product.stock - amount
      const saved = await send('PATCH', '/products/' + id, { stock })
      if (!saved.ok) return fail("La vente n'a pas été enregistrée")
      return answer('Vendu ! Il reste en stock : ' + stock)
    }
  )
  server.registerTool(
    'store_report',
    { description: 'Returns a short report about the store' },
    async () => {
      const res1 = await fetch(API + '/customers')
      const customers = await res1.json()
      const res2 = await fetch(API + '/products')
      const products = await res2.json()
      const missing = products.filter(p => p.stock === 0)
      const names = missing.map(p => p.name)
      return answer('Clients : ' + customers.length +
        ', produits : ' + products.length +
        ', en rupture de stock : ' + names.join(', '))
    }
  )



  return server
}

serveStdio(createServer)
console.error('Le serveur tourne...')