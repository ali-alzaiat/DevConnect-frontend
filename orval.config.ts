import { defineConfig } from 'orval';
import 'dotenv/config';

const cursorListQuery = {
  useQuery: true,
  useInfinite: true,
  useInfiniteQueryParam: 'cursor'
};

export default defineConfig({
  devConnect: {
    output: {
      mode: 'tags-split',
      target: 'src/api/generated',
      schemas: 'src/api/model',
      client: 'react-query',
      httpClient: 'axios',
      mock: true,
      clean: true,
      formatter: 'prettier',
      override: {
        mutator: {
          path: 'axios-instance.ts',
          name: 'customFetch'
        },
        operations: {
          // List endpoints page with ?cursor=; the extra *Infinite hooks feed
          // each page's meta.nextCursor back in as the next pageParam
          getAllProjects: { query: cursorListQuery },
          getAllArticles: { query: cursorListQuery },
          getAllSnippets: { query: cursorListQuery },
          findAllUsers: { query: cursorListQuery }
        }
      }
    },
    input: {
      target: `${process.env.VITE_BACKEND_URL}/api-yaml`
    }
  }
});
