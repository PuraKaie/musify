// el link al backend

const API_BASE = "http://localhost:8080";

//iniciamos variables

let usuarioActual = null;
let playlistSeleccionada = null;
let cancionActual = null;

//Todos los elementos del html
const vistaPublica = document.querySelector("#vistaPublica");
const vistaPlaylist = document.querySelector("#vistaPlaylist");
const formLogin = document.querySelector("#formLogin");
const formRegistro = document.querySelector("#formRegistro");
const formNuevaPlaylist = document.querySelector("#formNuevaPlaylist");
const loginUsuario = document.querySelector("#loginUsuario");
const loginPassword = document.querySelector("#loginPassword");
const loginError = document.querySelector("#loginError");
const regUsuario = document.querySelector("#regUsuario");
const regEmail = document.querySelector("#regEmail");
const regPassword = document.querySelector("#regPassword");
const regPasswordRepetir = document.querySelector("#regPasswordRepetir");
const registroOk = document.querySelector("#registroOk");
const registroError = document.querySelector("#registroError");
const btnLogout = document.querySelector("#btnLogout");
const btnNuevaPlaylist = document.querySelector("#btnNuevaPlaylist");
const btnCancelarModal = document.querySelector("#btnCancelarModal");
const contenedorPlaylists = document.querySelector("#contenedorPlaylists");
const contenedorCancionesPlaylist = document.querySelector("#contenedorCancionesPlaylist");
const tituloPlaylist = document.querySelector("#tituloPlaylist");
const descPlaylist = document.querySelector("#descPlaylist");
const textoUsuario = document.querySelector("#textoUsuario");
const inputBusquedaGlobal = document.querySelector("#inputBusquedaGlobal");
const resultadosBusqueda = document.querySelector("#resultadosBusqueda");
const modalNuevaPlaylist = document.querySelector("#modalNuevaPlaylist");
const modalOverlay = document.querySelector(".modal__overlay");
const inputNombrePlaylist = document.querySelector("#inputNombrePlaylist");
const inputDescPlaylist = document.querySelector("#inputDescPlaylist");
const audio = document.querySelector("#audio");
const btnPlayPause = document.querySelector("#btnPlayPause");
const btnPrev = document.querySelector("#btnPrev");
const btnNext = document.querySelector("#btnNext");
const barraProgreso = document.querySelector("#barraProgreso");
const barraVolumen = document.querySelector("#barraVolumen");
const playerTitulo = document.querySelector("#playerTitulo");
const playerArtista = document.querySelector("#playerArtista");
const playerCover = document.querySelector("#playerCover");
const tActual = document.querySelector("#tActual");
const tTotal = document.querySelector("#tTotal");

//funcion de iniciar app
function iniciarApp() {
  //creamos todos los eventos con sus funciones q luego definiremos fuera de esta funcion para no saturar esta
  formLogin.addEventListener("submit", manejarLogin);
  formRegistro.addEventListener("submit", manejarRegistro);
  btnLogout.addEventListener("click", manejarLogout);
  btnNuevaPlaylist.addEventListener("click", abrirModalNuevaPlaylist);
  btnCancelarModal.addEventListener("click", cerrarModalNuevaPlaylist);
  formNuevaPlaylist.addEventListener("submit", manejarCrearPlaylist);
  modalOverlay.addEventListener("click", cerrarModalNuevaPlaylist);
  inputBusquedaGlobal.addEventListener("input", manejarBusqueda);
  btnPlayPause.addEventListener("click", togglePlayPause);
  btnPrev.addEventListener("click", cancionAnterior);
  btnNext.addEventListener("click", cancionSiguiente);
  barraProgreso.addEventListener("input", cambiarProgreso);
  barraVolumen.addEventListener("input", cambiarVolumen);
  // Cerrar dropdown de búsqueda al hacer click fuera
  document.addEventListener("click", function(e) {
    if (!inputBusquedaGlobal.contains(e.target) && !resultadosBusqueda.contains(e.target)) {
      resultadosBusqueda.classList.add("oculto");
    }
  });
  audio.addEventListener("timeupdate", actualizarProgreso);
  audio.addEventListener("loadedmetadata", actualizarDuracionTotal);
  audio.addEventListener("ended", cancionSiguiente);

  // Inicia el volumen
  audio.volume = barraVolumen.value;
}

//async function para poder utilizar los awaits
async function manejarLogin(event) {
  event.preventDefault();
  loginError.classList.add("oculto");

  const datos = {
    nombreUsuario: loginUsuario.value,
    password: loginPassword.value
  };
//try catch para que si el server no va o hay error q muestre mensaje de error y el await para esperar la respuesta del server para que no haya cosas pendientes luego
  try {
    const respuesta = await fetch(`${API_BASE}/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(datos)
    });

    if (!respuesta.ok) {
      loginError.classList.remove("oculto");
      return;
    }

    const usuario = await respuesta.json();
    usuarioActual = usuario;
    textoUsuario.textContent = usuario.nombreUsuario;

    mostrarVistaPrivada();
    await cargarPlaylists();

  } catch (error) {
    console.error("Error en login:", error);
    loginError.classList.remove("oculto");
  }
}

async function manejarRegistro(event) {
  event.preventDefault();

  if (regPassword.value !== regPasswordRepetir.value) {
    registroError.textContent = "Las contraseñas no coinciden";
    registroError.classList.remove("oculto");
    registroOk.classList.add("oculto");
    return;
  }

  const datos = {
    nombreUsuario: regUsuario.value,
    email: regEmail.value,
    password: regPassword.value
  };

  try {
    const respuesta = await fetch(`${API_BASE}/auth/registro`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(datos)
    });

    if (!respuesta.ok) {
      registroError.textContent = "No se ha podido registrar. Usuario o email ya existen.";
      registroError.classList.remove("oculto");
      registroOk.classList.add("oculto");
      return;
    }
    registroOk.classList.remove("oculto");
    registroError.classList.add("oculto");
    formRegistro.reset();

  } catch (error) {
    console.error("Error en registro:", error);
    registroError.textContent = "Error al registrarse";
    registroError.classList.remove("oculto");
    registroOk.classList.add("oculto");
  }
}


function manejarLogout() {
  usuarioActual = null;
  playlistSeleccionada = null;
  cancionActual = null;
  mostrarVistaPublica();
  limpiarUI();

  audio.pause();
  audio.src = "";
  playerTitulo.textContent = "Nada sonando";
  playerArtista.textContent = "—";
  playerCover.src = "";
  textoUsuario.textContent = "";
  loginError.classList.add("oculto");
  registroOk.classList.add("oculto");
  registroError.classList.add("oculto");
}

async function cargarPlaylists() {
  if (!usuarioActual) return;

  try {
    const respuesta = await fetch(`${API_BASE}/usuarios/${usuarioActual.id}/playlists`);

    if (!respuesta.ok) {
      console.error("Error al cargar playlists");
      return;
    }

    const playlists = await respuesta.json();
    renderPlaylists(playlists);

    if (playlists.length > 0) {
      await seleccionarPlaylist(playlists[0].id);
    }

  } catch (error) {
    console.error("Error al cargar playlists:", error);
  }
}

function renderPlaylists(playlists) {
  contenedorPlaylists.innerHTML = "";
//bucle de playlists para crear sus divs y eventos
  for (let i = 0; i < playlists.length; i++) {
    const pl = playlists[i];

    const tarjetaPlaylist = document.createElement("div");
    tarjetaPlaylist.classList.add("item", "playlist-item");
    tarjetaPlaylist.dataset.id = pl.id;

    if (i === 0) {
      tarjetaPlaylist.classList.add("activa");
    }

    tarjetaPlaylist.innerHTML = `
      <div style="min-width:0;">
        <div class="item__title">${pl.nombre}</div>
        <div class="item__sub">${pl.descripcion || ""}</div>
      </div>
    `;

    tarjetaPlaylist.addEventListener("click", function() {
      const todasPlaylists = document.querySelectorAll(".playlist-item");
      todasPlaylists.forEach(p => p.classList.remove("activa"));
      this.classList.add("activa");
      seleccionarPlaylist(parseInt(this.dataset.id));
    });

    contenedorPlaylists.appendChild(tarjetaPlaylist);
  }
}

async function seleccionarPlaylist(idPlaylist) {
  try {
    const respuesta = await fetch(`${API_BASE}/playlists/${idPlaylist}`);

    if (!respuesta.ok) {
      console.error("Error al cargar playlist");
      return;
    }

    const playlist = await respuesta.json();
    playlistSeleccionada = playlist;
    tituloPlaylist.textContent = playlist.nombre;
    descPlaylist.textContent = playlist.descripcion || "";

    renderCanciones(playlist.canciones);

  } catch (error) {
    console.error("Error al seleccionar playlist:", error);
  }
}

function abrirModalNuevaPlaylist() {
  modalNuevaPlaylist.classList.remove("oculto");
  inputNombrePlaylist.value = "";
  inputDescPlaylist.value = "";
}

function cerrarModalNuevaPlaylist() {
  modalNuevaPlaylist.classList.add("oculto");
}

async function manejarCrearPlaylist(event) {
  event.preventDefault();

  if (!usuarioActual) return;

  const datos = {
    nombre: inputNombrePlaylist.value,
    descripcion: inputDescPlaylist.value
  };

  try {
    const respuesta = await fetch(`${API_BASE}/usuarios/${usuarioActual.id}/playlists`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(datos)
    });

    if (!respuesta.ok) {
      console.error("Error al crear playlist");
      return;
    }

    const nuevaPlaylist = await respuesta.json();

    cerrarModalNuevaPlaylist();
    await cargarPlaylists();
    await seleccionarPlaylist(nuevaPlaylist.id);

  } catch (error) {
    console.error("Error al crear playlist:", error);
  }
}

function renderCanciones(canciones) {
  contenedorCancionesPlaylist.innerHTML = "";
//si no hay canciones en la playlist
  if (!canciones || canciones.length === 0) {
    contenedorCancionesPlaylist.innerHTML = "<p class='muted'>No hay canciones en esta playlist</p>";
    return;
  }
//bucle de canciones para crear sus divs y eventos
  for (let i = 0; i < canciones.length; i++) {
    const cancion = canciones[i];

    const tarjetaCancion = document.createElement("div");
    tarjetaCancion.classList.add("item", "item-cancion");
    tarjetaCancion.dataset.id = cancion.id;
    tarjetaCancion.dataset.titulo = cancion.titulo;
    tarjetaCancion.dataset.artista = cancion.artista;
    tarjetaCancion.dataset.audio = cancion.rutaAudio;
    tarjetaCancion.dataset.imagen = cancion.rutaImagen || "";

    tarjetaCancion.innerHTML = `
      <div style="min-width:0;">
        <div class="item__title">${cancion.titulo}</div>
        <div class="item__sub">${cancion.artista}</div>
      </div>
      <button class="btn btn--ghost">▶</button>
    `;

    // reproducir al hacer click
    tarjetaCancion.addEventListener("click", function() {
      reproducirCancion(this);
    });

    contenedorCancionesPlaylist.appendChild(tarjetaCancion);
  }
}


let timeoutBusqueda = null;

async function manejarBusqueda(event) {
  const texto = event.target.value.trim();

  if (timeoutBusqueda) {
    clearTimeout(timeoutBusqueda);
  }
  // Si está vacío o no hay playlist seleccionada se oculta
  if (texto === "" || !playlistSeleccionada) {
    resultadosBusqueda.classList.add("oculto");
    return;
  }
  //Metodo debounce (AURA) para no bombardear al server
  timeoutBusqueda = setTimeout(async () => {
    try {
      const respuesta = await fetch(`${API_BASE}/canciones/buscar?texto=${encodeURIComponent(texto)}`);//encodeURIComponent sirve pa convertir texto raro en texto normal

      if (!respuesta.ok) {
        resultadosBusqueda.classList.add("oculto");
        return;
      }

      const canciones = await respuesta.json();

      // Limitar a 10 resultados
      const cancionesLimitadas = canciones.slice(0, 10);

      renderResultadosBusqueda(cancionesLimitadas);

    } catch (error) {
      console.error("Error en búsqueda:", error);
      resultadosBusqueda.classList.add("oculto");
    }
  }, 300);
}

function renderResultadosBusqueda(canciones) {
  resultadosBusqueda.innerHTML = "";
//si no hay canciones 
  if (canciones.length === 0) {
    resultadosBusqueda.innerHTML = `
      <div class='search__item'>
        <div class='search__info'>
          <div class='muted'>No se encontraron resultados</div>
        </div>
      </div>`;
    resultadosBusqueda.classList.remove("oculto");
    return;
  }
//bucle de canciones
  for (let i = 0; i < canciones.length; i++) {
    let cancion = canciones[i];

    let item = document.createElement("div");
    item.classList.add("search__item");

    item.innerHTML = `
      <div class="search__info">
        <div class="search__title">${cancion.titulo}</div>
        <div class="search__sub">${cancion.artista}</div>
      </div>
      <button class="btn btn--ghost btn-agregar-cancion">+</button>
    `;
    let btnAgregar = item.querySelector(".btn-agregar-cancion");
    btnAgregar.addEventListener("click", function(e) {
      //al hacer click en el boton solo se activa el evento del boton y no pasa a otro como el de reproducir la cancion
      e.stopPropagation();
      agregarCancionAPlaylist(cancion.id);
    });
    item.addEventListener("click", function(e) {
      //si donde da el click no es el boton entonces reproduce la cancion
      if (!e.target.classList.contains("btn-agregar-cancion")) {
        reproducirCancionDirecta(cancion);
      }
    });

    resultadosBusqueda.appendChild(item);
  }

  resultadosBusqueda.classList.remove("oculto");
}

async function agregarCancionAPlaylist(idCancion) {
  if (!playlistSeleccionada)
     return;

  try {
    const respuesta = await fetch(`${API_BASE}/playlists/${playlistSeleccionada.id}/canciones/${idCancion}`, {
      method: "POST"
    });

    if (!respuesta.ok) {
      console.error("Error al agregar canción");
      return;
    }

    await seleccionarPlaylist(playlistSeleccionada.id);
    resultadosBusqueda.classList.add("oculto");
    inputBusquedaGlobal.value = "";

  } catch (error) {
    console.error("Error al agregar canción:", error);
  }
}

function reproducirCancion(elementoCancion) {
  // quita de activa de todas las canciones y luego se la pone a esta
  const todasCanciones = document.querySelectorAll(".item-cancion");
  todasCanciones.forEach(c => c.classList.remove("activa"));
  elementoCancion.classList.add("activa");
//la guardas en la global para saber siguiente o anterior
  cancionActual = elementoCancion;

  // Configurar audio
  const rutaAudio = elementoCancion.dataset.audio;
  const titulo = elementoCancion.dataset.titulo;
  const artista = elementoCancion.dataset.artista;
  const imagen = elementoCancion.dataset.imagen;

  audio.src = `${API_BASE}${rutaAudio}`;
  audio.play();
  playerTitulo.textContent = titulo;
  playerArtista.textContent = artista;
  if (imagen) {
    playerCover.src = `${API_BASE}${imagen}`;
  } else {
    playerCover.src = "";
  }

  // Cambiar icono a pausa
  btnPlayPause.textContent = "⏸";
}

function reproducirCancionDirecta(cancion) {
  // esta es desde la busqueda
  audio.src = `${API_BASE}${cancion.rutaAudio}`;
  audio.play();
  playerTitulo.textContent = cancion.titulo;
  playerArtista.textContent = cancion.artista;
  if (cancion.rutaImagen) {
    playerCover.src = `${API_BASE}${cancion.rutaImagen}`;
  } else {
    playerCover.src = "";
  }

  btnPlayPause.textContent = "⏸";

  resultadosBusqueda.classList.add("oculto");
  inputBusquedaGlobal.value = "";
}

function togglePlayPause() {
  if (audio.paused) {
    audio.play();
    btnPlayPause.textContent = "⏸";
  } else {
    audio.pause();
    btnPlayPause.textContent = "▶";
  }
}

function cancionAnterior() {
  if (!cancionActual) return;

  const anterior = cancionActual.previousElementSibling;
  if (anterior && anterior.classList.contains("item-cancion")) {
    reproducirCancion(anterior);
  }
}

function cancionSiguiente() {
  if (!cancionActual) return;

  const siguiente = cancionActual.nextElementSibling;
  if (siguiente && siguiente.classList.contains("item-cancion")) {
    reproducirCancion(siguiente);
  }
}

function cambiarProgreso() {
  const tiempo = (barraProgreso.value / 100) * audio.duration;
  audio.currentTime = tiempo;
}

function cambiarVolumen() {
  audio.volume = barraVolumen.value;
}

function actualizarProgreso() {
  if (audio.duration) {
    const porcentaje = (audio.currentTime / audio.duration) * 100;
    barraProgreso.value = porcentaje;

    tActual.textContent = formatearTiempo(audio.currentTime);
  }
}

function actualizarDuracionTotal() {
  if (audio.duration) {
    tTotal.textContent = formatearTiempo(audio.duration);
  }
}

function formatearTiempo(segundos) {
  //si no da un numero se pone 0
  if (isNaN(segundos)) return "0:00";
//hace la logica de dividir segundos en minutos y segundos y luego si solo hay un segundo con el padStart pone un 0 delante
  const minutos = Math.floor(segundos / 60);
  const segs = Math.floor(segundos % 60);
  return `${minutos}:${segs.toString().padStart(2, "0")}`;
}

function mostrarVistaPrivada() {
  vistaPublica.classList.add("oculto");
  vistaPlaylist.classList.remove("oculto");
  btnLogout.classList.remove("oculto");
  btnNuevaPlaylist.classList.remove("oculto");
}

function mostrarVistaPublica() {
  vistaPublica.classList.remove("oculto");
  vistaPlaylist.classList.add("oculto");
  btnLogout.classList.add("oculto");
  btnNuevaPlaylist.classList.add("oculto");
}

function limpiarUI() {
  contenedorPlaylists.innerHTML = "";
  contenedorCancionesPlaylist.innerHTML = "";
  tituloPlaylist.textContent = "Playlist";
  descPlaylist.textContent = "";
  resultadosBusqueda.classList.add("oculto");
  inputBusquedaGlobal.value = "";
}

iniciarApp();
