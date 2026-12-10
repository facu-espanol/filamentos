# La carta de colores

Catálogo estático de filamentos PLA PrintaLot, listo para GitHub Pages. No necesita servidor ni servicios pagos. Las fotos se cargan desde el sitio de PrintaLot y dependen de que sigan disponibles. Los cuadrados son colores aproximados. Algunos nombres informales (por ejemplo, azul claro y verde oscuro) se asociaron a fotos de referencia de la marca; revisalos con tus bobinas. Azul claro utiliza la foto del color Azul PaL.

## Publicar gratis

1. Creá un repositorio público en GitHub y subí todos estos archivos a la rama `main`, en la raíz del repositorio.
2. En GitHub, abrí **Settings → Pages**. En **Build and deployment**, elegí **Deploy from a branch**, seleccioná `main` y `/ (root)` y guardá.
3. Esperá a que GitHub publique el sitio. La dirección aparecerá en esa misma pantalla. Compartila con tus clientes.

Para probar localmente, ejecutá `python3 -m http.server 8000` en esta carpeta y abrí `http://localhost:8000`. Abrir el archivo directamente puede impedir que el navegador lea el catálogo.

## Administrar colores

Al final de la página está el enlace discreto **Administrar**. Este acceso utiliza GitHub como identidad y almacenamiento; no hay una contraseña propia de la página. Para usarlo:

1. En GitHub, entrá a **Settings → Developer settings → Personal access tokens → Fine-grained tokens** y creá un token con fecha de vencimiento.
2. Limitá el token únicamente al repositorio de este catálogo y dale permiso **Contents: Read and write**. Si el repositorio pertenece a una organización, puede ser necesaria la aprobación de la organización.
3. En **Administrar**, ingresá `usuario/repositorio`, la rama que publicaste (por defecto `main`) y el token. Podés agregar, editar o eliminar colores y colocar una URL HTTPS de una foto.
4. Cada cambio guarda `colores.json` en el repositorio. GitHub Pages puede tardar unos minutos en volver a publicar. Una rama protegida que impida commits directos también impedirá guardar desde la página.

El token permanece solo en la memoria de la pestaña mientras está abierta la sesión; no se guarda en el repositorio ni en el almacenamiento del navegador. Es una credencial con acceso de escritura: no la compartas con tus clientes. Cerrá sesión o la pestaña al terminar. Si se filtra, revocalo en GitHub. La página y el repositorio son públicos; el token es lo que protege las modificaciones.

También podés editar `colores.json` directamente desde GitHub. Cada color contiene `nombre`, `color` (hexadecimal), `imagen` (URL) y `acabado`.
