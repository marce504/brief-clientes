/*
 * Banco de preguntas del brief.
 *
 * Cada sección es un paso del formulario. Las secciones y las preguntas pueden tener
 * una condición `si: (r) => boolean`, donde `r` son las respuestas actuales: solo se
 * muestran cuando la condición se cumple.
 *
 * Tipos de pregunta: texto, email, tel, url, area, radio, check, select, tarjetas.
 * Campos opcionales: ayuda, placeholder, requerido, otro (agrega la opción "Otro" con
 * campo de texto), excluyentes (opciones de un `check` que desmarcan las demás).
 */
(() => {
  'use strict';

  const es = (id, ...valores) => (r) => valores.includes(r[id]);
  const incluye = (id, ...valores) => (r) =>
    Array.isArray(r[id]) && r[id].some((v) => valores.includes(v));
  const caso = (...valores) => es('caso', ...valores);

  const CASOS = [
    {
      v: 'nuevo',
      t: 'Quiero crear algo nuevo',
      d: 'Aún no tengo página web, aplicación ni sistema. Tengo una idea o una necesidad.',
      i: '✨',
    },
    {
      v: 'web',
      t: 'Ya tengo página web y quiero mejorarla',
      d: 'Rediseño, actualización, que venda más, que funcione mejor o agregarle funciones.',
      i: '🌐',
    },
    {
      v: 'software',
      t: 'Ya tengo una aplicación o sistema y quiero mejorarlo',
      d: 'Agregar funciones, modernizarlo, corregir fallas, conectarlo con otros sistemas o llevarlo al celular.',
      i: '⚙️',
    },
    {
      v: 'proceso',
      t: 'Hago algo a mano y quiero sistematizarlo',
      d: 'Hoy uso Excel, papel, WhatsApp o correo y quiero un sistema que lo organice y automatice.',
      i: '📋',
    },
  ];

  const TIPOS_SOLUCION = [
    'Página web informativa (presentar mi empresa, servicios y contacto)',
    'Tienda en línea (vender productos o servicios por internet)',
    'Aplicativo web o sistema (se usa desde el navegador, con usuario y contraseña)',
    'Aplicación para celular (se descarga de Play Store o App Store)',
    'Programa para computador (se instala en el equipo)',
    'Página para una campaña o lanzamiento (una sola página)',
    'No estoy seguro, necesito que me asesoren',
  ];
  const TIENDA = TIPOS_SOLUCION[1];
  const MOVIL = TIPOS_SOLUCION[3];
  const NO_SE_TIPO = TIPOS_SOLUCION[6];

  const QUIEN_LO_HIZO = [
    'Una agencia o persona que todavía me atiende',
    'Una agencia o persona con quien ya no tengo contacto',
    'Un equipo interno de mi empresa',
    'Yo mismo o alguien cercano',
    'No lo sé',
  ];

  window.BRIEF_CASOS = CASOS;

  window.BRIEF_SECCIONES = [
    // 1 ─────────────────────────────────────────────────────────────
    {
      id: 'caso',
      titulo: 'Empecemos: ¿cuál es tu situación?',
      desc: 'Elige la opción que mejor te describa. Así te mostraremos solo las preguntas que aplican a tu caso.',
      preguntas: [
        {
          id: 'caso',
          tipo: 'tarjetas',
          label: '¿Qué necesitas?',
          requerido: true,
          opciones: CASOS,
        },
        {
          id: 'tipo_solucion',
          tipo: 'check',
          label: (r) =>
            r.caso === 'web'
              ? '¿Qué tipo de sitio quieres tener al final?'
              : '¿Qué tipo de solución te imaginas?',
          ayuda: 'Puedes marcar varias. Si no lo tienes claro, marca la última opción y te asesoramos.',
          requerido: true,
          opciones: TIPOS_SOLUCION,
          excluyentes: [NO_SE_TIPO],
        },
      ],
    },

    // 2 ─────────────────────────────────────────────────────────────
    {
      id: 'contacto',
      titulo: 'Tus datos de contacto',
      desc: 'Los usaremos solo para comunicarnos contigo sobre este proyecto.',
      preguntas: [
        { id: 'nombre', tipo: 'texto', label: 'Nombre completo', requerido: true, autocompletar: 'name' },
        { id: 'cargo', tipo: 'texto', label: 'Cargo', placeholder: 'Ej. Gerente, dueño, coordinador de mercadeo' },
        {
          id: 'empresa',
          tipo: 'texto',
          label: 'Nombre de la empresa, negocio o proyecto',
          ayuda: 'Si aún no tiene nombre, escribe "Sin nombre todavía".',
          requerido: true,
          autocompletar: 'organization',
        },
        { id: 'email', tipo: 'email', label: 'Correo electrónico', requerido: true, autocompletar: 'email' },
        { id: 'telefono', tipo: 'tel', label: 'Celular o WhatsApp', requerido: true, autocompletar: 'tel' },
        { id: 'ciudad', tipo: 'texto', label: 'Ciudad y país', requerido: true, placeholder: 'Ej. Bogotá, Colombia' },
        {
          id: 'contacto_preferido',
          tipo: 'radio',
          label: '¿Cómo prefieres que te contactemos?',
          opciones: ['WhatsApp', 'Llamada', 'Correo electrónico', 'Videollamada'],
        },
        {
          id: 'horario',
          tipo: 'texto',
          label: '¿En qué horario te podemos contactar?',
          placeholder: 'Ej. Entre semana después de las 2 p. m.',
        },
      ],
    },

    // 3 ─────────────────────────────────────────────────────────────
    {
      id: 'negocio',
      titulo: 'Cuéntanos de tu negocio',
      desc: 'Entender tu negocio nos ayuda a proponerte la solución correcta.',
      preguntas: [
        {
          id: 'sector',
          tipo: 'select',
          label: '¿En qué sector está tu negocio?',
          requerido: true,
          otro: true,
          opciones: [
            'Comercio o venta de productos',
            'Restaurantes y alimentos',
            'Turismo y hotelería',
            'Salud',
            'Educación',
            'Belleza y bienestar',
            'Servicios profesionales (abogados, contadores, consultores…)',
            'Construcción e inmobiliaria',
            'Industria y manufactura',
            'Agro',
            'Transporte y logística',
            'Tecnología',
            'Entidad pública',
            'Fundación u ONG',
          ],
        },
        {
          id: 'tamano',
          tipo: 'radio',
          label: '¿Cuántas personas trabajan en tu negocio?',
          opciones: ['Solo yo', 'De 2 a 10', 'De 11 a 50', 'De 51 a 200', 'Más de 200'],
        },
        {
          id: 'descripcion_negocio',
          tipo: 'area',
          label: '¿A qué se dedica tu negocio?',
          ayuda: 'En pocas palabras: qué vendes u ofreces y desde hace cuánto tiempo.',
          requerido: true,
        },
        {
          id: 'clientes',
          tipo: 'area',
          label: '¿Quiénes son tus clientes?',
          ayuda: 'Ej. "Mujeres de 25 a 45 años en Bogotá", "colegios privados", "empresas de transporte".',
        },
        {
          id: 'diferencial',
          tipo: 'area',
          label: '¿Qué te hace diferente de tu competencia?',
        },
        {
          id: 'competencia',
          tipo: 'area',
          label: '¿Quiénes son tus competidores o negocios que admiras?',
          ayuda: 'Escribe nombres o enlaces a sus páginas.',
        },
        {
          id: 'redes',
          tipo: 'texto',
          label: 'Redes sociales de tu negocio',
          placeholder: 'Ej. instagram.com/minegocio',
        },
      ],
    },

    // 4 ─────────────────────────────────────────────────────────────
    {
      id: 'objetivos',
      titulo: '¿Qué quieres lograr?',
      desc: 'Lo más importante del brief: el problema y la meta.',
      preguntas: [
        {
          id: 'problema',
          tipo: 'area',
          label: '¿Qué problema quieres resolver con este proyecto?',
          ayuda: 'Ej. "Pierdo pedidos porque los anoto en papel", "Mi página no me trae clientes".',
          requerido: true,
        },
        {
          id: 'objetivos',
          tipo: 'check',
          label: '¿Cuáles son tus objetivos principales?',
          ayuda: 'Marca todos los que apliquen.',
          requerido: true,
          otro: true,
          opciones: [
            'Vender por internet',
            'Conseguir más clientes o contactos',
            'Dar a conocer mi marca',
            'Ahorrar tiempo automatizando tareas',
            'Organizar la información del negocio',
            'Mejorar la atención a mis clientes',
            'Controlar inventario, ventas o finanzas',
            'Ofrecer un servicio digital nuevo',
            'Reemplazar un sistema que ya no funciona',
          ],
        },
        {
          id: 'exito',
          tipo: 'area',
          label: '¿Cómo sabrás que el proyecto fue un éxito?',
          ayuda: 'Ej. "Recibir 20 pedidos en línea al mes", "Dejar de usar Excel", "Que mis clientes agenden solos".',
        },
      ],
    },

    // 5a ── Caso: algo nuevo ────────────────────────────────────────
    {
      id: 'idea',
      titulo: 'Tu idea',
      desc: 'No te preocupes por los términos técnicos: cuéntanoslo con tus palabras.',
      si: caso('nuevo'),
      preguntas: [
        {
          id: 'idea',
          tipo: 'area',
          label: 'Describe tu idea como se la contarías a un amigo',
          ayuda: '¿Qué es, para quién es y qué va a poder hacer la gente con ella?',
          requerido: true,
          filas: 6,
        },
        {
          id: 'etapa',
          tipo: 'radio',
          label: '¿En qué punto está tu idea?',
          requerido: true,
          opciones: [
            'Es solo una idea',
            'La tengo clara y escrita',
            'Tengo bocetos o diseños',
            'Ya la probé con posibles clientes',
          ],
        },
        {
          id: 'referentes_idea',
          tipo: 'area',
          label: '¿Conoces alguna aplicación o página parecida a lo que quieres?',
          ayuda: 'Escribe el nombre o el enlace y qué te gusta de ella.',
        },
        {
          id: 'documentos_idea',
          tipo: 'url',
          label: 'Enlace a documentos, bocetos o diseños (opcional)',
          ayuda: 'Puedes subirlos a Google Drive o Dropbox y pegar aquí el enlace compartido.',
        },
      ],
    },

    // 5b ── Caso: página web existente ──────────────────────────────
    {
      id: 'web_actual',
      titulo: 'Tu página web actual',
      desc: 'Así entendemos desde dónde partimos.',
      si: caso('web'),
      preguntas: [
        { id: 'web_url', tipo: 'url', label: 'Dirección de tu página web', requerido: true, placeholder: 'www.tunegocio.com' },
        {
          id: 'web_plataforma',
          tipo: 'radio',
          label: '¿Con qué está hecha tu página?',
          ayuda: 'Si no lo sabes, marca "No lo sé": nosotros lo revisamos.',
          otro: true,
          opciones: ['WordPress', 'Wix', 'Shopify', 'Squarespace', 'Programada a la medida', 'No lo sé'],
        },
        { id: 'web_quien', tipo: 'radio', label: '¿Quién hizo tu página?', opciones: QUIEN_LO_HIZO },
        {
          id: 'web_antiguedad',
          tipo: 'radio',
          label: '¿Hace cuánto tiempo la tienes?',
          opciones: ['Menos de 1 año', 'De 1 a 3 años', 'De 3 a 5 años', 'Más de 5 años', 'No lo sé'],
        },
        {
          id: 'web_accesos',
          tipo: 'check',
          label: '¿A cuáles de estos accesos puedes entrar hoy?',
          ayuda: 'Los necesitaremos para trabajar en tu página. No escribas contraseñas aquí.',
          requerido: true,
          opciones: [
            'Administrador de la página (el panel para editarla)',
            'Hosting (el servicio donde está alojada)',
            'Dominio (donde se compró el .com o .co)',
            'Correos corporativos',
            'Google Analytics o Search Console',
            'Ninguno o no estoy seguro',
          ],
          excluyentes: ['Ninguno o no estoy seguro'],
        },
        {
          id: 'web_problemas',
          tipo: 'check',
          label: '¿Qué problemas tiene hoy tu página?',
          requerido: true,
          otro: true,
          opciones: [
            'Se ve anticuada',
            'No se ve bien en el celular',
            'Carga lento',
            'No me trae clientes ni ventas',
            'No aparece en Google',
            'Es difícil actualizarla yo mismo',
            'La información está desactualizada',
            'Ha tenido fallas o la han hackeado',
            'Le faltan funciones',
          ],
        },
        {
          id: 'web_gusta',
          tipo: 'area',
          label: '¿Qué te gusta de tu página actual y quieres conservar?',
        },
        {
          id: 'web_quiere',
          tipo: 'radio',
          label: '¿Qué te gustaría hacer con tu página?',
          requerido: true,
          opciones: [
            'Rediseño completo (nueva imagen y estructura)',
            'Mejoras puntuales sin cambiar todo',
            'Rehacerla en otra plataforma',
            'Agregarle funciones nuevas (tienda, reservas, etc.)',
            'No lo sé, quiero que me aconsejen',
          ],
        },
        {
          id: 'web_contenido',
          tipo: 'radio',
          label: '¿Qué pasa con el contenido actual (textos, fotos, productos)?',
          opciones: [
            'Se conserva todo',
            'Se conserva una parte y se actualiza el resto',
            'Todo el contenido será nuevo',
            'No lo sé',
          ],
        },
        {
          id: 'web_visitas',
          tipo: 'radio',
          label: '¿Sabes cuántas visitas recibe al mes?',
          opciones: ['Menos de 500', 'De 500 a 5.000', 'Más de 5.000', 'No lo sé'],
        },
      ],
    },

    // 5c ── Caso: software existente ────────────────────────────────
    {
      id: 'software_actual',
      titulo: 'Tu aplicación o sistema actual',
      desc: 'Así entendemos desde dónde partimos.',
      si: caso('software'),
      preguntas: [
        {
          id: 'sw_descripcion',
          tipo: 'area',
          label: '¿Cómo se llama y qué hace hoy tu sistema?',
          requerido: true,
        },
        {
          id: 'sw_tipo',
          tipo: 'check',
          label: '¿Cómo se usa hoy?',
          requerido: true,
          opciones: [
            'Desde el navegador (es una página web con usuario y contraseña)',
            'App de celular Android',
            'App de iPhone',
            'Programa instalado en el computador',
            'No lo sé',
          ],
          excluyentes: ['No lo sé'],
        },
        {
          id: 'sw_url',
          tipo: 'texto',
          label: 'Enlace del sistema o nombre en la tienda de aplicaciones (opcional)',
        },
        {
          id: 'sw_tecnologia',
          tipo: 'texto',
          label: '¿Sabes con qué tecnología está hecho?',
          ayuda: 'Ej. PHP, Java, .NET, Python, Flutter, Excel con macros. Si no lo sabes, escribe "No sé".',
        },
        { id: 'sw_quien', tipo: 'radio', label: '¿Quién lo desarrolló?', opciones: QUIEN_LO_HIZO },
        {
          id: 'sw_codigo',
          tipo: 'radio',
          label: '¿Tienes el código fuente y los accesos al servidor?',
          ayuda: 'El código fuente son los archivos con los que se programó el sistema.',
          requerido: true,
          opciones: ['Sí, tengo el código y los accesos', 'Tengo solo una parte', 'No los tengo', 'No sé qué es eso'],
        },
        {
          id: 'sw_documentacion',
          tipo: 'radio',
          label: '¿Existen manuales o documentación del sistema?',
          opciones: ['Sí, completa', 'Algo', 'No', 'No lo sé'],
        },
        {
          id: 'sw_usuarios',
          tipo: 'radio',
          label: '¿Cuántas personas lo usan hoy?',
          opciones: ['De 1 a 10', 'De 11 a 100', 'De 101 a 1.000', 'Más de 1.000'],
        },
        {
          id: 'sw_problemas',
          tipo: 'check',
          label: '¿Qué problemas tiene hoy?',
          requerido: true,
          otro: true,
          opciones: [
            'Es lento',
            'Tiene errores frecuentes',
            'Es difícil de usar',
            'Se ve anticuado',
            'Le faltan funciones',
            'No funciona bien en el celular',
            'No se conecta con otros sistemas',
            'Su tecnología es vieja o ya no tiene soporte',
            'Tiene problemas de seguridad',
            'Es costoso mantenerlo',
          ],
        },
        {
          id: 'sw_quiere',
          tipo: 'check',
          label: '¿Qué te gustaría hacer con él?',
          requerido: true,
          opciones: [
            'Agregar funciones nuevas',
            'Mejorar el diseño y que sea más fácil de usar',
            'Corregir fallas',
            'Hacerlo más rápido',
            'Rehacerlo con tecnología moderna',
            'Crear una versión para celular',
            'Conectarlo con otros sistemas',
            'Darle soporte y mantenimiento continuo',
            'No lo sé, necesito un diagnóstico',
          ],
          excluyentes: ['No lo sé, necesito un diagnóstico'],
        },
        {
          id: 'sw_datos',
          tipo: 'radio',
          label: '¿Hay información guardada que deba conservarse o pasarse al sistema mejorado?',
          opciones: ['Sí, mucha', 'Sí, poca', 'No', 'No lo sé'],
        },
        {
          id: 'sw_operacion',
          tipo: 'radio',
          label: '¿El sistema puede dejar de funcionar mientras hacemos los cambios?',
          opciones: [
            'No, debe seguir funcionando siempre',
            'Sí, por algunas horas o en fines de semana',
            'Sí, sin problema',
          ],
        },
      ],
    },

    // 5d ── Caso: proceso manual ────────────────────────────────────
    {
      id: 'proceso_actual',
      titulo: 'El proceso que quieres sistematizar',
      desc: 'Entre más detalle nos des, más precisa será nuestra propuesta.',
      si: caso('proceso'),
      preguntas: [
        {
          id: 'pr_herramientas',
          tipo: 'check',
          label: '¿Con qué lo haces hoy?',
          requerido: true,
          otro: true,
          opciones: ['Excel o Google Sheets', 'Papel o cuadernos', 'WhatsApp', 'Correo electrónico', 'Otro programa'],
        },
        {
          id: 'pr_descripcion',
          tipo: 'area',
          label: 'Describe el proceso paso a paso, tal como ocurre hoy',
          ayuda: 'Ej. "1. El cliente pide por WhatsApp. 2. Lo anotamos en Excel. 3. Bodega alista el pedido. 4. Se envía y se cobra."',
          requerido: true,
          filas: 7,
        },
        {
          id: 'pr_personas',
          tipo: 'radio',
          label: '¿Cuántas personas participan en el proceso?',
          opciones: ['1', 'De 2 a 5', 'De 6 a 20', 'Más de 20'],
        },
        {
          id: 'pr_volumen',
          tipo: 'texto',
          label: '¿Con qué frecuencia ocurre?',
          placeholder: 'Ej. 50 pedidos al día, 10 citas a la semana',
        },
        {
          id: 'pr_dolores',
          tipo: 'check',
          label: '¿Qué es lo que más te molesta del proceso actual?',
          requerido: true,
          otro: true,
          opciones: [
            'Se pierde información',
            'Toma demasiado tiempo',
            'Hay errores al copiar datos',
            'No sé cómo van las cosas en tiempo real',
            'Es difícil sacar reportes',
            'Todo depende de una sola persona',
            'Los clientes se quejan por demoras',
          ],
        },
        {
          id: 'pr_archivos',
          tipo: 'url',
          label: 'Enlace a un ejemplo de tus formatos o archivos actuales (opcional)',
          ayuda: 'Súbelos a Google Drive o Dropbox y pega el enlace. Borra antes los datos personales o confidenciales.',
        },
      ],
    },

    // 6 ─────────────────────────────────────────────────────────────
    {
      id: 'usuarios',
      titulo: '¿Quiénes lo van a usar?',
      preguntas: [
        {
          id: 'usuarios_tipos',
          tipo: 'check',
          label: '¿Quiénes van a usar la página, aplicación o sistema?',
          requerido: true,
          otro: true,
          opciones: [
            'Mis clientes o el público en general',
            'Empleados de mi empresa',
            'Proveedores o aliados',
            'Administradores (quienes gestionan el contenido)',
          ],
        },
        {
          id: 'usuarios_cantidad',
          tipo: 'radio',
          label: '¿Cuántas personas crees que lo usarán durante el primer año?',
          opciones: ['Menos de 50', 'De 50 a 500', 'De 500 a 5.000', 'Más de 5.000', 'No lo sé'],
        },
        {
          id: 'roles',
          tipo: 'area',
          label: '¿Deben existir tipos de usuario con permisos diferentes?',
          ayuda: 'Ej. "El vendedor solo ve sus pedidos; el gerente ve todo y saca reportes".',
          si: (r) => Array.isArray(r.usuarios_tipos) && r.usuarios_tipos.length > 1,
        },
        {
          id: 'dispositivos',
          tipo: 'check',
          label: '¿Desde qué dispositivos lo usarán principalmente?',
          requerido: true,
          opciones: ['Celular', 'Computador', 'Tablet'],
        },
        {
          id: 'nivel_tecnologico',
          tipo: 'radio',
          label: '¿Qué tanto manejan la tecnología la mayoría de los usuarios?',
          opciones: [
            'Poco: necesitan algo muy sencillo',
            'Lo normal: usan apps y redes sociales sin problema',
            'Bastante: están acostumbrados a sistemas complejos',
          ],
        },
        {
          id: 'ubicacion_usuarios',
          tipo: 'texto',
          label: '¿En qué ciudades o países estarán los usuarios?',
        },
        {
          id: 'idiomas',
          tipo: 'check',
          label: '¿En qué idiomas debe estar?',
          otro: true,
          opciones: ['Español', 'Inglés'],
        },
      ],
    },

    // 7 ─────────────────────────────────────────────────────────────
    {
      id: 'funciones',
      titulo: '¿Qué debe poder hacer?',
      desc: 'Marca lo que necesitas. Si no conoces algún término, no lo marques: lo revisamos juntos.',
      preguntas: [
        {
          id: 'funciones',
          tipo: 'check',
          label: 'Funciones que necesitas',
          otro: true,
          columnas: true,
          opciones: [
            'Registro e inicio de sesión de usuarios',
            'Perfil de usuario',
            'Panel de administración',
            'Catálogo de productos o servicios',
            'Carrito de compras',
            'Pagos en línea',
            'Reservas, citas o agenda',
            'Formulario de contacto o cotización',
            'Botón o conexión con WhatsApp',
            'Chat en vivo',
            'Chatbot o asistente con inteligencia artificial',
            'Notificaciones al celular',
            'Correos automáticos',
            'Blog o noticias',
            'Galería de fotos o videos',
            'Mapas o ubicación',
            'Buscador y filtros',
            'Subir y descargar archivos',
            'Reportes y estadísticas',
            'Control de inventario',
            'Facturación electrónica',
            'Calificaciones y comentarios',
            'Funcionar sin internet',
          ],
        },
        {
          id: 'flujo_principal',
          tipo: 'area',
          label: 'Describe lo más importante que un usuario debe poder hacer, paso a paso',
          ayuda: 'Ej. "El cliente entra, busca un servicio, escoge fecha y hora, paga y le llega la confirmación por correo".',
          requerido: true,
          filas: 5,
        },
        {
          id: 'imprescindible',
          tipo: 'area',
          label: 'Si la primera versión solo pudiera tener 3 funciones, ¿cuáles serían?',
          ayuda: 'Nos ayuda a priorizar y a cuidar tu presupuesto.',
        },
        {
          id: 'integraciones',
          tipo: 'check',
          label: '¿Debe conectarse con otros sistemas o servicios?',
          otro: true,
          opciones: [
            'Pasarela de pagos (Wompi, PayU, Mercado Pago, PSE…)',
            'Facturación electrónica (DIAN)',
            'Programa contable (Siigo, Alegra, World Office…)',
            'CRM (HubSpot, Salesforce…)',
            'Google (Calendar, Sheets, Maps)',
            'Redes sociales',
            'Transportadoras o envíos',
            'Un sistema propio de mi empresa',
            'Ninguno',
            'No lo sé',
          ],
          excluyentes: ['Ninguno', 'No lo sé'],
        },
        {
          id: 'integraciones_detalle',
          tipo: 'texto',
          label: '¿Cuáles exactamente? (nombre del sistema o proveedor)',
          si: (r) =>
            Array.isArray(r.integraciones) &&
            r.integraciones.some((v) => !['Ninguno', 'No lo sé'].includes(v)),
        },
      ],
    },

    // 7b ── Detalles según el tipo de solución ──────────────────────
    {
      id: 'especificos',
      titulo: 'Algunos detalles más',
      desc: 'Preguntas según el tipo de solución que elegiste.',
      si: (r) => incluye('tipo_solucion', TIENDA, MOVIL)(r) || incluye('funciones', 'Reservas, citas o agenda')(r),
      preguntas: [
        {
          id: 'tienda_productos',
          tipo: 'radio',
          label: 'Tienda: ¿cuántos productos o servicios vas a vender?',
          si: incluye('tipo_solucion', TIENDA),
          requerido: true,
          opciones: ['Menos de 50', 'De 50 a 500', 'Más de 500'],
        },
        {
          id: 'tienda_tipo',
          tipo: 'check',
          label: 'Tienda: ¿qué vas a vender?',
          si: incluye('tipo_solucion', TIENDA),
          opciones: ['Productos físicos', 'Productos digitales (descargas, cursos)', 'Servicios', 'Suscripciones o planes mensuales'],
        },
        {
          id: 'tienda_entregas',
          tipo: 'check',
          label: 'Tienda: ¿cómo entregas los pedidos?',
          si: incluye('tipo_solucion', TIENDA),
          otro: true,
          opciones: ['Envíos nacionales', 'Envíos internacionales', 'Domicilios en mi ciudad', 'El cliente recoge en el local', 'No aplica'],
          excluyentes: ['No aplica'],
        },
        {
          id: 'tienda_pagos',
          tipo: 'check',
          label: 'Tienda: ¿qué medios de pago quieres recibir?',
          si: incluye('tipo_solucion', TIENDA),
          otro: true,
          opciones: ['Tarjeta de crédito o débito', 'PSE', 'Nequi o Daviplata', 'Transferencia bancaria', 'Pago contra entrega'],
        },
        {
          id: 'tienda_inventario',
          tipo: 'texto',
          label: 'Tienda: ¿llevas el inventario en algún programa? ¿Cuál?',
          si: incluye('tipo_solucion', TIENDA),
          placeholder: 'Ej. Siigo, Excel, ninguno',
        },
        {
          id: 'movil_plataformas',
          tipo: 'radio',
          label: 'App: ¿para qué celulares la necesitas?',
          si: incluye('tipo_solucion', MOVIL),
          requerido: true,
          opciones: ['Android', 'iPhone', 'Ambos', 'No lo sé'],
        },
        {
          id: 'movil_cuentas',
          tipo: 'radio',
          label: 'App: ¿tienes cuenta de desarrollador en Google Play o App Store?',
          ayuda: 'Son las cuentas necesarias para publicar la app a tu nombre. Si no las tienes, te guiamos.',
          si: incluye('tipo_solucion', MOVIL),
          opciones: ['Sí, en ambas', 'Solo en Google Play', 'Solo en App Store', 'No', 'No sé qué es'],
        },
        {
          id: 'movil_funciones',
          tipo: 'check',
          label: 'App: ¿qué funciones del celular necesita usar?',
          si: incluye('tipo_solucion', MOVIL),
          opciones: ['Cámara', 'Ubicación (GPS)', 'Notificaciones', 'Lector de código QR', 'Pagos dentro de la app', 'Ninguna en especial'],
          excluyentes: ['Ninguna en especial'],
        },
        {
          id: 'reservas_detalle',
          tipo: 'area',
          label: 'Reservas: ¿cómo funcionan hoy tus citas o reservas?',
          ayuda: 'Ej. horarios, duración de cada cita, si se cobra un anticipo, si hay varios profesionales o sedes.',
          si: incluye('funciones', 'Reservas, citas o agenda'),
        },
      ],
    },

    // 8 ─────────────────────────────────────────────────────────────
    {
      id: 'diseno',
      titulo: 'Imagen y diseño',
      preguntas: [
        {
          id: 'conservar_imagen',
          tipo: 'radio',
          label: (r) =>
            r.caso === 'web'
              ? '¿Quieres conservar la imagen actual de tu página?'
              : '¿Quieres conservar la imagen actual de tu sistema?',
          si: caso('web', 'software'),
          requerido: true,
          opciones: ['Sí, conservarla', 'Actualizarla un poco', 'Cambiarla por completo', 'Que me aconsejen'],
        },
        {
          id: 'logo',
          tipo: 'radio',
          label: '¿Tienes logo?',
          requerido: true,
          opciones: [
            'Sí, tengo logo y manual de marca',
            'Tengo logo pero sin manual de marca',
            'No tengo logo, necesito que lo diseñen',
            'Tengo logo pero quiero renovarlo',
          ],
        },
        {
          id: 'colores',
          tipo: 'texto',
          label: '¿Tienes colores de marca definidos?',
          placeholder: 'Ej. Azul oscuro y naranja',
        },
        {
          id: 'estilo',
          tipo: 'check',
          label: '¿Qué estilo te gustaría transmitir?',
          otro: true,
          opciones: [
            'Moderno',
            'Minimalista y limpio',
            'Elegante',
            'Corporativo y serio',
            'Divertido y juvenil',
            'Colorido',
            'Natural u orgánico',
            'Tecnológico',
          ],
        },
        {
          id: 'referencias',
          tipo: 'area',
          label: 'Comparte 2 o 3 páginas o apps cuyo diseño te guste',
          ayuda: 'Pega los enlaces y cuéntanos qué te gusta de cada una (colores, orden, sencillez…).',
        },
        {
          id: 'no_gusta',
          tipo: 'area',
          label: '¿Hay algo que definitivamente NO quieras?',
          ayuda: 'Ej. colores, estilos o páginas que no te gustan.',
        },
        {
          id: 'contenidos',
          tipo: 'radio',
          label: '¿Quién va a aportar los textos, fotos y videos?',
          requerido: true,
          opciones: [
            'Yo, ya los tengo listos',
            'Yo, pero los tengo solo en parte',
            'Necesito que ustedes los creen',
            'No lo sé',
          ],
        },
      ],
    },

    // 9 ─────────────────────────────────────────────────────────────
    {
      id: 'tecnico',
      titulo: 'Dominio, alojamiento y datos',
      desc: 'Si no conoces estos términos, marca "No lo sé": te explicamos todo en la reunión.',
      preguntas: [
        {
          id: 'dominio',
          tipo: 'radio',
          label: '¿Tienes dominio propio? (la dirección, ej. www.tunegocio.com)',
          si: (r) => r.caso !== 'web',
          opciones: ['Sí', 'No, necesito comprarlo', 'No lo sé'],
        },
        {
          id: 'dominio_cual',
          tipo: 'texto',
          label: '¿Cuál es tu dominio?',
          si: (r) => r.caso !== 'web' && r.dominio === 'Sí',
          placeholder: 'www.tunegocio.com',
        },
        {
          id: 'hosting',
          tipo: 'radio',
          label: '¿Tienes hosting o servidor? (el servicio donde se aloja la página o sistema)',
          opciones: ['Sí, ya lo tengo', 'No, quiero que ustedes lo gestionen', 'No lo sé'],
        },
        {
          id: 'correos',
          tipo: 'radio',
          label: '¿Necesitas correos corporativos? (ej. ventas@tunegocio.com)',
          opciones: ['Ya los tengo', 'Sí, los necesito', 'No'],
        },
        {
          id: 'datos_sensibles',
          tipo: 'check',
          label: '¿Se va a manejar información sensible?',
          ayuda: 'Nos ayuda a definir el nivel de seguridad y cumplir la ley de protección de datos.',
          opciones: [
            'Datos personales de clientes (nombre, cédula, dirección)',
            'Información de salud',
            'Información financiera o de pagos',
            'Datos de menores de edad',
            'Documentos confidenciales',
            'Ninguna de estas',
          ],
          excluyentes: ['Ninguna de estas'],
        },
        {
          id: 'requisitos_legales',
          tipo: 'area',
          label: '¿Hay normas, certificaciones o requisitos legales que debamos tener en cuenta?',
          ayuda: 'Opcional. Ej. requisitos de una entidad del Estado, normas de tu sector.',
        },
      ],
    },

    // 10 ────────────────────────────────────────────────────────────
    {
      id: 'presupuesto',
      titulo: 'Presupuesto y tiempos',
      desc: 'Conocer tu presupuesto nos permite proponerte la mejor solución posible dentro de él.',
      preguntas: [
        {
          id: 'presupuesto',
          tipo: 'radio',
          label: '¿Cuál es tu presupuesto aproximado? (pesos colombianos)',
          requerido: true,
          opciones: [
            'Menos de $3.000.000',
            'Entre $3.000.000 y $8.000.000',
            'Entre $8.000.000 y $15.000.000',
            'Entre $15.000.000 y $30.000.000',
            'Entre $30.000.000 y $60.000.000',
            'Más de $60.000.000',
            'Aún no lo tengo definido, quiero una propuesta',
          ],
        },
        {
          id: 'plazo',
          tipo: 'radio',
          label: '¿Para cuándo lo necesitas?',
          requerido: true,
          opciones: ['En menos de 1 mes', 'De 1 a 3 meses', 'De 3 a 6 meses', 'En más de 6 meses', 'No tengo afán'],
        },
        {
          id: 'fecha_clave',
          tipo: 'texto',
          label: '¿Hay alguna fecha clave?',
          placeholder: 'Ej. Lanzamiento el 15 de marzo, temporada navideña, una feria',
        },
        {
          id: 'fases',
          tipo: 'radio',
          label: '¿Te gustaría lanzar el proyecto por etapas?',
          ayuda: 'Lanzar primero lo esencial permite salir antes al mercado y crecer según los resultados.',
          opciones: [
            'Sí, primero lo esencial y luego ir creciendo',
            'No, prefiero todo completo desde el inicio',
            'Quiero que me aconsejen',
          ],
        },
        {
          id: 'despues',
          tipo: 'check',
          label: 'Después de la entrega, ¿qué necesitarás?',
          opciones: [
            'Mantenimiento y soporte técnico',
            'Actualización de contenidos',
            'Capacitación para usarlo',
            'Posicionamiento en Google (SEO)',
            'Publicidad digital',
            'Alojamiento (hosting) administrado por ustedes',
            'Nada por ahora',
          ],
          excluyentes: ['Nada por ahora'],
        },
        {
          id: 'decision',
          tipo: 'texto',
          label: '¿Quién toma la decisión final sobre el proyecto?',
          ayuda: 'Nombre y cargo. Si eres tú, escribe "Yo".',
        },
        {
          id: 'otras_cotizaciones',
          tipo: 'radio',
          label: '¿Estás cotizando con otras empresas?',
          opciones: ['Sí', 'No', 'Prefiero no decirlo'],
        },
      ],
    },

    // 11 ────────────────────────────────────────────────────────────
    {
      id: 'cierre',
      titulo: 'Para terminar',
      preguntas: [
        {
          id: 'adicional',
          tipo: 'area',
          label: '¿Hay algo más que debamos saber?',
          ayuda: 'Dudas, ideas, miedos o experiencias anteriores con otros proveedores.',
        },
        {
          id: 'carpeta',
          tipo: 'url',
          label: 'Enlace a una carpeta con archivos de apoyo (opcional)',
          ayuda: 'Logo, fotos, documentos o ejemplos en Google Drive o Dropbox. Revisa que el enlace sea compartido.',
        },
        {
          id: 'como_nos_conocio',
          tipo: 'select',
          label: '¿Cómo nos conociste?',
          otro: true,
          opciones: ['Recomendación de alguien', 'Redes sociales', 'Google', 'Evento o feria', 'Ya soy cliente'],
        },
      ],
    },
  ];
})();
