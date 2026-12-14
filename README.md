# MCP Store Server

An MCP (Model Context Protocol) server that lets an AI assistant manage a small store: customers, products and sales, through a REST API.

## What it does
- **Express API** (`api.js`, port 4000): full CRUD for customers and products
- **MCP server** (`index.js`): 15 tools the AI can call, for example
  - `get_customers`, `create_customer`, `update_customer`, `delete_customer`
  - `get_products`, `create_product`, `update_price`, `delete_product`
  - `sell_product`: checks the stock, then lowers it
  - `store_report`: counts customers and products, and lists out-of-stock items
- Input validation with **zod**, and destructive tools marked with `destructiveHint`

## Example
> "Sell 2 mixers": the AI calls `get_products`, then `sell_product`, and answers "Sold! 3 left in stock".

## Tech stack
Node.js, Express, @modelcontextprotocol/server, zod

## Run it
```bash
npm install
npm run api       # start the API on http://localhost:4000
npm run inspect   # test the tools in MCP Inspector
node connect.js   # connect the server to your AI editor
