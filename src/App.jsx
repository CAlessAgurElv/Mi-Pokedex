
import { useState, useEffect } from "react";
import "./App.css";

function App() {
  const [pokemon, setPokemon] = useState([]);
  const [busqueda, setBusqueda] = useState("");
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    async function obtenerPokemon() {
      try {
        const respuesta = await fetch(
          "https://pokeapi.co/api/v2/pokemon?limit=30"
        );
        const datos = await respuesta.json();

        const detalles = await Promise.all(
          datos.results.map(async (item) => {
            const res = await fetch(item.url);
            return res.json();
          })
        );

        setPokemon(detalles);
      } catch (error) {
        console.error("Error al cargar Pokémon:", error);
      } finally {
        setCargando(false);
      }
    }

    obtenerPokemon();
  }, []);

  const filtrados = pokemon.filter((p) =>
    p.name.toLowerCase().includes(busqueda.toLowerCase())
  );

  return (
    <div className="app">
      <header>
        <h1>⚡ POKÉDEX</h1>
        <p>Explora el increíble mundo Pokémon</p>
      </header>

      <main>
        <div className="buscador">
          <input
            type="text"
            placeholder="🔎 Buscar Pokémon..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
        </div>

        {cargando ? (
          <h2 className="mensaje">Cargando Pokémon...</h2>
        ) : (
          <section className="pokemon-grid">
            {filtrados.map((p) => (
              <article className="pokemon-card" key={p.id}>
                <span className="numero">
                  #{String(p.id).padStart(3, "0")}
                </span>

                <img
                  src={p.sprites.other["official-artwork"].front_default}
                  alt={p.name}
                />

                <h2>{p.name}</h2>

                <div className="tipos">
                  {p.types.map((tipo) => (
                    <span key={tipo.type.name}>
                      {tipo.type.name}
                    </span>
                  ))}
                </div>
              </article>
            ))}
          </section>
        )}

        {!cargando && filtrados.length === 0 && (
          <h2 className="mensaje">No se encontró ese Pokémon 😢</h2>
        )}
      </main>

      <footer>
        <p>© 2026 Mi Pokédex | Creado con React y Vite ❤️</p>
      </footer>
    </div>
  );
}

export default App;
