// materias de la malla (acuerdo 487 de 2022). el inglés de nivelación no se incluye
// prereq es la lista de materias que hay que aprobar antes
// matbas solo aparece si el estudiante debe nivelar (soloNivelacion)
// necesitaNivelacion: la materia exige matbas cuando el estudiante nivela
// los 4 créditos de matbas son un supuesto, confirmar en el SIA
var materias = [
  { id: "matbas", nombre: "Matemáticas básicas (nivelación)", creditos: 4, semestre: 1, prereq: [], soloNivelacion: true },
  { id: "fundmat", nombre: "Fundamentos de matemáticas", creditos: 4, semestre: 1, prereq: [], necesitaNivelacion: true },
  { id: "calcdif", nombre: "Cálculo diferencial", creditos: 4, semestre: 1, prereq: [], necesitaNivelacion: true },
  { id: "libre", nombre: "Libre elección", creditos: 4, semestre: 1, prereq: [] },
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

  { id: "libre2", nombre: "Libre elección", creditos: 4, semestre: 6, prereq: [] },
  { id: "optmat2", nombre: "Optativa matemáticas y estructuras discretas", creditos: 4, semestre: 6, prereq: [] },
  { id: "optapl2", nombre: "Optativa de computación aplicada", creditos: 3, semestre: 6, prereq: [] },
  { id: "optalg", nombre: "Optativa algoritmos y teoría de la computación", creditos: 3, semestre: 6, prereq: [] },
  { id: "so", nombre: "Sistemas operativos", creditos: 3, semestre: 6, prereq: ["elem"] },

  { id: "libre3", nombre: "Libre elección", creditos: 4, semestre: 7, prereq: [] },
  { id: "numerico", nombre: "Análisis numérico I", creditos: 4, semestre: 7, prereq: ["intro"] },
  { id: "libre4", nombre: "Libre elección", creditos: 4, semestre: 7, prereq: [] },
  { id: "optseg1", nombre: "Optativa seguridad de información y codificación", creditos: 4, semestre: 7, prereq: [] },

  { id: "libre5", nombre: "Libre elección", creditos: 4, semestre: 8, prereq: [] },
  { id: "optcien", nombre: "Optativa computación científica", creditos: 3, semestre: 8, prereq: [] },
  { id: "libre6", nombre: "Libre elección", creditos: 4, semestre: 8, prereq: [] },
  { id: "optseg2", nombre: "Optativa seguridad de información y codificación", creditos: 3, semestre: 8, prereq: [] },
  { id: "optso", nombre: "Optativa sistemas operativos, de cómputo y compiladores", creditos: 3, semestre: 8, prereq: [] },

  { id: "tesis", nombre: "Trabajo de grado", creditos: 8, semestre: 9, prereq: [] },
  { id: "libre7", nombre: "Libre elección", creditos: 4, semestre: 9, prereq: [] }
];

var aprobadas = [];
var nivela = false;
// notas por id de materia, por ejemplo { calcdif: 4.2 }. se aprueba con 3.0 o más
var notas = {};
var NOTA_MINIMA = 3.0;

// una materia se muestra, salvo matbas cuando el estudiante no nivela
function visible(materia) {
  return !materia.soloNivelacion || nivela;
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
    if (nota !== undefined) {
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
      filas += "<tr><td>" + m.nombre + "</td><td>" + m.creditos + "</td>" +
        '<td><input type="number" min="0" max="5" step="0.1" value="' + valor + '" onchange="guardarNota(\'' + m.id + '\', this)"></td>' +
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

dibujarCreditos();
dibujarMapa();
dibujarNotas();