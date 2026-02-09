import { ChromaClient } from 'chromadb';

// ChromaDB typically runs on localhost:8000 by default. 
// If the user has a local instance running on a different port/path, adjust here.
// The user requested 'offline', assuming local Chroma server.
const client = new ChromaClient({
  path: 'http://localhost:8000'
});

export const memoryService = {
  async init() {
    try {
      await client.getOrCreateCollection({
        name: "elith_context",
        metadata: { "description": "E.L.I.T.H Context Memory" }
      });
      console.log('Memory Core initialized (ChromaDB)');
    } catch (error) {
      console.warn('Failed to connect to ChromaDB. Ensure it is running locally.', error);
    }
  },

  async addContext(id: string, content: string, metadata: any = {}) {
    try {
      const collection = await client.getOrCreateCollection({ name: "elith_context" });
      await collection.add({
        ids: [id],
        documents: [content],
        metadatas: [metadata]
      });
      return true;
    } catch (error) {
      console.error('Error adding context:', error);
      return false;
    }
  },

  async queryContext(query: string, nResults: number = 5) {
    try {
      const collection = await client.getOrCreateCollection({ name: "elith_context" });
      const results = await collection.query({
        queryTexts: [query],
        nResults: nResults
      });
      return results;
    } catch (error) {
      console.error('Error querying context:', error);
      return [];
    }
  },

  async getAllContext(limit: number = 20) {
    try {
      const collection = await client.getOrCreateCollection({ name: "elith_context" });
      const results = await collection.get({
        limit: limit,
      });
      return results;
    } catch (error) {
      console.error('Error getting all context:', error);
      return { ids: [], documents: [], metadatas: [] };
    }
  }
};
