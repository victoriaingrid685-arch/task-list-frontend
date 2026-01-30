const API_URL = "https://mini-projeto-m2-kkoo.onrender.com/tarefas";

const taskList = document.getElementById("taskList");
const form = document.getElementById("taskForm");
const tituloInput = document.getElementById("titulo");
const descricaoInput = document.getElementById("descricao");

// MODAL
const modalOverlay = document.getElementById("modalOverlay");
const modalText = document.getElementById("modalText");
const confirmBtn = document.getElementById("confirmBtn");
const cancelBtn = document.getElementById("cancelBtn");

let tarefaParaExcluir = null;

// =======================
// BUSCAR TAREFAS
// =======================

async function carregarTarefas() {
  try {
    const res = await fetch(API_URL);

    if (!res.ok) throw new Error("Erro ao buscar tarefas");

    const tarefas = await res.json();

    renderizarTarefas(tarefas);
    atualizarStats(tarefas); // 👈 AQUI

  } catch (err) {
    taskList.innerHTML = `<p>⚠️ API fora do ar</p>`;
  }
}

// =======================
// RENDERIZAR
// =======================

function renderizarTarefas(tarefas) {
  taskList.innerHTML = "";

  tarefas.forEach(tarefa => {
    const div = document.createElement("article");
    div.classList.add("task");

    if (tarefa.status === "concluída") {
      div.classList.add("done");
    }

    div.innerHTML = `
      <strong contenteditable="false">${tarefa.titulo}</strong>
      <p contenteditable="false">${tarefa.descricao}</p>

      <div class="actions">
        <button class="status-btn">
          ${tarefa.status === "a fazer" ? "Concluir" : "Reabrir"}
        </button>

        <button class="edit-btn">Editar</button>
        <button class="delete-btn">Excluir</button>
      </div>
    `;

    div.querySelector(".status-btn").onclick = () =>
      atualizarStatus(tarefa.id, tarefa.status);

    div.querySelector(".delete-btn").onclick = () =>
      deletarTarefa(tarefa.id);

    div.querySelector(".edit-btn").onclick = () =>
      ativarEdicao(div, tarefa);

    taskList.appendChild(div);
  });
}

// =======================
// CRIAR
// =======================

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const novaTarefa = {
    titulo: tituloInput.value,
    descricao: descricaoInput.value
  };

  await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(novaTarefa)
  });

  form.reset();
  carregarTarefas();
});

// =======================
// STATUS
// =======================

async function atualizarStatus(id, statusAtual) {
  const novoStatus =
    statusAtual === "a fazer" ? "concluída" : "a fazer";

  await fetch(`${API_URL}/${id}/status`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status: novoStatus })
  });

  carregarTarefas();
}

// =======================
// DELETE
// =======================

function deletarTarefa(id) {
  tarefaParaExcluir = id;

  modalText.textContent = "Deseja realmente excluir esta tarefa?";
  modalOverlay.classList.remove("hidden");
}

cancelBtn.onclick = () => {
  modalOverlay.classList.add("hidden");
  tarefaParaExcluir = null;
};

confirmBtn.onclick = async () => {
  if (!tarefaParaExcluir) return;

  await fetch(`${API_URL}/${tarefaParaExcluir}`, {
    method: "DELETE"
  });

  modalOverlay.classList.add("hidden");
  tarefaParaExcluir = null;

  carregarTarefas();
};

// =======================
// EDITAR INLINE
// =======================

function ativarEdicao(card, tarefa) {
  const titulo = card.querySelector("strong");
  const desc = card.querySelector("p");
  const btn = card.querySelector(".edit-btn");

  if (btn.textContent === "Editar") {
    titulo.contentEditable = true;
    desc.contentEditable = true;

    titulo.focus();
    btn.textContent = "Salvar";
  } else {
    atualizarTarefa(tarefa.id, titulo.textContent, desc.textContent);
  }
}

async function atualizarTarefa(id, titulo, descricao) {
  await fetch(`${API_URL}/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ titulo, descricao })
  });

  carregarTarefas();
}

carregarTarefas();

function atualizarStats(tarefas) {
  const total = tarefas.length;
  const concluidas = tarefas.filter(t => t.status === "concluída").length;

  document.getElementById("statsText").textContent =
    `${total} tarefas — ${concluidas} concluídas`;
}

