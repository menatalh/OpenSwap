# OpenSwap

An AI assistant that helps users find open-source
alternatives to popular software.

It uses the **search_swaps** tool to search the local [database](store/swaps.json) when recommending alternatives. It bases its recommendations on the database results rather than its memory.


## Tools

1. **`search_swaps`:** Search a local [database](store/swaps.json) of open-source software alternatives to a specified product.

   Parameters:
   - `query` (string, required): Only the name of the product to find open-source software alternatives for. It does not include any requirements or other words.

## Getting started

1. Install the dependencies:

   ```bash
   npm install
   ```

2. Create a `.env` file in the project root:

   ```ini
   AI_KEY=your-api-key
   AI_URL=your-provider-base-url
   AI_MODEL=your-model-name
   ```

3. Start the server and the client:

   ```bash
   npm start
   ```

4. Open the URL that Vite prints.