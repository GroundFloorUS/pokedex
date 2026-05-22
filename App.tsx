import { ApolloClient, gql, HttpLink, InMemoryCache } from '@apollo/client';
import { ApolloProvider, useQuery } from '@apollo/client/react';
import { StatusBar } from 'expo-status-bar';
import {
  ActivityIndicator,
  Image,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useEffect, useState } from 'react';

const POKEAPI_GRAPHQL_URI = 'https://graphql.pokeapi.co/v1beta2';

const client = new ApolloClient({
  link: new HttpLink({ uri: POKEAPI_GRAPHQL_URI }),
  cache: new InMemoryCache(),
});

const GET_POKEMON_LIST = gql`
  query GetPokemonList {
    pokemon(limit: 10, order_by: { id: asc }) {
      id
      name
    }
  }
`;

const GET_POKEMON_DETAILS = gql`
  query GetPokemonDetails($ids: [Int!]!) {
    pokemon(where: { id: { _in: $ids } }, order_by: { id: asc }) {
      id
      name
      height
      weight
      pokemontypes {
        type {
          name
        }
      }
      pokemonsprites(limit: 1) {
        sprites
      }
      pokemonabilities(limit: 10) {
        is_hidden
        slot
        ability {
          name
          generation {
            name
          }
        }
      }
      pokemonstats {
        base_stat
        effort
        stat {
          name
        }
      }
      pokemonmoves(limit: 10) {
        move {
          name
          type {
            name
          }
          power
          accuracy
          pp
          priority
        }
        movelearnmethod {
          name
        }
        level
        versiongroup {
          name
        }
      }
      pokemonforms(limit: 5) {
        form_name
        form_order
        is_battle_only
        is_default
        is_mega
        name
        order
        versiongroup {
          name
        }
      }
      pokemonitems(limit: 5) {
        item {
          name
          cost
          fling_power
        }
        version {
          name
        }
      }
      pokemongameindices(limit: 5) {
        game_index
        version {
          name
        }
      }
      pokemoncries {
        cries
      }
      pokemontypepasts {
        slot
        type {
          name
        }
        generation {
          name
        }
      }
      pokemonabilitypasts {
        slot
        is_hidden
        ability {
          name
        }
        generation {
          name
        }
      }
      pokemonspecy {
        capture_rate
        base_happiness
        gender_rate
        hatch_counter
        has_gender_differences
        is_baby
        is_legendary
        is_mythical
        forms_switchable
        evolution_chain_id
        evolves_from_species_id
        pokemoncolor {
          name
        }
        pokemonshape {
          name
        }
        pokemonhabitat {
          name
        }
        generation {
          name
        }
        growthrate {
          name
        }
        pokemonspeciesnames {
          name
          language {
            name
          }
        }
        pokemonspeciesflavortexts(limit: 3) {
          flavor_text
          language {
            name
          }
          version {
            name
          }
        }
        pokemonspeciesdescriptions(limit: 2) {
          description
          language {
            name
          }
        }
        pokemondexnumbers(limit: 5) {
          pokedex_number
          pokedex {
            name
          }
        }
        pokemonegggroups {
          egggroup {
            name
          }
        }
        pokemonevolutions(limit: 5) {
          min_level
          min_happiness
          min_affection
          min_beauty
          trade_species_id
          evolutiontrigger {
            name
          }
        }
      }
    }
  }
`;

interface PokemonListItem {
  id: number;
  name: string;
}

interface PokemonSprites {
  front_default?: string | null;
}

interface PokemonDetail {
  id: number;
  name: string;
  height: number;
  weight: number;
  pokemontypes: { type: { name: string } }[];
  pokemonsprites: { sprites: PokemonSprites }[];
}

interface GetPokemonListData {
  pokemon: PokemonListItem[];
}

interface GetPokemonDetailsData {
  pokemon: PokemonDetail[];
}

interface GetPokemonDetailsVariables {
  ids: number[];
}

function PokedexScreen() {
  const [loading, setLoading] = useState(true);

  const {
    data: listData,
    loading: listLoading,
    error: listError,
  } = useQuery(GET_POKEMON_LIST);

  const ids =
    listData?.pokemon.slice(0, 3).map((pokemon: PokemonListItem) => pokemon.id) ??
    [];

  const {
    data: detailsData,
    loading: detailsLoading,
    error: detailsError,
  } = useQuery(
    GET_POKEMON_DETAILS,
    {
      variables: { ids },
      skip: ids.length === 0,
    },
  );

  useEffect(()=>{
    if (listLoading || detailsLoading) {
      setLoading(true);
    } else {
      setLoading(false);
    }
  })

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" />
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  const pokemon = detailsData?.pokemon ?? [];

  if (pokemon.length === 0) {
    return (
      <View style={styles.centered}>
        <Text style={styles.emptyText}>No Pokémon found.</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { flex: 0}]}>
      <Text style={styles.title}>Pokédex</Text>
      <View style={styles.listContent}>
        <View style={styles.card}>
                <Image source={{ uri: pokemon[0].pokemonsprites[0].sprites.front_default }} style={styles.sprite} />
              <View style={styles.cardBody}>
                <Text style={styles.pokemonId}>{pokemon[0].id}</Text>
                <Text style={styles.pokemonName}>{pokemon[0].name}</Text>
                <Text style={styles.pokemonTypes}>{pokemon[0].pokemontypes.map((type) => type.type.name).join(', ')}</Text>
                <Text style={styles.pokemonStats}>
                  {(pokemon[0].height) + (pokemon[0].weight)}
                </Text>
              </View>
          </View>
          <View style={styles.card}>
              <Image source={{ uri: pokemon[1].pokemonsprites[0].sprites.front_default }} style={styles.sprite} />
            <View style={styles.cardBody}>
              <Text style={styles.pokemonId}>{pokemon[1].id}</Text>
              <Text style={styles.pokemonName}>{pokemon[1].name}</Text>
              <Text style={styles.pokemonTypes}>{pokemon[1].pokemontypes.map((type) => type.type.name).join(', ')}</Text>
              <Text style={styles.pokemonStats}>
                {(pokemon[1].height) + (pokemon[1].weight)}
              </Text>
            </View>
        </View>
        <View style={styles.card}>
              <Image source={{ uri: pokemon[2].pokemonsprites[0].sprites.front_default }} style={styles.sprite} />
            <View style={styles.cardBody}>
              <Text style={styles.pokemonId}>{pokemon[2].id}</Text>
              <Text style={styles.pokemonName}>{pokemon[2].name}</Text>
              <Text style={styles.pokemonTypes}>{pokemon[2].pokemontypes.map((type) => type.type.name).join(', ')}</Text>
              <Text style={styles.pokemonStats}>
                {(pokemon[2].height) + (pokemon[2].weight)}
              </Text>
            </View>
        </View>
      </View>
    </View>
  );
}

export default function App() {
  return (
    <ApolloProvider client={client}>
      <PokedexScreen />
      <StatusBar style="auto" />
    </ApolloProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#f5f5f5',
    paddingTop: 60,
  },
  centered: {
    backgroundColor: '#f5f5f5',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 16,
    color: '#1a1a1a',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    alignItems: 'center',
  },
  sprite: {
    width: '100%',
    height: 96,
    marginRight: 16,
  },
  spritePlaceholder: {
    width: 96,
    height: 96,
    marginRight: 16,
    backgroundColor: '#eee',
    borderRadius: 8,
  },
  cardBody: {
    flex: 1,
  },
  pokemonId: {
    fontSize: 14,
    color: '#666',
    marginBottom: 2,
  },
  pokemonName: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 4,
  },
  pokemonTypes: {
    fontSize: 14,
    color: '#444',
    marginBottom: 4,
  },
  pokemonStats: {
    fontSize: 13,
    color: '#666',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#666',
  },
  emptyText: {
    fontSize: 16,
    color: '#666',
  },
});
