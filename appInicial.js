

/* ==========================================================
   MUSIFY INTRODUCCIÓN
   ==========================================================

   

   ----------------------------------------------------------
   FUNCIONALIDADES A IMPLEMENTAR (POR ORDEN)
   ----------------------------------------------------------

   1) ESTADO GLOBAL
      Crea variables globales:
      - usuarioActual (null o un usuario, pero empieza siendo null)
      - playlistSeleccionada (null o una playlist, empieza siendo null)
      - (opcional) cualquier otra que necesites

   2) LOGIN
      Al enviar el form #formLogin (evento submit):
      - Leer loginUsuario y loginPassword
      - Comparar con el array de usuarios usuarios
      - Si coincide:
        a) guardar el usuario en la variable usuarioActual que has definido arriba
        b) cambiar vista pública -> privada (Para ello tendrás que poner o quitar la clase oculto)
        c) renderizar playlists del usuario (se ve mas abajo)
        d) seleccionar automáticamente una playlist y renderizar sus canciones (se ve mas abajo)
      - Si NO coincide:
        mostrar error en #loginError

   3) LOGOUT
      Al pulsar #btnLogout:
      - volver a vista pública (Manejando la clase oculto)
      - limpiar playlists y canciones renderizadas
      - resetear estado global (las variables del apartado 1 todas a null)

   4) REGISTRO 
      Al enviar el form #formRegistro:
      - comprobar que regPassword y regPasswordRepetir coinciden
      - comprobar que NO exista ya el nombreUsuario ni el email
      - si está OK: crear usuario y añadirlo al array de usuarios
      - mostrar #registroOk o #registroError según corresponda (con la clase oculto)

   5) RENDERIZADO DE PLAYLISTS
      Renderiza en #contenedorPlaylists SOLO las playlists del usuarioActual.
      Cada playlist debe ser clicable y al hacer click:
      - marcarse como activa (clase .activa)
      - cargar y renderizar canciones de esa playlist en el panel central

   6) RENDERIZADO DE CANCIONES
      Renderiza en #contenedorCancionesPlaylist las canciones de la playlist seleccionada.

   ----------------------------------------------------------
   HTML DINÁMICO
   ----------------------------------------------------------

   A) Ejemplo de una Playlist en #contenedorPlaylists

      <div class="item playlist-item" data-id="ID_PLAYLIST">
        <div style="min-width:0;">
          <div class="item__title">NOMBRE</div>
          <div class="item__sub">DESCRIPCIÓN</div>
        </div>
      </div>

   B) Canción en #contenedorCancionesPlaylist

      <div class="item item-cancion" data-id="ID_CANCION">
        <div style="min-width:0;">
          <div class="item__title">TITULO</div>
          <div class="item__sub">ARTISTA</div>
        </div>
        <button class="btn btn--ghost">▶</button>
      </div>

   ----------------------------------------------------------
   FUNCIONES QUE QUIZÁ DEBERÍAS CREAR
   ----------------------------------------------------------

   - iniciarApp()
   - manejarLogin(event)
   - manejarLogout()
   - manejarRegistro(event)

   - obtenerUsuarioPorCredenciales(nombreUsuario, password)
   - existeUsuarioONuevoEmail(nombreUsuario, email)
   - crearUsuario(nombreUsuario, email, password)

   - obtenerPlaylistsDeUsuario(idUsuario)
   - renderPlaylists(playlists)
   - seleccionarPlaylist(idPlaylist)

   - obtenerCancionesDePlaylist(playlist)
   - renderCanciones(canciones)

   - mostrarVistaPrivada()
   - mostrarVistaPublica()
   - limpiarUI()


   ========================================================== */


/* ==========================================================
   "BASE DE DATOS" LOCAL (arrays)
   ==========================================================

   RELACIONES:
   - Un Usuario tiene muchas Playlists      (propiedad usuarioId en cada playList)
   - Una Playlist tiene muchas Canciones    (propiedad canciones en cada PlayList)
   - Las canciones están en la tabla canciones y se referencian por id
*/

   const usuarios= [
    { id: 1, nombreUsuario: "demo", email: "demo@musify.com", password: "1234" },
    { id: 2, nombreUsuario: "ana",  email: "ana@musify.com",  password: "1234" }
  ]

   const canciones=  [
    { id: 1, titulo: "Smells Like Teen Spirit", artista: "Nirvana", album: "Nevermind", duracion: 301, rutaAudio: "media-local/audio/Smells Like Teen Spirit.mp3", rutaImagen: "media-local/imagenes/Nevermind.jpg" },
    { id: 2, titulo: "Lithium", artista: "Nirvana", album: "Nevermind", duracion: 257, rutaAudio: "media-local/audio/Lithium.mp3", rutaImagen: "media-local/imagenes/Nevermind.jpg" },
    { id: 3, titulo: "Come As You Are", artista: "Nirvana", album: "Nevermind", duracion: 219, rutaAudio: "media-local/audio/Come As You Are.mp3", rutaImagen: "media-local/imagenes/Nevermind.jpg" },

    { id: 4, titulo: "Heart-Shaped Box", artista: "Nirvana", album: "In Utero", duracion: 278, rutaAudio: "media-local/audio/Heart-Shaped Box.mp3", rutaImagen: "media-local/imagenes/In Utero.jpg" },
    { id: 5, titulo: "Rape Me", artista: "Nirvana", album: "In Utero", duracion: 169, rutaAudio: "media-local/audio/Rape Me.mp3", rutaImagen: "media-local/imagenes/In Utero.jpg" },
    { id: 6, titulo: "All Apologies", artista: "Nirvana", album: "In Utero", duracion: 230, rutaAudio: "media-local/audio/All Apologies.mp3", rutaImagen: "media-local/imagenes/In Utero.jpg" },

    { id: 7, titulo: "Them Bones", artista: "Alice in Chains", album: "Dirt", duracion: 150, rutaAudio: "media-local/audio/Them Bones.mp3", rutaImagen: "media-local/imagenes/Dirt.jpg" },
    { id: 8, titulo: "Rooster", artista: "Alice in Chains", album: "Dirt", duracion: 375, rutaAudio: "media-local/audio/Rooster.mp3", rutaImagen: "media-local/imagenes/Dirt.jpg" },
    { id: 9, titulo: "Would?", artista: "Alice in Chains", album: "Dirt", duracion: 207, rutaAudio: "media-local/audio/Would.mp3", rutaImagen: "media-local/imagenes/Dirt.jpg" }
  ]

  const playlists= [
    // usuario 1 (demo)
    { id: 10, nombre: "Grunge Essentials", descripcion: "Nirvana + Alice in Chains", usuarioId: 1, canciones: [1, 4, 7, 8, 9] },
    { id: 11, nombre: "Nevermind", descripcion: "Temazos del Nevermind", usuarioId: 1, canciones: [1, 2, 3] },

    // usuario 2 (ana)
    { id: 12, nombre: "Dirt", descripcion: "Alice in Chains (Dirt)", usuarioId: 2, canciones: [7, 8, 9] },
    { id: 13, nombre: "In Utero", descripcion: "Nirvana (In Utero)", usuarioId: 2, canciones: [4, 5, 6] }
  ]

let usuarioActual= null;
let playlistSeleccionada= null;

let formLogin = document.querySelector("#formLogin");
let loginError = document.querySelector("#loginError");
let vistaLogin = document.querySelector("#vistaPublica");
let vistaPlaylist = document.querySelector("#vistaPlaylist");
let btnLogout = document.querySelector("#btnLogout");
let formRegistro = document.querySelector("#formRegistro");
formLogin.addEventListener("submit", function(event){
event.preventDefault();
btnLogout.classList.remove("oculto");
let loginUsuario = document.querySelector("#loginUsuario");
let loginPassword = document.querySelector("#loginPassword");
for(let i=0; i< usuarios.length; i++){
if(loginUsuario.value.toLowerCase() == usuarios[i].nombreUsuario.toLowerCase() &&   loginPassword.value == usuarios[i].password){
   
   usuarioActual = usuarios[i];
   vistaLogin.classList.add("oculto");
   vistaPlaylist.classList.remove("oculto");
   renderizarPlaylist(obtenerPlaylistUsuarios(usuarioActual));
   loginError.classList.add("oculto");
   break;
}else{
   loginError.classList.remove("oculto");

}
}
})
/*3) LOGOUT
      Al pulsar #btnLogout:
      - volver a vista pública (Manejando la clase oculto)
      - limpiar playlists y canciones renderizadas
      - resetear estado global (las variables del apartado 1 todas a null)
*/
btnLogout.addEventListener("click", function(){
   vistaLogin.classList.remove("oculto");
   vistaPlaylist.classList.add("oculto");
   contenedorPlaylist.innerHTML= "";
   usuarioActual= null;
   playlistSeleccionada= null;
   btnLogout.classList.add("oculto");
   loginError.classList.add("oculto");
   registroOk.classList.add("oculto");
   registroError.classList.add("oculto");
   limpiarUI();
});
/*4) REGISTRO 
      Al enviar el form #formRegistro:
      - comprobar que regPassword y regPasswordRepetir coinciden
      - comprobar que NO exista ya el nombreUsuario ni el email
      - si está OK: crear usuario y añadirlo al array de usuarios
      - mostrar #registroOk o #registroError según corresponda (con la clase oculto)
      */
formRegistro.addEventListener("submit", function(event){
   event.preventDefault();
   let regUsuario = document.querySelector("#regUsuario");
   let regEmail = document.querySelector("#regEmail");
   let regPassword = document.querySelector("#regPassword");
   let regPasswordRepetir = document.querySelector("#regPasswordRepetir");
   let registroOk = document.querySelector("#registroOk");
   let registroError = document.querySelector("#registroError");
   let existeUsuario = false;
   let existeEmail = false;
   for(let i=0; i< usuarios.length; i++){
      if(regUsuario.value.toLowerCase() == usuarios[i].nombreUsuario.toLowerCase()){
         existeUsuario = true;
      }
      if(regEmail.value.toLowerCase() == usuarios[i].email.toLowerCase()){
         existeEmail = true;
      }
   }
   if(regPassword.value != regPasswordRepetir.value){
      registroError.classList.remove("oculto");
      registroOk.classList.add("oculto");
   }else if(existeUsuario){
      registroError.classList.remove("oculto");
      registroOk.classList.add("oculto");
   }else if(existeEmail){
      registroError.classList.remove("oculto");
      registroOk.classList.add("oculto");
   }else{
      let nuevoUsuario = {
         id: usuarios.length + 1,
         nombreUsuario: regUsuario.value,
         email: regEmail.value,
         password: regPassword.value
      };
      usuarios.push(nuevoUsuario);
      registroOk.classList.remove("oculto");
      registroError.classList.add("oculto");
   }
});
/*5) RENDERIZADO DE PLAYLISTS
      Renderiza en #contenedorPlaylists SOLO las playlists del usuarioActual.
      Cada playlist debe ser clicable y al hacer click:
      - marcarse como activa (clase .activa)
      - cargar y renderizar canciones de esa playlist en el panel central
*/

let contenedorPlaylist = document.querySelector("#contenedorPlaylists");

/*<div class="item playlist-item" data-id="ID_PLAYLIST">
        <div style="min-width:0;">
          <div class="item__title">NOMBRE</div>
          <div class="item__sub">DESCRIPCIÓN</div>
        </div>
      </div>
      */
function obtenerPlaylistUsuarios(usuario){
   
   let playlistsUsuario = playlists.filter((p)=> p.usuarioId == usuario.id);
   return playlistsUsuario;
}

function renderizarPlaylist(pl){
   for(let i=0; i< pl.length; i++){
   let tarjetaPlaylist = document.createElement("div");
   tarjetaPlaylist.classList.add("item");
   tarjetaPlaylist.classList.add("playlist-item");
   tarjetaPlaylist.dataset.id = pl[i].id;
   if (i == 0){
      tarjetaPlaylist.classList.add("activa");
      
      renderCanciones(obtenerCancionesDePlaylist(pl[0]));
    }
   tarjetaPlaylist.innerHTML = `
         <div style="min-width:0;">
         <div class="item__title">${pl[i].nombre}</div>
         <div class="item__sub">${pl[i].descripcion}</div>
      </div>`;
      contenedorPlaylist.append(tarjetaPlaylist);
   tarjetaPlaylist.addEventListener("click", function(e){
      limpiarUI();
      let tarjetaActivaActual = document.querySelector(".activa");
      if(tarjetaActivaActual) {
         tarjetaActivaActual.classList.remove("activa");
      }
      this.classList.add("activa");

      let playlistSeleccionada = playlists.find((p)=> p.id == parseInt(this.dataset.id));
      
      renderCanciones(obtenerCancionesDePlaylist(playlistSeleccionada));
      
      
      
    });
    
  
   
}


}
function obtenerCancionesDePlaylist(playlist){
   let cancionesPlaylist = canciones.filter((c)=> playlist.canciones.includes(c.id));
   return cancionesPlaylist;
}
let contenedorCancionesPlaylist = document.querySelector("#contenedorCancionesPlaylist");
function renderCanciones(canciones){
    for(let i=0; i< canciones.length; i++){
   let tarjetaCancion = document.createElement("div");
   tarjetaCancion.classList.add("item");
   tarjetaCancion.classList.add("item-cancion");
   tarjetaCancion.dataset.id = canciones[i].id;
   tarjetaCancion.innerHTML = `
     <div class="item item-cancion" data-id="${canciones[i].id}">
        <div style="min-width:0;">
          <div class="item__title">${canciones[i].titulo}</div>
          <div class="item__sub">${canciones[i].artista}</div>
        </div>
        <button class="btn btn--ghost">▶</button>
      </div>
      `;
      contenedorCancionesPlaylist.append(tarjetaCancion);

    }}

    function limpiarUI(){
      contenedorCancionesPlaylist.innerHTML= "";
    }
    
