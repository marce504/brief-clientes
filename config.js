/*
 * Configuración del formulario de brief.
 * Este es el ÚNICO archivo que necesitas editar para personalizarlo.
 */
window.BRIEF_CONFIG = {
  // Nombre de tu empresa: aparece en el encabezado, en el correo y en la autorización de datos.
  // Si lo dejas vacío, el formulario usa textos neutros ("Brief de proyecto", "nuestro equipo").
  empresa: '',

  // Destino de las respuestas: código alias de FormSubmit (equivale a tu correo, ya activado).
  // Se usa en lugar del correo para que tu dirección no quede visible en el código.
  // Si cambias de correo, escríbelo aquí, envía un brief de prueba y activa el formulario de nuevo.
  correoDestino: '444b3bdd42428eab600520387b850809',

  // Correos adicionales que reciben copia, separados por coma. Déjalo vacío si no aplica.
  correoCopia: '',

  // Número de WhatsApp con indicativo y sin signos (ej. '573001234567').
  // Si lo llenas, aparece un botón de WhatsApp al terminar el formulario.
  whatsapp: '573163001288',

  // Enlace a tu política de tratamiento de datos personales (opcional).
  politicaDatosUrl: '',

  // Color principal de la marca (formato hexadecimal).
  colorPrincipal: '#4f46e5',
};
