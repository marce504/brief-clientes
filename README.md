# Brief de proyecto digital

Formulario web para que los clientes nuevos describan el proyecto que necesitan:
una página web, una tienda en línea, un aplicativo web, una app móvil o un software.
Las respuestas llegan a tu correo.

## Cómo funciona

1. **El cliente elige su caso** al inicio, y las preguntas se adaptan a él:
   - Quiero crear algo nuevo
   - Ya tengo página web y quiero mejorarla
   - Ya tengo una aplicación o sistema y quiero mejorarlo
   - Hago algo a mano (Excel, papel, WhatsApp) y quiero sistematizarlo
2. Según el **tipo de solución** que marque (tienda, app móvil…) y las funciones que elija
   (reservas…), aparecen preguntas adicionales.
3. Al final ve un **resumen** de sus respuestas, puede editarlas o guardar una copia en PDF,
   y autoriza el tratamiento de datos (Ley 1581 de 2012).
4. Las respuestas se envían a tu correo mediante [FormSubmit](https://formsubmit.co) (gratis,
   sin cuenta). El cliente recibe un correo de confirmación automático.

El avance se guarda en el navegador del cliente: puede cerrar la página y continuar después.

## Archivos

| Archivo         | Para qué sirve                                                     |
|-----------------|--------------------------------------------------------------------|
| `config.js`     | **El único que necesitas editar**: nombre, correo, WhatsApp, color |
| `preguntas.js`  | Todas las preguntas, organizadas por secciones                     |
| `app.js`        | Lógica del formulario (pasos, condiciones, validación, envío)      |
| `estilos.css`   | Diseño                                                             |
| `index.html`    | Página principal                                                   |

## Puesta en marcha (paso a paso)

### 1. Configura tus datos

Abre `config.js` y cambia:

- `empresa`: el nombre de tu empresa.
- `correoDestino`: el correo donde quieres recibir los briefs.
- `whatsapp` (opcional): tu número con indicativo, sin signos. Ej. `573001234567`.
- `politicaDatosUrl` (opcional): enlace a tu política de tratamiento de datos.
- `colorPrincipal` (opcional): el color de tu marca.

### 2. Publica el formulario en internet (GitHub Pages, gratis)

1. Sube esta carpeta a un repositorio de GitHub.
2. En el repositorio entra a **Settings → Pages**.
3. En **Source** elige **Deploy from a branch**, rama `main`, carpeta `/ (root)` y pulsa **Save**.
4. Espera uno o dos minutos. La dirección quedará así:
   `https://TU_USUARIO.github.io/NOMBRE_DEL_REPOSITORIO/`

### 3. Activa la recepción de correos (solo la primera vez)

1. Abre el formulario publicado y envía un brief de prueba.
2. Te llegará un correo de **FormSubmit** con el asunto "Action Required: Activate FormSubmit".
   Revisa también spam o promociones.
3. Pulsa **Activate Form**. Desde ese momento todos los briefs llegarán a tu correo.
4. (Recomendado) En ese mismo correo, o en el siguiente, FormSubmit te da un **código alias**
   (una cadena de letras y números). Ponlo en `correoDestino` en lugar de tu correo, para que
   tu dirección no quede visible en el código de la página. Vuelve a subir el cambio.

### 4. Comparte el enlace

Envía la dirección de GitHub Pages a tus clientes por WhatsApp, correo o redes sociales.
Funciona en cualquier computador, tablet o celular.

## Cambiar las preguntas

Todas están en `preguntas.js`. Cada pregunta tiene esta forma:

```js
{
  id: 'presupuesto',            // identificador único
  tipo: 'radio',                // texto, email, tel, url, area, radio, check, select, tarjetas
  label: '¿Cuál es tu presupuesto aproximado?',
  ayuda: 'Texto de ayuda opcional',
  requerido: true,              // obligatoria
  otro: true,                   // agrega la opción "Otro" con campo de texto
  opciones: ['Opción 1', 'Opción 2'],
  si: (r) => r.caso === 'web',  // solo se muestra si se cumple la condición
}
```

## Probar en tu computador

```powershell
python -m http.server 5520
```

Luego abre http://localhost:5520 en el navegador.
