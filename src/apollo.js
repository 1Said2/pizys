import { ApolloClient, InMemoryCache, createHttpLink } from '@apollo/client';
import { setContext } from '@apollo/client/link/context';

const httpLink = createHttpLink({
  uri: 'http://localhost:4000/graphql', // URL de tu backend GraphQL
});

const authLink = setContext((_, { headers }) => {
  // Obtén el token de localStorage
  const token = localStorage.getItem('token');
  // Retorna los headers a la operación (o a la siguiente en la cadena)
  return {
    headers: {
      ...headers,
      authorization: token ? `Bearer ${token}` : "",
    }
  }
});

const client = new ApolloClient({
  link: authLink.concat(httpLink),
  cache: new InMemoryCache()
});

export default client;