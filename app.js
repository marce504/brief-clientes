/*
 * Lógica del formulario de brief: navegación por pasos, preguntas condicionales,
 * validación, borrador en el navegador y envío de respuestas por correo (FormSubmit).
 */
(() => {
  'use strict';

  const CONFIG = window.BRIEF_CONFIG;
  const SECCIONES = window.BRIEF_SECCIONES;
  const CASOS = window.BRIEF_CASOS;

  const CLAVE_BORRADOR = 'brief-proyecto-borrador-v1';
  const OTRO = 'Otro';
  const REVISION = 'revision';
  const TIPOS_GRUPO = ['radio', 'check', 'tarjetas'];
  const PREGUNTAS = new Map(SECCIONES.flatMap((s) => s.preguntas.map((p) => [p.id, p])));

  const estado = { r: {}, seccion: SECCIONES[0].id, enviando: false };
  let renderizadas = [];

  const $ = (id) => document.getElementById(id);
  const dom = {
    marca: $('marca'),
    progreso: $('progreso'),
    progresoTexto: $('progreso-texto'),
    progresoBarra: $('progreso-barra'),
    progresoRelleno: $('progreso-relleno'),
    inicio: $('inicio'),
    borrador: $('borrador'),
    comenzar: $('btn-comenzar'),
    reiniciar: $('btn-reiniciar'),
    form: $('formulario'),
    paso: $('paso'),
    trampa: $('trampa'),
    errorEnvio: $('error-envio'),
    anterior: $('btn-anterior'),
    siguiente: $('btn-siguiente'),
    gracias: $('gracias'),
    graciasTitulo: $('gracias-titulo'),
    graciasWhatsapp: $('gracias-whatsapp'),
  };

  // ── Utilidades ────────────────────────────────────────────────

  function el(tag, attrs = {}, ...hijos) {
    const nodo = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v === false || v == null) continue;
      if (k === 'class') nodo.className = v;
      else if (k === 'text') nodo.textContent = v;
      else if (k.startsWith('on')) nodo.addEventListener(k.slice(2), v);
      else if (v === true) nodo.setAttribute(k, '');
      else nodo.setAttribute(k, v);
    }
    for (const h of hijos.flat(Infinity)) {
      if (h != null && h !== false) nodo.append(h);
    }
    return nodo;
  }

  const resolver = (valor) => (typeof valor === 'function' ? valor(estado.r) : valor);
  const visible = (item) => !item.si || Boolean(item.si(estado.r));
  const seccionesVisibles = () => SECCIONES.filter(visible);
  const pasos = () => [...seccionesVisibles().map((s) => s.id), REVISION];
  const opcionValor = (o) => (typeof o === 'string' ? o : o.v);
  const opcionTexto = (o) => (typeof o === 'string' ? o : o.t);
  const vacio = (v) => v == null || (Array.isArray(v) ? v.length === 0 : String(v).trim() === '');
  const eligioOtro = (v) => (Array.isArray(v) ? v.includes(OTRO) : v === OTRO);
  const empresa = String(CONFIG.empresa || '').trim();

  function opcionesDe(p) {
    const base = p.opciones || [];
    return p.otro ? [...base, OTRO] : base;
  }

  // ── Borrador en el navegador ──────────────────────────────────

  function guardarBorrador() {
    try {
      localStorage.setItem(CLAVE_BORRADOR, JSON.stringify({ r: estado.r, seccion: estado.seccion }));
    } catch {
      // Navegación privada o almacenamiento lleno: el formulario sigue funcionando sin borrador.
    }
  }

  function cargarBorrador() {
    try {
      const datos = JSON.parse(localStorage.getItem(CLAVE_BORRADOR) || 'null');
      if (datos && typeof datos.r === 'object' && Object.keys(datos.r).length) return datos;
    } catch {
      // Borrador dañado: se ignora.
    }
    return null;
  }

  function borrarBorrador() {
    try {
      localStorage.removeItem(CLAVE_BORRADOR);
    } catch {
      // Sin acceso al almacenamiento: no hay nada que borrar.
    }
  }

  // ── Respuestas legibles ───────────────────────────────────────

  function respuestaLegible(p) {
    const v = estado.r[p.id];
    if (vacio(v)) return null;
    const otroTexto = String(estado.r[`${p.id}__otro`] || '').trim();
    const traducir = (valor) => {
      if (valor === OTRO) return otroTexto ? `Otro: ${otroTexto}` : OTRO;
      const opcion = (p.opciones || []).find((o) => opcionValor(o) === valor);
      return opcion ? opcionTexto(opcion) : String(valor).trim();
    };
    return Array.isArray(v) ? v.map(traducir) : [traducir(v)];
  }

  function respuestasVisibles() {
    return seccionesVisibles()
      .map((s) => ({
        seccion: s,
        items: s.preguntas
          .filter(visible)
          .map((p) => ({ pregunta: p, label: resolver(p.label), valor: respuestaLegible(p) }))
          .filter((i) => i.valor),
      }))
      .filter((g) => g.items.length);
  }

  // ── Render de preguntas ───────────────────────────────────────

  function etiqueta(p, attrs) {
    const nodo = el(p.tipo && TIPOS_GRUPO.includes(p.tipo) ? 'legend' : 'label', attrs);
    const texto = el('span', { class: 'pregunta-texto', text: resolver(p.label) });
    nodo.append(texto);
    if (p.requerido) nodo.append(el('span', { class: 'obligatorio', 'aria-hidden': 'true', text: ' *' }));
    return { nodo, texto };
  }

  function campoOtro(p) {
    return el('input', {
      type: 'text',
      class: 'campo campo-otro',
      name: `${p.id}__otro`,
      id: `campo-${p.id}__otro`,
      placeholder: '¿Cuál?',
      'aria-label': `Otra opción para: ${resolver(p.label)}`,
      value: estado.r[`${p.id}__otro`] || '',
    });
  }

  function renderOpciones(p, describedBy) {
    const multiple = p.tipo === 'check';
    const actual = estado.r[p.id];
    const lista = el('div', {
      class: ['opciones', p.tipo === 'tarjetas' ? 'opciones-tarjetas' : '', p.columnas ? 'opciones-columnas' : '']
        .filter(Boolean)
        .join(' '),
    });

    opcionesDe(p).forEach((o, i) => {
      const valor = opcionValor(o);
      const marcado = multiple ? Array.isArray(actual) && actual.includes(valor) : actual === valor;
      const input = el('input', {
        type: multiple ? 'checkbox' : 'radio',
        name: p.id,
        id: `campo-${p.id}-${i}`,
        value: valor,
        checked: marcado,
        'aria-describedby': describedBy,
      });

      if (p.tipo === 'tarjetas') {
        lista.append(
          el(
            'label',
            { class: 'tarjeta', for: input.id },
            input,
            el('span', { class: 'tarjeta-icono', 'aria-hidden': 'true', text: o.i }),
            el('span', { class: 'tarjeta-titulo', text: o.t }),
            el('span', { class: 'tarjeta-desc', text: o.d }),
          ),
        );
      } else {
        lista.append(el('label', { class: 'opcion', for: input.id }, input, el('span', { text: opcionTexto(o) })));
      }
    });

    return lista;
  }

  function renderCampo(p, describedBy) {
    const comunes = {
      id: `campo-${p.id}`,
      name: p.id,
      class: 'campo',
      placeholder: p.placeholder,
      'aria-describedby': describedBy,
      'aria-required': p.requerido ? 'true' : null,
    };
    const valor = estado.r[p.id] || '';

    switch (p.tipo) {
      case 'area': {
        const area = el('textarea', { ...comunes, rows: p.filas || 4 });
        area.value = valor;
        return area;
      }
      case 'select': {
        const select = el(
          'select',
          comunes,
          el('option', { value: '', text: 'Selecciona una opción' }),
          opcionesDe(p).map((o) => el('option', { value: opcionValor(o), text: opcionTexto(o) })),
        );
        select.value = valor;
        return select;
      }
      case 'email':
        return el('input', { ...comunes, type: 'email', inputmode: 'email', autocomplete: p.autocompletar || 'email', value: valor });
      case 'tel':
        return el('input', { ...comunes, type: 'tel', inputmode: 'tel', autocomplete: p.autocompletar || 'tel', value: valor });
      case 'url':
        return el('input', {
          ...comunes,
          type: 'text',
          inputmode: 'url',
          autocomplete: 'url',
          placeholder: p.placeholder || 'https://',
          value: valor,
        });
      default:
        return el('input', { ...comunes, type: 'text', autocomplete: p.autocompletar || 'off', value: valor });
    }
  }

  function renderPregunta(p) {
    const esGrupo = TIPOS_GRUPO.includes(p.tipo);
    const idAyuda = p.ayuda ? `ayuda-${p.id}` : null;
    const idError = `error-${p.id}`;
    const describedBy = [idAyuda, idError].filter(Boolean).join(' ');

    const contenedor = el(esGrupo ? 'fieldset' : 'div', {
      class: `pregunta pregunta-${p.tipo}`,
      'data-id': p.id,
      hidden: !visible(p),
    });
    const { nodo: titulo, texto } = etiqueta(p, esGrupo ? {} : { for: `campo-${p.id}` });
    contenedor.append(titulo);
    if (p.ayuda) contenedor.append(el('p', { class: 'ayuda', id: idAyuda, text: p.ayuda }));
    contenedor.append(esGrupo ? renderOpciones(p, describedBy) : renderCampo(p, describedBy));

    let otro = null;
    if (p.otro) {
      otro = campoOtro(p);
      otro.hidden = !eligioOtro(estado.r[p.id]);
      contenedor.append(otro);
    }
    contenedor.append(el('p', { class: 'error', id: idError, 'aria-live': 'polite' }));

    renderizadas.push({ p, contenedor, texto, otro });
    return contenedor;
  }

  // ── Pasos ─────────────────────────────────────────────────────

  function renderSeccion(seccion) {
    const n = pasos().indexOf(seccion.id) + 1;
    return el(
      'div',
      { class: 'seccion' },
      el('p', { class: 'etiqueta', text: `Paso ${n}` }),
      el('h2', { class: 'seccion-titulo', tabindex: '-1', text: seccion.titulo }),
      seccion.desc ? el('p', { class: 'seccion-desc', text: seccion.desc }) : null,
      n === 1 ? el('p', { class: 'nota-obligatorio', text: 'Las preguntas marcadas con * son obligatorias.' }) : null,
      seccion.preguntas.map(renderPregunta),
    );
  }

  function renderRevision() {
    const grupos = respuestasVisibles();
    const politica = CONFIG.politicaDatosUrl
      ? el('a', { href: CONFIG.politicaDatosUrl, target: '_blank', rel: 'noopener', text: 'política de tratamiento de datos' })
      : 'política de tratamiento de datos';

    return el(
      'div',
      { class: 'seccion revision' },
      el('p', { class: 'etiqueta', text: 'Último paso' }),
      el('h2', { class: 'seccion-titulo', tabindex: '-1', text: 'Revisa tus respuestas' }),
      el('p', { class: 'seccion-desc', text: 'Si algo no está bien, presiona "Editar" en la sección correspondiente.' }),
      grupos.map(({ seccion, items }) =>
        el(
          'section',
          { class: 'resumen-grupo' },
          el(
            'div',
            { class: 'resumen-encabezado' },
            el('h3', { text: seccion.titulo }),
            el('button', { type: 'button', class: 'boton enlace', onclick: () => irA(seccion.id), text: 'Editar' }),
          ),
          el(
            'dl',
            {},
            items.map(({ label, valor }) => [
              el('dt', { text: label }),
              el('dd', {}, valor.length > 1 ? el('ul', {}, valor.map((v) => el('li', { text: v }))) : valor[0]),
            ]),
          ),
        ),
      ),
      el(
        'div',
        { class: 'pregunta consentimiento', 'data-id': 'autorizacion' },
        el(
          'label',
          { class: 'opcion', for: 'campo-autorizacion' },
          el('input', { type: 'checkbox', id: 'campo-autorizacion', name: 'autorizacion', checked: estado.r.autorizacion === true }),
          el(
            'span',
            {},
            `Autorizo ${empresa ? `a ${empresa}` : 'al equipo que recibe este brief'} a usar mis datos personales para contactarme y preparar una propuesta, según su `,
            politica,
            ' y la Ley 1581 de 2012. ',
            el('span', { class: 'obligatorio', 'aria-hidden': 'true', text: '*' }),
          ),
        ),
        el('p', { class: 'error', id: 'error-autorizacion', 'aria-live': 'polite' }),
      ),
      el('button', { type: 'button', class: 'boton enlace imprimir', onclick: () => window.print(), text: 'Imprimir o guardar una copia en PDF' }),
    );
  }

  function mostrarPaso({ enfocar = true } = {}) {
    const lista = pasos();
    if (!lista.includes(estado.seccion)) estado.seccion = lista[0];
    const indice = lista.indexOf(estado.seccion);

    renderizadas = [];
    dom.paso.replaceChildren(
      estado.seccion === REVISION ? renderRevision() : renderSeccion(SECCIONES.find((s) => s.id === estado.seccion)),
    );
    ocultarErrorEnvio();

    dom.anterior.hidden = indice === 0;
    dom.siguiente.textContent = estado.seccion === REVISION ? 'Enviar brief' : 'Siguiente';
    actualizarProgreso();

    if (enfocar) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      dom.paso.querySelector('.seccion-titulo')?.focus({ preventScroll: true });
    }
  }

  function actualizarProgreso() {
    const lista = pasos();
    const indice = lista.indexOf(estado.seccion);
    const porcentaje = Math.round((indice / (lista.length - 1)) * 100);
    dom.progresoTexto.textContent = `Paso ${indice + 1} de ${lista.length}`;
    dom.progresoRelleno.style.width = `${porcentaje}%`;
    dom.progresoBarra.setAttribute('aria-valuenow', String(porcentaje));
  }

  function actualizarCondicionales() {
    for (const { p, contenedor, texto, otro } of renderizadas) {
      const ver = visible(p);
      contenedor.hidden = !ver;
      if (typeof p.label === 'function') texto.textContent = resolver(p.label);
      if (otro) otro.hidden = !ver || !eligioOtro(estado.r[p.id]);
    }
    actualizarProgreso();
  }

  function irA(idSeccion) {
    estado.seccion = idSeccion;
    guardarBorrador();
    mostrarPaso();
  }

  function mover(delta) {
    const lista = pasos();
    const destino = lista[lista.indexOf(estado.seccion) + delta];
    if (destino) irA(destino);
  }

  // ── Captura de respuestas ─────────────────────────────────────

  function alCambiar(evento) {
    const t = evento.target;
    if (!t.name || t === dom.trampa) return;

    if (t.name === 'autorizacion') {
      estado.r.autorizacion = t.checked;
      if (t.checked) mostrarError('autorizacion', '');
    } else if (t.name.endsWith('__otro')) {
      estado.r[t.name] = t.value;
      mostrarError(t.name.replace(/__otro$/, ''), '');
    } else {
      const p = PREGUNTAS.get(t.name);
      if (!p) return;
      if (p.tipo === 'check') {
        aplicarExcluyentes(p, t);
        estado.r[p.id] = [...dom.form.querySelectorAll(`input[name="${CSS.escape(p.id)}"]:checked`)].map((i) => i.value);
      } else if (t.type === 'radio') {
        if (t.checked) estado.r[p.id] = t.value;
      } else {
        estado.r[p.id] = t.value;
      }
      mostrarError(p.id, '');
      if (t.value === OTRO && (t.checked || t.tagName === 'SELECT')) {
        const otro = $(`campo-${p.id}__otro`);
        if (otro) {
          otro.hidden = false;
          otro.focus();
        }
      }
    }

    guardarBorrador();
    actualizarCondicionales();
  }

  function aplicarExcluyentes(p, cambiado) {
    if (!p.excluyentes || !cambiado.checked) return;
    const esExcluyente = p.excluyentes.includes(cambiado.value);
    dom.form.querySelectorAll(`input[name="${CSS.escape(p.id)}"]`).forEach((i) => {
      if (i === cambiado) return;
      if (esExcluyente || p.excluyentes.includes(i.value)) i.checked = false;
    });
  }

  // ── Validación ────────────────────────────────────────────────

  function errorDe(p) {
    const v = estado.r[p.id];
    if (vacio(v)) {
      if (!p.requerido) return '';
      if (p.tipo === 'check') return 'Marca al menos una opción.';
      if (TIPOS_GRUPO.includes(p.tipo) || p.tipo === 'select') return 'Elige una opción.';
      return 'Esta pregunta es obligatoria.';
    }
    const texto = String(v).trim();
    if (p.tipo === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(texto)) {
      return 'Escribe un correo válido, por ejemplo nombre@correo.com.';
    }
    if (p.tipo === 'tel' && texto.replace(/\D/g, '').length < 7) {
      return 'Escribe un número válido. Si estás fuera de Colombia, incluye el indicativo del país.';
    }
    if (eligioOtro(v) && vacio(estado.r[`${p.id}__otro`])) return 'Cuéntanos cuál es la otra opción.';
    return '';
  }

  function mostrarError(id, mensaje) {
    const nodo = $(`error-${id}`);
    if (!nodo) return;
    nodo.textContent = mensaje;
    nodo.closest('.pregunta')?.classList.toggle('con-error', Boolean(mensaje));
  }

  function enfocarPregunta(id) {
    const contenedor = dom.paso.querySelector(`[data-id="${CSS.escape(id)}"]`);
    contenedor?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    contenedor?.querySelector('input:not([hidden]), textarea, select')?.focus({ preventScroll: true });
  }

  function validarPasoActual() {
    if (estado.seccion === REVISION) {
      const ok = estado.r.autorizacion === true;
      mostrarError('autorizacion', ok ? '' : 'Necesitamos tu autorización para poder enviar el brief.');
      if (!ok) enfocarPregunta('autorizacion');
      return ok;
    }

    let primera = null;
    for (const { p } of renderizadas) {
      const mensaje = visible(p) ? errorDe(p) : '';
      mostrarError(p.id, mensaje);
      if (mensaje && !primera) primera = p.id;
    }
    if (primera) enfocarPregunta(primera);
    return !primera;
  }

  // ── Envío ─────────────────────────────────────────────────────

  function correoConfigurado() {
    const destino = String(CONFIG.correoDestino || '').trim();
    return destino !== '' && !/TU_CORREO|ejemplo\.com/i.test(destino);
  }

  function construirEnvio() {
    const r = estado.r;
    const caso = CASOS.find((c) => c.v === r.caso);
    const datos = {
      _subject: `Nuevo brief: ${r.empresa || r.nombre} — ${caso ? caso.t : 'Sin caso'}`,
      _template: 'table',
      _captcha: 'false',
      _autoresponse:
        `Hola ${r.nombre}, gracias por enviarnos el brief de tu proyecto. ` +
        `Lo revisaremos con cuidado y te contactaremos pronto. — ${empresa || 'El equipo de desarrollo'}`,
      name: r.nombre,
      email: r.email,
    };
    if (CONFIG.correoCopia) datos._cc = CONFIG.correoCopia;

    respuestasVisibles().forEach(({ seccion, items }, i) => {
      items.forEach(({ label, valor }) => {
        // Numeración con dos dígitos para que el orden se conserve aunque el correo ordene por nombre.
        let clave = `${String(i + 1).padStart(2, '0')}. ${seccion.titulo} › ${label}`;
        while (clave in datos) clave += ' ';
        datos[clave] = valor.join(' | ');
      });
    });
    datos['Fecha de envío'] = new Date().toLocaleString('es-CO', { dateStyle: 'long', timeStyle: 'short' });
    datos['Autorización de tratamiento de datos'] = 'Sí';
    return datos;
  }

  function mostrarErrorEnvio(mensaje, detalle) {
    dom.errorEnvio.replaceChildren(el('strong', { text: mensaje }), detalle ? el('span', { text: ` ${detalle}` }) : null);
    dom.errorEnvio.hidden = false;
    dom.errorEnvio.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  function ocultarErrorEnvio() {
    dom.errorEnvio.hidden = true;
    dom.errorEnvio.replaceChildren();
  }

  // Envío clásico (no ajax): el navegador va a FormSubmit y este lo devuelve a la página con
  // ?enviado=1. El modo ajax de FormSubmit se quedaba pidiendo activación en cada envío.
  function enviar() {
    if (estado.enviando) return;

    // Campo trampa lleno = robot de spam: se simula el envío sin mandar nada.
    if (dom.trampa.value) {
      mostrarGracias();
      return;
    }
    if (!correoConfigurado()) {
      mostrarErrorEnvio(
        'El formulario todavía no tiene configurado el correo de destino.',
        'Edita el archivo config.js y escribe el correo en "correoDestino".',
      );
      return;
    }

    estado.enviando = true;
    dom.siguiente.disabled = true;
    dom.anterior.disabled = true;
    dom.siguiente.textContent = 'Enviando…';
    ocultarErrorEnvio();

    // El borrador se conserva hasta volver con ?enviado=1: si FormSubmit falla, no se pierde nada.
    guardarBorrador();
    const datos = construirEnvio();
    const regreso = new URL(window.location.href);
    regreso.search = '?enviado=1';
    regreso.hash = '';
    datos._next = regreso.href;

    const envio = el('form', {
      method: 'POST',
      action: `https://formsubmit.co/${encodeURIComponent(CONFIG.correoDestino.trim())}`,
      'accept-charset': 'UTF-8',
    });
    envio.hidden = true;
    Object.entries(datos).forEach(([nombre, valor]) => {
      const campo = document.createElement('input');
      campo.type = 'hidden';
      campo.name = nombre;
      campo.value = valor == null ? '' : String(valor);
      envio.append(campo);
    });
    document.body.append(envio);
    envio.submit();

    // Si la página no se va en unos segundos (sin conexión), se permite reintentar.
    setTimeout(() => {
      estado.enviando = false;
      dom.siguiente.disabled = false;
      dom.anterior.disabled = false;
      dom.siguiente.textContent = 'Enviar brief';
    }, 15000);
  }

  function mostrarGracias() {
    dom.form.hidden = true;
    dom.progreso.hidden = true;
    dom.gracias.hidden = false;
    const nombre = String(estado.r.nombre || '').trim().split(/\s+/)[0];
    dom.graciasTitulo.textContent = nombre ? `¡Gracias, ${nombre}!` : '¡Gracias!';

    const numero = String(CONFIG.whatsapp || '').replace(/\D/g, '');
    if (numero) {
      const mensaje = `Hola, acabo de enviar el brief de mi proyecto (${estado.r.empresa || estado.r.nombre}).`;
      dom.graciasWhatsapp.href = `https://wa.me/${numero}?text=${encodeURIComponent(mensaje)}`;
      dom.graciasWhatsapp.hidden = false;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
    dom.gracias.focus({ preventScroll: true });
  }

  // ── Inicio ────────────────────────────────────────────────────

  function comenzar() {
    dom.inicio.hidden = true;
    dom.form.hidden = false;
    dom.progreso.hidden = false;
    mostrarPaso();
  }

  function reiniciar() {
    if (!window.confirm('¿Seguro que quieres borrar tus respuestas y empezar de nuevo?')) return;
    borrarBorrador();
    estado.r = {};
    estado.seccion = SECCIONES[0].id;
    dom.borrador.hidden = true;
    dom.reiniciar.hidden = true;
    dom.comenzar.textContent = 'Comenzar';
  }

  function iniciar() {
    if (CONFIG.colorPrincipal) document.documentElement.style.setProperty('--primario', CONFIG.colorPrincipal);
    if (empresa) {
      dom.marca.textContent = empresa;
      document.title = `Brief de proyecto · ${empresa}`;
    }
    if (!correoConfigurado()) {
      console.warn('[brief] Falta configurar "correoDestino" en config.js: los envíos no llegarán a ningún correo.');
    }

    const borrador = cargarBorrador();

    // Regreso desde FormSubmit tras un envío exitoso.
    if (new URLSearchParams(window.location.search).get('enviado') === '1') {
      if (borrador) estado.r = borrador.r;
      borrarBorrador();
      window.history.replaceState(null, '', window.location.pathname);
      dom.inicio.hidden = true;
      mostrarGracias();
      return;
    }

    if (borrador) {
      estado.r = borrador.r;
      estado.seccion = borrador.seccion || SECCIONES[0].id;
      dom.borrador.hidden = false;
      dom.reiniciar.hidden = false;
      dom.comenzar.textContent = 'Continuar';
    }

    dom.comenzar.addEventListener('click', comenzar);
    dom.reiniciar.addEventListener('click', reiniciar);
    dom.anterior.addEventListener('click', () => mover(-1));
    dom.form.addEventListener('input', alCambiar);
    dom.form.addEventListener('change', alCambiar);
    dom.form.addEventListener('submit', (evento) => {
      evento.preventDefault();
      if (!validarPasoActual()) return;
      if (estado.seccion === REVISION) enviar();
      else mover(1);
    });
  }

  iniciar();
})();
