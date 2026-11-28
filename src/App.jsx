
import { useState, useEffect } from "react";
import "./App.css";

function App() {
  const [pokemon, setPokemon] = useState([]);
  const [busqueda, setBusqueda] = useState("");
  const [tipoSeleccionado, setTipoSeleccionado] = useState("todos");
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [seleccionado, setSeleccionado] = useState(null);
  const [favoritos, setFavoritos] = useState([]);
  const [equipo, setEquipo] = useState([]);
  const [soloFavoritos, setSoloFavoritos] = useState(false);

  // CONSUMIR POKEAPI - GENERACIÓN XY (KALOS)
  useEffect(() => {
    async function obtenerPokemon() {
      try {
        setCargando(true);
        setError("");

        // Pokémon #650 al #721: los 72 Pokémon de Kalos
        const respuesta = await fetch(
          "https://pokeapi.co/api/v2/pokemon?limit=72&offset=649"
        );

        if (!respuesta.ok) {
          throw new Error("No se pudo conectar con PokéAPI");
        }

        const datos = await respuesta.json();

        // Obtener detalles de cada Pokémon
        const detalles = await Promise.all(
          datos.results.map(async (item) => {
            const res = await fetch(item.url);

            if (!res.ok) {
              throw new Error("Error al obtener un Pokémon");
            }

            return res.json();
          })
        );

        setPokemon(detalles);
      } catch (error) {
        console.error(error);
        setError(
          "No se pudieron cargar los Pokémon. Intenta nuevamente."
        );
      } finally {
        setCargando(false);
      }
    }

    obtenerPokemon();
  }, []);

  // FILTRAR POKÉMON
  const filtrados = pokemon.filter((p) => {
    const coincideNombre = p.name
      .toLowerCase()
      .includes(busqueda.toLowerCase());

    const coincideTipo =
      tipoSeleccionado === "todos" ||
      p.types.some(
        (t) => t.type.name === tipoSeleccionado
      );

    const coincideFavorito =
      !soloFavoritos || favoritos.includes(p.id);

    return (
      coincideNombre &&
      coincideTipo &&
      coincideFavorito
    );
  });

  // TIPOS DISPONIBLES
  const tipos = [
    "todos",
    ...new Set(
      pokemon.flatMap((p) =>
        p.types.map((t) => t.type.name)
      )
    ),
  ];

  // FAVORITOS
  function alternarFavorito(id) {
    setFavoritos((actuales) =>
      actuales.includes(id)
        ? actuales.filter((favorito) => favorito !== id)
        : [...actuales, id]
    );
  }

  // EQUIPO POKÉMON
  function alternarEquipo(id) {
    setEquipo((actual) => {
      if (actual.includes(id)) {
        return actual.filter((item) => item !== id);
      }

      if (actual.length >= 6) {
        alert("¡Tu equipo ya tiene 6 Pokémon!");
        return actual;
      }

      return [...actual, id];
    });
  }

  // OBTENER IMAGEN OFICIAL
  function obtenerImagen(p) {
    return (
      p.sprites.other?.["official-artwork"]?.front_default ||
      p.sprites.front_default
    );
  }

  return (
    <div className="app">

      {/* ENCABEZADO */}
      <header>
        <span className="subtitulo">
          POKEMON DIGITAL DATABASE
        </span>

        <h1>⚡ POKÉDEX NEXUS</h1>

        <p>Explora, descubre y colecciona Pokémon</p>

        <div className="estadisticas">
          <div>
            <strong>{pokemon.length}</strong>
            <span>Pokémon cargados</span>
          </div>

          <div>
            <strong>{favoritos.length}</strong>
            <span>Favoritos</span>
          </div>

          <div>
            <strong>{equipo.length}/6</strong>
            <span>Mi equipo</span>
          </div>
        </div>
      </header>

      <main>

        {/* BUSCADOR */}
        <div className="buscador">
          <input
            type="text"
            placeholder="🔎 Busca por nombre..."
            value={busqueda}
            onChange={(e) =>
              setBusqueda(e.target.value)
            }
          />
        </div>

        {/* FILTROS */}
        <section className="panel-filtros">
          <div className="filtros">
            {tipos.map((tipo) => (
              <button
                key={tipo}
                className={
                  tipoSeleccionado === tipo
                    ? "activo"
                    : ""
                }
                onClick={() =>
                  setTipoSeleccionado(tipo)
                }
              >
                {tipo === "todos" ? "Todos" : tipo}
              </button>
            ))}
          </div>

          <button
            className={`favoritos-filtro ${
              soloFavoritos ? "activo" : ""
            }`}
            onClick={() =>
              setSoloFavoritos(!soloFavoritos)
            }
          >
            ❤️ {soloFavoritos ? "Ver todos" : "Mis favoritos"}
          </button>
        </section>

        {/* EQUIPO */}
        <section className="equipo-panel">
          <h2>⚔️ MI EQUIPO POKÉMON</h2>

          <div className="equipo-grid">
            {Array.from({ length: 6 }).map(
              (_, index) => {
                const miembro = pokemon.find(
                  (p) => p.id === equipo[index]
                );

                return (
                  <div
                    className="equipo-slot"
                    key={index}
                  >
                    {miembro ? (
                      <>
                        <img
                          src={obtenerImagen(miembro)}
                          alt={miembro.name}
                        />

                        <span>{miembro.name}</span>

                        <button
                          onClick={() =>
                            alternarEquipo(miembro.id)
                          }
                        >
                          ×
                        </button>
                      </>
                    ) : (
                      <span>+</span>
                    )}
                  </div>
                );
              }
            )}
          </div>
        </section>

        {/* CARGA */}
        {cargando && (
          <h2 className="mensaje">
            ⚡ Sincronizando Pokédex de Kalos...
          </h2>
        )}

        {/* ERROR */}
        {error && (
          <div className="mensaje">
            <p>{error}</p>

            <button
              onClick={() => window.location.reload()}
            >
              Intentar nuevamente
            </button>
          </div>
        )}

        {/* TARJETAS */}
        {!cargando && !error && (
          <>
            <div className="resultados">
              <h2>Pokémon de la región Kalos</h2>
              <span>{filtrados.length} resultados</span>
            </div>

            <section className="pokemon-grid">
              {filtrados.map((p) => (
                <article
                  className="pokemon-card"
                  key={p.id}
                >
                  <span className="numero">
                    #{String(p.id).padStart(3, "0")}
                  </span>

                  <button
                    className="favorito-btn"
                    onClick={() =>
                      alternarFavorito(p.id)
                    }
                    aria-label="Agregar a favoritos"
                  >
                    {favoritos.includes(p.id)
                      ? "❤️"
                      : "🤍"}
                  </button>

                  <img
                    src={obtenerImagen(p)}
                    alt={p.name}
                    loading="lazy"
                  />

                  <h2>{p.name}</h2>

                  <div className="tipos">
                    {p.types.map((tipo) => (
                      <span
                        key={tipo.type.name}
                      >
                        {tipo.type.name}
                      </span>
                    ))}
                  </div>

                  <div className="tarjeta-acciones">
                    <button
                      onClick={() =>
                        setSeleccionado(p)
                      }
                    >
                      Ver detalles
                    </button>

                    <button
                      className={
                        equipo.includes(p.id)
                          ? "en-equipo"
                          : ""
                      }
                      onClick={() =>
                        alternarEquipo(p.id)
                      }
                    >
                      {equipo.includes(p.id)
                        ? "En equipo ✓"
                        : "+ Equipo"}
                    </button>
                  </div>
                </article>
              ))}
            </section>

            {filtrados.length === 0 && (
              <h2 className="mensaje">
                No se encontraron Pokémon 😢
              </h2>
            )}
          </>
        )}
      </main>

      {/* MODAL DE DETALLES */}
      {seleccionado && (
        <div
          className="modal-fondo"
          onClick={() => setSeleccionado(null)}
        >
          <div
            className="modal-pokemon"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="cerrar-modal"
              onClick={() => setSeleccionado(null)}
            >
              ✕
            </button>

            <span className="numero">
              #{String(seleccionado.id).padStart(3, "0")}
            </span>

            <img
              src={obtenerImagen(seleccionado)}
              alt={seleccionado.name}
            />

            <h2>{seleccionado.name}</h2>

            <div className="tipos">
              {seleccionado.types.map((tipo) => (
                <span key={tipo.type.name}>
                  {tipo.type.name}
                </span>
              ))}
            </div>

            <h3>📊 Estadísticas de combate</h3>

            <div className="stats">
              {seleccionado.stats.map((stat) => (
                <div
                  className="stat"
                  key={stat.stat.name}
                >
                  <span>
                    {stat.stat.name.replace("-", " ")}
                  </span>

                  <strong>{stat.base_stat}</strong>

                  <div className="barra">
                    <div
                      style={{
                        width: `${Math.min(
                          (stat.base_stat / 255) * 100,
                          100
                        )}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="datos-extra">
              <p>
                📏 Altura: {seleccionado.height / 10} m
              </p>

              <p>
                ⚖️ Peso: {seleccionado.weight / 10} kg
              </p>

              <p>
                ⭐ Experiencia base:{" "}
                {seleccionado.base_experience ?? "N/D"}
              </p>
            </div>

            <button
              className="mega-button"
              onClick={() =>
                alert(
                  "¡Próximamente! Sistema de megaevoluciones."
                )
              }
            >
              💎 Mega evolución
            </button>
          </div>
        </div>
      )}

      {/* PIE DE PÁGINA */}
      <footer>
        <p>© 2026 POKÉDEX NEXUS</p>

        <span>
          Desarrollado con React + Vite + PokéAPI ❤️
        </span>
      </footer>
    </div>
  );
}

export default App;
