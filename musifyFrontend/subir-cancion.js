const API_BASE = "http://localhost:8080";

// elementos del html
const formSubirCancion = document.querySelector("#formSubirCancion");
const inputTitulo = document.querySelector("#titulo");
const inputArtista = document.querySelector("#artista");
const inputAlbum = document.querySelector("#album");
const inputAudio = document.querySelector("#audioFile");
const inputImagen = document.querySelector("#imgFile");
const msgOk = document.querySelector("#msgOk");
const msgError = document.querySelector("#msgError");

//evento subir cancion
formSubirCancion.addEventListener("submit", manejarSubida);


async function manejarSubida(event) {
  event.preventDefault();

  // si no hay archivo muestra errores
  if (!inputAudio.files[0]) {
    msgError.textContent = "Debes seleccionar un archivo de audio";
    msgError.classList.remove("oculto");
    msgOk.classList.add("oculto");
    return;
  }
  msgOk.classList.add("oculto");
  msgError.classList.add("oculto");

  // crea el FormData, es como el JSON pero para archivos
  const formData = new FormData();
  formData.append("titulo", inputTitulo.value);
  formData.append("artista", inputArtista.value);
  //si ha puesto un album o foto se la metemos al formdata
  if (inputAlbum.value) {
    formData.append("album", inputAlbum.value);
  }
  
  formData.append("audio", inputAudio.files[0]);
  
  if (inputImagen.files[0]) {
    formData.append("imagen", inputImagen.files[0]);
  }

  try {
    const respuesta = await fetch(`${API_BASE}/canciones/subir`, {
      method: "POST",
      body: formData
    });

    if (!respuesta.ok) {
      msgError.textContent = "Error al subir la canción. Inténtalo de nuevo.";
      msgError.classList.remove("oculto");
      msgOk.classList.add("oculto");
      return;
    }

    // Éxito
    msgOk.textContent = "✓ Canción subida correctamente";
    msgOk.classList.remove("oculto");
    msgError.classList.add("oculto");

    // resetear formulario después de 2 segundos
    setTimeout(() => {
      formSubirCancion.reset();
    }, 1000);

  } catch (error) {
    console.error("Error al subir canción:", error);
    msgError.textContent = "Error al subir la canción. Inténtalo de nuevo.";
    msgError.classList.remove("oculto");
    msgOk.classList.add("oculto");
  }
}
