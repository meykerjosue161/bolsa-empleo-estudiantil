const HABILIDADES_DISPONIBLES = [
    "Excel",
    "Python",
    "HTML/CSS",
    "Atención al cliente",
    "Trabajo en equipo",
    "SQL",
    "Comunicación",
    "Inglés"
];

const VACANTES = [
    {
        id: 1,
        titulo: "Pasantía de Análisis de Datos Junior",
        empresa: "ImpulsaTech",
        modalidad: "Pasantía",
        ubicacion: "Remoto / Híbrido",
        habilidades: ["Excel", "Python", "SQL"]
    },
    {
        id: 2,
        titulo: "Asistente de Soporte y Atención Estudiantil",
        empresa: "EduConecta",
        modalidad: "Medio tiempo",
        ubicacion: "Caracas",
        habilidades: ["Atención al cliente", "Comunicación", "Excel"]
    },
    {
        id: 3,
        titulo: "Practicante de Desarrollo Web Frontend",
        empresa: "NovaStudio",
        modalidad: "Pasantía",
        ubicacion: "Remoto",
        habilidades: ["HTML/CSS", "Trabajo en equipo", "Inglés"]
    },
    {
        id: 4,
        titulo: "Auxiliar Administrativo y Operaciones",
        empresa: "LogiAndes",
        modalidad: "Medio tiempo",
        ubicacion: "Miranda",
        habilidades: ["Excel", "Trabajo en equipo", "Comunicación"]
    }
];

const STORAGE_KEY_POSTULADAS = "consigue_labor_postuladas";
const STORAGE_KEY_SKILLS = "consigue_labor_skills";

const estado = {
    seleccionadas: new Set(["Excel", "HTML/CSS", "Comunicación"]),
    busqueda: "",
    modalidad: "todas",
    postuladas: new Set()
};

function cargarEstadoGuardado() {
    try {
        const postuladasGuardadas = JSON.parse(
            localStorage.getItem(STORAGE_KEY_POSTULADAS) || "[]"
        );
        if (Array.isArray(postuladasGuardadas)) {
            postuladasGuardadas.forEach((id) => estado.postuladas.add(Number(id)));
        }
    } catch (e) {
    }

    try {
        const skillsGuardadas = JSON.parse(
            localStorage.getItem(STORAGE_KEY_SKILLS) || "null"
        );
        if (Array.isArray(skillsGuardadas)) {
            estado.seleccionadas = new Set(skillsGuardadas);
        }
    } catch (e) {
    }
}

function guardarPostuladas() {
    try {
        localStorage.setItem(
            STORAGE_KEY_POSTULADAS,
            JSON.stringify([...estado.postuladas])
        );
    } catch (e) {
    }
}

function guardarSkills() {
    try {
        localStorage.setItem(
            STORAGE_KEY_SKILLS,
            JSON.stringify([...estado.seleccionadas])
        );
    } catch (e) {
    }
}

cargarEstadoGuardado();

function calcularCoincidencia(habilidadesVacante) {
    if (!habilidadesVacante.length) {
        return { porcentaje: 0, coincidencias: [], faltantes: [] };
    }
    const coincidencias = habilidadesVacante.filter((h) =>
        estado.seleccionadas.has(h)
    );
    const faltantes = habilidadesVacante.filter(
        (h) => !estado.seleccionadas.has(h)
    );
    const porcentaje = Math.round(
        (coincidencias.length / habilidadesVacante.length) * 100
    );
    return { porcentaje, coincidencias, faltantes };
}

const chipsContenedor = document.getElementById("skills-chips");
const listaVacantes = document.getElementById("lista-vacantes");
const contadorVacantes = document.getElementById("contador-vacantes");
const inputBusqueda = document.getElementById("buscador-vacantes");
const selectModalidad = document.getElementById("filtro-modalidad");

function renderChips() {
    if (!chipsContenedor) return;
    chipsContenedor.innerHTML = "";
    HABILIDADES_DISPONIBLES.forEach((skill) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className =
            "skill-chip" + (estado.seleccionadas.has(skill) ? " active" : "");
        btn.textContent = skill;
        btn.setAttribute(
            "aria-pressed",
            estado.seleccionadas.has(skill) ? "true" : "false"
        );
        btn.addEventListener("click", () => {
            if (estado.seleccionadas.has(skill)) {
                estado.seleccionadas.delete(skill);
            } else {
                estado.seleccionadas.add(skill);
            }
            guardarSkills();
            renderChips();
            renderVacantes();
            renderPostulaciones();
        });
        chipsContenedor.appendChild(btn);
    });
}

function renderVacantes() {
    if (!listaVacantes || !contadorVacantes) return;
    const texto = estado.busqueda.trim().toLowerCase();

    const filtradas = VACANTES.filter((v) => {
        const cumpleModalidad =
            estado.modalidad === "todas" || v.modalidad === estado.modalidad;
        const coincideTexto =
            !texto ||
            v.titulo.toLowerCase().includes(texto) ||
            v.empresa.toLowerCase().includes(texto) ||
            v.habilidades.some((h) => h.toLowerCase().includes(texto));
        return cumpleModalidad && coincideTexto;
    })
        .map((v) => {
            const match = calcularCoincidencia(v.habilidades);
            return { ...v, ...match };
        })
        .sort((a, b) => b.porcentaje - a.porcentaje);

    contadorVacantes.textContent = `${filtradas.length} ${filtradas.length === 1 ? "vacante" : "vacantes"
        }`;
    listaVacantes.innerHTML = "";

    if (!filtradas.length) {
        listaVacantes.innerHTML = `<p class="vacante-meta">No hay vacantes que coincidan con ese filtro.</p>`;
        return;
    }

    filtradas.forEach((v) => {
        const yaPostulado = estado.postuladas.has(v.id);
        const card = document.createElement("article");
        card.className = "vacante-card";

        const tagsHtml = v.habilidades
            .map((h) => {
                const esMatch = estado.seleccionadas.has(h);
                return `<span class="tag-item ${esMatch ? "matched" : ""}">${h}</span>`;
            })
            .join("");

        card.innerHTML = `
      <div class="vacante-top">
        <div>
          <h3 class="vacante-title">${v.titulo}</h3>
          <p class="vacante-meta">${v.empresa} · ${v.ubicacion}</p>
        </div>
        <span class="match-badge">${v.porcentaje}% match</span>
      </div>
      <div class="vacante-tags">${tagsHtml}</div>
      <div class="vacante-footer">
        <span class="vacante-meta">${v.modalidad}</span>
        <div class="vacante-tags">
          <a class="tag-item" href="./detalle.html?id=${v.id}">Ver detalle</a>
          <button type="button" class="btn-postular ${yaPostulado ? "postulado" : ""
            }" data-id="${v.id}">
            ${yaPostulado ? "Postulado" : "Postularme"}
          </button>
        </div>
      </div>
    `;

        const btnPostular = card.querySelector(".btn-postular");
        btnPostular.addEventListener("click", () => {
            if (estado.postuladas.has(v.id)) {
                estado.postuladas.delete(v.id);
            } else {
                estado.postuladas.add(v.id);
            }
            guardarPostuladas();
            renderVacantes();
        });

        listaVacantes.appendChild(card);
    });
}

if (inputBusqueda) {
    inputBusqueda.addEventListener("input", (e) => {
        estado.busqueda = e.target.value;
        renderVacantes();
    });
}

if (selectModalidad) {
    selectModalidad.addEventListener("change", (e) => {
        estado.modalidad = e.target.value;
        renderVacantes();
    });
}


const selectorVacante = document.getElementById("selector-vacante");
const contenedorDetalle = document.getElementById("detalle-vacante");

function renderDetalle(idSeleccionado) {
    if (!contenedorDetalle) return;
    const vacante =
        VACANTES.find((v) => v.id === Number(idSeleccionado)) || VACANTES[0];
    const { porcentaje, coincidencias, faltantes } = calcularCoincidencia(
        vacante.habilidades
    );
    const yaPostulado = estado.postuladas.has(vacante.id);

    const cumplesTexto = coincidencias.length
        ? coincidencias.join(", ")
        : "Ninguna marcada aún";
    const faltanTexto = faltantes.length
        ? faltantes.join(", ")
        : "¡Cubres todas las requeridas!";

    contenedorDetalle.innerHTML = `
    <div class="vacante-top">
      <div>
        <h2 class="vacante-title">${vacante.titulo}</h2>
        <p class="vacante-meta">${vacante.empresa} · ${vacante.ubicacion} · ${vacante.modalidad}</p>
      </div>
      <span class="match-badge">${porcentaje}% match</span>
    </div>
    <p class="vacante-meta"><strong>Habilidades que ya cumples:</strong> ${cumplesTexto}</p>
    <p class="vacante-meta"><strong>Habilidades por reforzar:</strong> ${faltanTexto}</p>
    <div class="vacante-tags">
      ${vacante.habilidades
            .map(
                (h) =>
                    `<span class="tag-item ${estado.seleccionadas.has(h) ? "matched" : ""
                    }">${h}</span>`
            )
            .join("")}
    </div>
    <div class="vacante-footer">
      <a class="tag-item" href="./index.html">← Volver al ranking</a>
      <button type="button" class="btn-postular ${yaPostulado ? "postulado" : ""
        }" id="btn-postular-detalle">
        ${yaPostulado ? "Postulado" : "Postularme"}
      </button>
    </div>
  `;

    const btnDetalle = document.getElementById("btn-postular-detalle");
    if (btnDetalle) {
        btnDetalle.addEventListener("click", () => {
            if (estado.postuladas.has(vacante.id)) {
                estado.postuladas.delete(vacante.id);
            } else {
                estado.postuladas.add(vacante.id);
            }
            guardarPostuladas();
            renderDetalle(vacante.id);
        });
    }
}

function initDetalle() {
    if (!selectorVacante || !contenedorDetalle) return;
    const params = new URLSearchParams(window.location.search);
    const idInicial = Number(params.get("id")) || VACANTES[0].id;

    selectorVacante.innerHTML = VACANTES.map(
        (v) =>
            `<option value="${v.id}" ${v.id === idInicial ? "selected" : ""}>${v.titulo
            } (${v.empresa})</option>`
    ).join("");

    selectorVacante.addEventListener("change", (e) => {
        renderDetalle(e.target.value);
    });

    renderDetalle(idInicial);
}


const listaPostulaciones = document.getElementById("lista-postulaciones");
const contadorPostulaciones = document.getElementById(
    "contador-postulaciones"
);

function renderPostulaciones() {
    if (!listaPostulaciones || !contadorPostulaciones) return;

    const marcadas = VACANTES.filter((v) => estado.postuladas.has(v.id)).map(
        (v) => {
            const match = calcularCoincidencia(v.habilidades);
            return { ...v, ...match };
        }
    );

    contadorPostulaciones.textContent = `${marcadas.length} ${marcadas.length === 1 ? "postulación" : "postulaciones"
        }`;
    listaPostulaciones.innerHTML = "";

    if (!marcadas.length) {
        listaPostulaciones.innerHTML = `
      <article class="vacante-card">
        <h3 class="vacante-title">Aún no has marcado vacantes</h3>
        <p class="vacante-meta">
          Ve al ranking o al detalle de una vacante y haz clic en "Postularme" para verlas aquí.
        </p>
        <div class="vacante-footer">
          <a class="tag-item" href="./index.html">Ir al ranking</a>
          <a class="tag-item" href="./detalle.html">Ver detalle</a>
        </div>
      </article>
    `;
        return;
    }

    marcadas.forEach((v) => {
        const card = document.createElement("article");
        card.className = "vacante-card";

        const tagsHtml = v.habilidades
            .map((h) => {
                const esMatch = estado.seleccionadas.has(h);
                return `<span class="tag-item ${esMatch ? "matched" : ""}">${h}</span>`;
            })
            .join("");

        card.innerHTML = `
      <div class="vacante-top">
        <div>
          <h3 class="vacante-title">${v.titulo}</h3>
          <p class="vacante-meta">${v.empresa} · ${v.ubicacion} · ${v.modalidad}</p>
        </div>
        <span class="match-badge">${v.porcentaje}% match</span>
      </div>
      <div class="vacante-tags">${tagsHtml}</div>
      <div class="vacante-footer">
        <a class="tag-item" href="./detalle.html?id=${v.id}">Ver detalle</a>
        <button type="button" class="btn-postular postulado" data-id="${v.id}">
          Quitar postulación
        </button>
      </div>
    `;

        const btnQuitar = card.querySelector(".btn-postular");
        btnQuitar.addEventListener("click", () => {
            estado.postuladas.delete(v.id);
            guardarPostuladas();
            renderPostulaciones();
        });

        listaPostulaciones.appendChild(card);
    });
}

renderChips();
renderVacantes();
initDetalle();
renderPostulaciones();