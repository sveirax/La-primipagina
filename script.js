// materias de la malla (acuerdo 487 de 2022). el inglés de nivelación no se incluye
// prereq es la lista de materias que hay que aprobar antes
// matbas solo aparece si el estudiante debe nivelar (soloNivelacion)
// necesitaNivelacion: la materia exige matbas cuando el estudiante nivela
// los 4 créditos de matbas son un supuesto, confirmar en el SIA
// materias fijas de la malla. las de libre elección y la cátedra se agregan en armarMaterias
var baseMaterias = [
  { id: "matbas", nombre: "Matemáticas básicas (nivelación)", creditos: 4, semestre: 1, prereq: [], soloNivelacion: true },
  { id: "fundmat", nombre: "Fundamentos de matemáticas", creditos: 4, semestre: 1, prereq: [], necesitaNivelacion: true },
  { id: "calcdif", nombre: "Cálculo diferencial", creditos: 4, semestre: 1, prereq: [], necesitaNivelacion: true },
  { id: "intro", nombre: "Introducción a la computación y la programación", creditos: 3, semestre: 1, prereq: [] },

  { id: "sistnum", nombre: "Sistemas numéricos", creditos: 4, semestre: 2, prereq: [] },
  { id: "calcint", nombre: "Cálculo integral", creditos: 4, semestre: 2, prereq: ["calcdif"] },
  { id: "alglin", nombre: "Álgebra lineal básica", creditos: 4, semestre: 2, prereq: [] },
  { id: "poo", nombre: "Programación orientada a objetos", creditos: 3, semestre: 2, prereq: ["intro"] },

  { id: "conjuntos", nombre: "Teoría de conjuntos", creditos: 4, semestre: 3, prereq: [] },
  { id: "calcvec", nombre: "Cálculo vectorial", creditos: 4, semestre: 3, prereq: ["calcint"] },
  { id: "prob", nombre: "Probabilidad", creditos: 4, semestre: 3, prereq: ["calcint"] },
  { id: "estruct", nombre: "Estructura de datos", creditos: 3, semestre: 3, prereq: ["poo"] },

  { id: "analreal", nombre: "Análisis real", creditos: 4, semestre: 4, prereq: ["conjuntos"] },
  { id: "edo", nombre: "Ecuaciones diferenciales", creditos: 4, semestre: 4, prereq: ["calcvec"] },
  { id: "algoritmos", nombre: "Algoritmos", creditos: 3, semestre: 4, prereq: ["estruct"] },
  { id: "optnat", nombre: "Optativa naturales y estadística", creditos: 3, semestre: 4, prereq: [] },

  { id: "algabs", nombre: "Álgebra abstracta y computacional", creditos: 4, semestre: 5, prereq: ["conjuntos"] },
  { id: "optmat1", nombre: "Optativa matemáticas y estructuras discretas", creditos: 4, semestre: 5, prereq: [] },
  { id: "optapl1", nombre: "Optativa de computación aplicada", creditos: 3, semestre: 5, prereq: [] },
  { id: "teoria", nombre: "Introducción a la teoría de la computación", creditos: 4, semestre: 5, prereq: ["conjuntos"] },
  { id: "elem", nombre: "Elementos de computador", creditos: 3, semestre: 5, prereq: ["intro"] },

  { id: "optmat2", nombre: "Optativa matemáticas y estructuras discretas", creditos: 4, semestre: 6, prereq: [] },
  { id: "optapl2", nombre: "Optativa de computación aplicada", creditos: 3, semestre: 6, prereq: [] },
  { id: "optalg", nombre: "Optativa algoritmos y teoría de la computación", creditos: 3, semestre: 6, prereq: [] },
  { id: "so", nombre: "Sistemas operativos", creditos: 3, semestre: 6, prereq: ["elem"] },

  { id: "numerico", nombre: "Análisis numérico I", creditos: 4, semestre: 7, prereq: ["intro"] },
  { id: "optseg1", nombre: "Optativa seguridad de información y codificación", creditos: 4, semestre: 7, prereq: [] },

  { id: "optcien", nombre: "Optativa computación científica", creditos: 3, semestre: 8, prereq: [] },
  { id: "optseg2", nombre: "Optativa seguridad de información y codificación", creditos: 3, semestre: 8, prereq: [] },
  { id: "optso", nombre: "Optativa sistemas operativos, de cómputo y compiladores", creditos: 3, semestre: 8, prereq: [] },

  { id: "tesis", nombre: "Trabajo de grado", creditos: 8, semestre: 9, prereq: [] },
];

// libre elección: lista de créditos por semestre, un número por materia. el estudiante lo puede cambiar
// valores iniciales: los de la malla, menos el semestre 1, donde la cátedra ocupa el lugar de la libre elección
var libres = { 1: [], 2: [], 3: [], 4: [], 5: [], 6: [4], 7: [4, 4], 8: [4, 4], 9: [4] };
var CREDITOS_LIBRE = 28;
var cursaCatedra = true;
var materias = [];

// la cátedra cuenta como libre elección pero no entra al promedio: solo sale aprobada o reprobada
var catedra = { id: "catedra", nombre: "Cátedra de inducción a la vida universitaria", creditos: 2, semestre: 1, prereq: [], libre: true, sinPromedio: true, soloCatedra: true };

var aprobadas = [];
var nivela = false;
// notas por id de materia, por ejemplo { calcdif: 4.2 }. se aprueba con 3.0 o más
var notas = {};
var NOTA_MINIMA = 3.0;

// una materia se muestra, salvo matbas cuando el estudiante no nivela
function visible(materia) {
  if (materia.soloNivelacion && !nivela) {
    return false;
  }
  if (materia.soloCatedra && !cursaCatedra) {
    return false;
  }
  return true;
}

// arma la lista completa: materias fijas, cátedra y las de libre elección que eligió el estudiante
function armarMaterias() {
  materias = baseMaterias.slice();
  materias.push(catedra);
  for (var s = 1; s <= 9; s++) {
    for (var k = 0; k < libres[s].length; k++) {
      materias.push({
        id: "libre-" + s + "-" + (k + 1),
        nombre: "Libre elección " + (k + 1) + " (" + libres[s][k] + " créditos)",
        creditos: libres[s][k],
        semestre: s,
        prereq: [],
        libre: true
      });
    }
  }
}

// quita notas y aprobadas de materias que ya no existen, por ejemplo una libre elección que se quitó
function limpiarEstado() {
  var ids = materias.map(function (m) { return m.id; });
  aprobadas = aprobadas.filter(function (id) { return ids.includes(id); });
  for (var id in notas) {
    if (!ids.includes(id)) {
      delete notas[id];
    }
  }
}

function redibujarTodo() {
  armarMaterias();
  limpiarEstado();
  dibujarCreditos();
  dibujarMapa();
  dibujarNotas();
  resumenLibres();
}

function cambiarCatedra(respuesta) {
  cursaCatedra = (respuesta == "si");
  if (!cursaCatedra) {
    delete notas["catedra"];
    aprobadas = aprobadas.filter(function (id) { return id != "catedra"; });
  }
  redibujarTodo();
}

function cambiarCantidadLibres(semestre, texto) {
  var cantidad = Number(texto);
  while (libres[semestre].length < cantidad) {
    libres[semestre].push(4);
  }
  while (libres[semestre].length > cantidad) {
    libres[semestre].pop();
  }
  dibujarLibres();
  redibujarTodo();
}

function cambiarCreditosLibre(semestre, posicion, casilla) {
  var creditos = parseInt(casilla.value);
  if (isNaN(creditos) || creditos < 1 || creditos > 10) {
    casilla.value = libres[semestre][posicion];
    return;
  }
  libres[semestre][posicion] = creditos;
  redibujarTodo();
}

// tabla para elegir cuántas materias de libre elección hay por semestre y sus créditos
function dibujarLibres() {
  var html = "<table><tr><th>Semestre</th><th>Materias</th><th>Créditos de cada una</th></tr>";
  for (var s = 1; s <= 9; s++) {
    var opciones = "";
    for (var n = 0; n <= 3; n++) {
      var marca = "";
      if (libres[s].length == n) {
        marca = " selected";
      }
      opciones += '<option value="' + n + '"' + marca + ">" + n + "</option>";
    }
    var casillas = "";
    for (var k = 0; k < libres[s].length; k++) {
      casillas += '<input type="number" min="1" max="10" value="' + libres[s][k] + '" onchange="cambiarCreditosLibre(' + s + ", " + k + ', this)"> ';
    }
    html += "<tr><td>" + s + '</td><td><select onchange="cambiarCantidadLibres(' + s + ', this.value)">' + opciones + "</select></td><td>" + casillas + "</td></tr>";
  }
  html += "</table>";
  document.getElementById("libres").innerHTML = html;
}

function resumenLibres() {
  var total = 0;
  for (var i = 0; i < materias.length; i++) {
    if (materias[i].libre && visible(materias[i])) {
      total += materias[i].creditos;
    }
  }
  document.getElementById("resumen-libres").textContent = "Créditos de libre elección: " + total + " de " + CREDITOS_LIBRE + " que pide la malla.";
}

// una materia depende de la nivelación si exige matbas o si algún prerrequisito suyo depende
function dependeDeNivelacion(materia) {
  if (materia.necesitaNivelacion) {
    return true;
  }
  for (var i = 0; i < materia.prereq.length; i++) {
    var anterior = materias.find(function (m) { return m.id == materia.prereq[i]; });
    if (dependeDeNivelacion(anterior)) {
      return true;
    }
  }
  return false;
}

// semestre en el que queda una materia
// sin nivelación es el de la malla. con nivelación solo se corre un semestre
// lo que depende de Fundamentos o de Cálculo diferencial, y lo demás queda igual
function semestreDe(materia) {
  if (nivela && dependeDeNivelacion(materia)) {
    return materia.semestre + 1;
  }
  return materia.semestre;
}

// prerrequisitos reales: los de la lista, más matbas si el estudiante nivela
function prerrequisitos(materia) {
  var lista = materia.prereq.slice();
  if (nivela && materia.necesitaNivelacion) {
    lista.push("matbas");
  }
  return lista;
}

// se llama cuando el estudiante responde si debe nivelar
function cambiarNivelacion(respuesta) {
  nivela = (respuesta == "si");
  aprobadas = [];
  for (var id in notas) {
    if (notas[id] >= NOTA_MINIMA) {
      aprobadas.push(id);
    }
  }
  dibujarCreditos();
  dibujarMapa();
  dibujarNotas();
}

// creditos: casillas del primer semestre
function dibujarCreditos() {
  var html = "";
  for (var i = 0; i < materias.length; i++) {
    if (semestreDe(materias[i]) == 1 && visible(materias[i])) {
      html += '<label><input type="checkbox" onchange="sumar()" value="' + materias[i].creditos + '"> ' +
        materias[i].nombre + " (" + materias[i].creditos + ")</label>";
    }
  }
  document.getElementById("materias-primer-semestre").innerHTML = html;
  sumar();
}

function sumar() {
  var casillas = document.querySelectorAll("#materias-primer-semestre input");
  var total = 0;
  for (var i = 0; i < casillas.length; i++) {
    if (casillas[i].checked) {
      total += Number(casillas[i].value);
    }
  }
  document.getElementById("creditos").textContent = total;
  document.getElementById("horas").textContent = total * 3;
}

// mapa: revisa si todos los prerrequisitos ya están aprobados
function estaDisponible(materia) {
  var lista = prerrequisitos(materia);
  for (var i = 0; i < lista.length; i++) {
    if (!aprobadas.includes(lista[i])) {
      return false;
    }
  }
  return true;
}

function dibujarMapa() {
  var html = "";
  if (nivela) {
    html += "<p><strong>Con nivelación, Fundamentos de matemáticas y Cálculo diferencial pasan a segundo semestre, y las materias que dependen de ellas se corren un semestre.</strong></p>";
  }
  for (var s = 1; s <= 9; s++) {
    html += "<h3>Semestre " + s + "</h3>";
    for (var i = 0; i < materias.length; i++) {
      var m = materias[i];
      if (semestreDe(m) == s && visible(m)) {
        var estado = "bloqueada";
        if (notas[m.id] !== undefined && notas[m.id] < NOTA_MINIMA) {
          estado = "reprobada";
        } else if (aprobadas.includes(m.id)) {
          estado = "aprobada";
        } else if (estaDisponible(m)) {
          estado = "disponible";
        }
        html += '<button class="materia ' + estado + '" onclick="aprobar(\'' + m.id + '\')">' + m.nombre + "</button>";
      }
    }
  }
  document.getElementById("mapa").innerHTML = html;
}

function aprobar(id) {
  var materia = materias.find(function (m) { return m.id == id; });
  var reprobada = notas[id] !== undefined && notas[id] < NOTA_MINIMA;
  if (estaDisponible(materia) && !aprobadas.includes(id) && !reprobada) {
    aprobadas.push(id);
    dibujarMapa();
  }
}

function reiniciar() {
  aprobadas = [];
  notas = {};
  dibujarMapa();
  dibujarNotas();
}

// promedio ponderado por créditos de una lista de materias (solo cuenta las que tienen nota)
function promedio(lista) {
  var suma = 0;
  var creditos = 0;
  for (var i = 0; i < lista.length; i++) {
    var nota = notas[lista[i].id];
    if (nota !== undefined && !lista[i].sinPromedio) {
      suma += nota * lista[i].creditos;
      creditos += lista[i].creditos;
    }
  }
  if (creditos == 0) {
    return "-";
  }
  return (suma / creditos).toFixed(2);
}

// materias que se muestran en un semestre
function materiasDelSemestre(s) {
  return materias.filter(function (m) { return semestreDe(m) == s && visible(m); });
}

// dibuja una tabla de notas por cada semestre
function dibujarNotas() {
  var html = "";
  for (var s = 1; s <= 9; s++) {
    var filas = "";
    var lista = materiasDelSemestre(s);
    for (var i = 0; i < lista.length; i++) {
      var m = lista[i];
      var valor = "";
      if (notas[m.id] !== undefined) {
        valor = notas[m.id];
      }
      var celda = '<input type="number" min="0" max="5" step="0.1" value="' + valor + '" onchange="guardarNota(\'' + m.id + '\', this)">';
      if (m.sinPromedio) {
        var ap = "";
        var rep = "";
        if (notas[m.id] === 5) { ap = " selected"; }
        if (notas[m.id] === 0) { rep = " selected"; }
        celda = '<select onchange="guardarResultado(\'' + m.id + '\', this.value)"><option value="">Sin resultado</option><option value="ap"' + ap + '>Aprobada</option><option value="rep"' + rep + '>Reprobada</option></select> (no cuenta en el promedio)';
      }
      filas += "<tr><td>" + m.nombre + "</td><td>" + m.creditos + "</td><td>" + celda + "</td>" +
        '<td id="estado-' + m.id + '"></td></tr>';
    }
    html += '<details><summary>Semestre ' + s + ' · promedio: <span id="prom-' + s + '">-</span></summary>' +
      "<table><tr><th>Materia</th><th>Créditos</th><th>Nota</th><th>Estado</th></tr>" + filas + "</table></details>";
  }
  document.getElementById("notas").innerHTML = html;
  actualizarNotas();
}

// la nota decide si la materia queda aprobada, reprobada o sin nota
function guardarNota(id, casilla) {
  var nota = parseFloat(casilla.value);
  if (isNaN(nota) || nota < 0 || nota > 5) {
    delete notas[id];
    casilla.value = "";
  } else {
    notas[id] = nota;
  }
  aprobadas = aprobadas.filter(function (x) { return x != id; });
  if (notas[id] !== undefined && notas[id] >= NOTA_MINIMA) {
    aprobadas.push(id);
  }
  dibujarMapa();
  actualizarNotas();
}

// para la cátedra solo importa si aprobó o reprobó. se guarda 5 si aprobó y 0 si reprobó, solo para saber el estado
function guardarResultado(id, valor) {
  delete notas[id];
  aprobadas = aprobadas.filter(function (x) { return x != id; });
  if (valor == "ap") {
    notas[id] = 5;
    aprobadas.push(id);
  }
  if (valor == "rep") {
    notas[id] = 0;
  }
  dibujarMapa();
  actualizarNotas();
}

// recalcula promedios, estados y la lista de pendientes sin redibujar las tablas
function actualizarNotas() {
  var todas = materias.filter(visible);
  var pendientes = "";

  for (var s = 1; s <= 9; s++) {
    document.getElementById("prom-" + s).textContent = promedio(materiasDelSemestre(s));
  }

  for (var i = 0; i < todas.length; i++) {
    var m = todas[i];
    var estado = "Sin nota";
    if (notas[m.id] !== undefined && notas[m.id] >= NOTA_MINIMA) {
      estado = "Aprobada";
    } else if (notas[m.id] !== undefined) {
      estado = "Reprobada";
      var bloquea = todas.filter(function (x) { return prerrequisitos(x).includes(m.id); })
        .map(function (x) { return x.nombre; });
      pendientes += "<li>" + m.nombre + " (semestre " + semestreDe(m) + ")";
      if (bloquea.length > 0) {
        pendientes += " · bloquea: " + bloquea.join(", ");
      }
      pendientes += "</li>";
    }
    document.getElementById("estado-" + m.id).textContent = estado;
  }

  if (pendientes == "") {
    pendientes = "<li>No tienes materias pendientes.</li>";
  }
  document.getElementById("pendientes").innerHTML = pendientes;
  document.getElementById("acumulado").textContent = promedio(todas);
}

// taller
function calificar() {
  var buenas = 0;
  var respuestas = document.querySelectorAll("input[type=radio]:checked");
  for (var i = 0; i < respuestas.length; i++) {
    if (respuestas[i].value == "bien") {
      buenas++;
    }
  }
  document.getElementById("resultado").textContent = "Acertaste " + buenas + " de 2.";
}

dibujarLibres();
redibujarTodo();