import express from 'express'

const app = express()
app.use(express.json())

const customers = [
  { id: 1, name: 'Dana', email: 'dana@example.com', city: 'Haïfa' },
  { id: 2, name: 'Noam', email: 'noam@example.com', city: 'Tel Aviv' },
  { id: 3, name: 'Maya', email: 'maya@example.com', city: 'Haïfa' }
]
let nextCustomerId = 4

app.get('/customers', (req, res) => {
  res.json(customers)
})

app.get('/customers/:id', (req, res) => {
  const id = Number(req.params.id)
  const customer = customers.find(c => c.id === id)
  if (!customer) return res.status(404).json({ error: 'not found' })
  res.json(customer)
})

app.post('/customers', (req, res) => {
  const { name, email, city } = req.body
  if (!name || !email || !city) {
    return res.status(400).json({ error: 'missing data' })
  }
  const customer = { id: nextCustomerId++, name, email, city }
  customers.push(customer)
  res.status(201).json(customer)
})

app.patch('/customers/:id', (req, res) => {
  const id = Number(req.params.id)
  const customer = customers.find(c => c.id === id)
  if (!customer) return res.status(404).json({ error: 'not found' })
  const { name, email, city } = req.body
  if (name !== undefined) customer.name = name
  if (email !== undefined) customer.email = email
  if (city !== undefined) customer.city = city
  res.json(customer)
})

app.delete('/customers/:id', (req, res) => {
  const id = Number(req.params.id)
  const index = customers.findIndex(c => c.id === id)
  if (index === -1) return res.status(404).json({ error: 'not found' })
  const deleted = customers.splice(index, 1)[0]
  res.json(deleted)
})

let products = [
  { id: 1, name: 'mixeur', price: 120, stock: 5 },
  { id: 2, name: 'machine à café', price: 80, stock: 0 },
  { id: 3, name: 'écran', price: 900, stock: 2 },
];
let nextProductId = 4;

app.get('/products', (req, res) => res.json(products));

app.get('/products/:id', (req, res) => {
  const p = products.find(x => x.id === Number(req.params.id));
  if (!p) return res.status(404).json({ error: 'Produit introuvable' });
  res.json(p);
});

app.post('/products', (req, res) => {
  const { name, price, stock } = req.body;
  if (!name || price === undefined) return res.status(400).json({ error: 'Il manque name ou price' });
  const p = { id: nextProductId++, name, price, stock: stock ?? 0 };
  products.push(p);
  res.status(201).json(p);
});

app.patch('/products/:id', (req, res) => {
  const p = products.find(x => x.id === Number(req.params.id));
  if (!p) return res.status(404).json({ error: 'Produit introuvable' });
  const { name, price, stock } = req.body;
  if (name !== undefined) p.name = name;
  if (price !== undefined) p.price = price;
  if (stock !== undefined) p.stock = stock;
  res.json(p);
});

app.delete('/products/:id', (req, res) => {
  const i = products.findIndex(x => x.id === Number(req.params.id));
  if (i === -1) return res.status(404).json({ error: 'Produit introuvable' });
  const [p] = products.splice(i, 1);
  res.json(p);
});

app.listen(4000, () => console.log('API sur http://localhost:4000'))