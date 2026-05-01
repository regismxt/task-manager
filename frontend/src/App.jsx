// ============================================================
// App.jsx — Task Manager Frontend
// React + Tailwind CSS + Axios
// Se comunica com o backend Express na porta 3001
// ============================================================

import { useState, useEffect } from "react";
import axios from "axios";

// -----------------------------------------------------------
// 1. CONFIGURAÇÃO DA API
// Centralizamos a baseURL aqui pra não repetir em todo lugar.
// Se mudar a porta do backend, muda só aqui.
// -----------------------------------------------------------
const api = axios.create({
  baseURL: "http://localhost:3001/api",
});

// -----------------------------------------------------------
// 2. CONSTANTES DE UI
// Paleta de cores e labels para status e prioridade.
// Usamos objetos para mapear facilmente nos componentes.
// -----------------------------------------------------------
const STATUS_CONFIG = {
  todo:        { label: "A Fazer",     color: "bg-slate-700 text-slate-200" },
  in_progress: { label: "Em Progresso", color: "bg-amber-900 text-amber-200" },
  done:        { label: "Concluído",   color: "bg-emerald-900 text-emerald-200" },
};

const PRIORITY_CONFIG = {
  low:    { label: "Baixa",  color: "text-slate-400",  dot: "bg-slate-400" },
  medium: { label: "Média",  color: "text-amber-400",  dot: "bg-amber-400" },
  high:   { label: "Alta",   color: "text-rose-400",   dot: "bg-rose-400" },
};

// -----------------------------------------------------------
// 3. ESTADO INICIAL DO FORMULÁRIO
// Definimos fora do componente pra reutilizar em "resetar form"
// -----------------------------------------------------------
const EMPTY_FORM = {
  title: "",
  description: "",
  status: "todo",
  priority: "medium",
};

// -----------------------------------------------------------
// 4. COMPONENTE PRINCIPAL — App
// Gerencia: lista de tarefas, modal, formulário e chamadas à API
// -----------------------------------------------------------
export default function App() {
  // Estado da lista de tarefas vinda do backend
  const [tasks, setTasks] = useState([]);

  // Estado de loading (enquanto busca dados)
  const [loading, setLoading] = useState(true);

  // Estado do filtro de status selecionado
  const [filter, setFilter] = useState("all");

  // Controla se o modal de criação/edição está aberto
  const [showModal, setShowModal] = useState(false);

  // Tarefa sendo editada (null = criação nova)
  const [editingTask, setEditingTask] = useState(null);

  // Dados do formulário (título, descrição, status, prioridade)
  const [form, setForm] = useState(EMPTY_FORM);

  // Feedback de erro no formulário
  const [formError, setFormError] = useState("");

  // ----------------------------------------------------------
  // 5. EFEITO — busca tarefas ao montar o componente
  // useEffect com [] roda só uma vez, como componentDidMount
  // ----------------------------------------------------------
  useEffect(() => {
    fetchTasks();
  }, []);

  // ----------------------------------------------------------
  // 6. FUNÇÕES DE CRUD
  // ----------------------------------------------------------

  // GET — busca todas as tarefas do backend
  const fetchTasks = async () => {
    try {
      setLoading(true);
      const res = await api.get("/tasks");
      setTasks(res.data);
    } catch (err) {
      console.error("Erro ao buscar tarefas:", err);
    } finally {
      setLoading(false);
    }
  };

  // POST — cria nova tarefa
  const createTask = async () => {
    if (!form.title.trim()) {
      setFormError("O título é obrigatório.");
      return;
    }
    try {
      const res = await api.post("/tasks", form);
      // Adiciona a nova tarefa no topo da lista sem recarregar tudo
      setTasks((prev) => [res.data, ...prev]);
      closeModal();
    } catch (err) {
      setFormError("Erro ao criar tarefa. Tente novamente.");
    }
  };

  // PUT — atualiza tarefa existente
  const updateTask = async () => {
    if (!form.title.trim()) {
      setFormError("O título é obrigatório.");
      return;
    }
    try {
      const res = await api.put(`/tasks/${editingTask._id}`, form);
      // Substitui a tarefa atualizada na lista local
      setTasks((prev) =>
        prev.map((t) => (t._id === editingTask._id ? res.data : t))
      );
      closeModal();
    } catch (err) {
      setFormError("Erro ao atualizar tarefa. Tente novamente.");
    }
  };

  // DELETE — remove tarefa
  const deleteTask = async (id) => {
    if (!confirm("Tem certeza que deseja excluir esta tarefa?")) return;
    try {
      await api.delete(`/tasks/${id}`);
      // Remove da lista local sem precisar rebuscar do backend
      setTasks((prev) => prev.filter((t) => t._id !== id));
    } catch (err) {
      console.error("Erro ao excluir tarefa:", err);
    }
  };

  // ----------------------------------------------------------
  // 7. FUNÇÕES AUXILIARES DE MODAL
  // ----------------------------------------------------------

  // Abre modal para CRIAR (form vazio)
  const openCreateModal = () => {
    setEditingTask(null);
    setForm(EMPTY_FORM);
    setFormError("");
    setShowModal(true);
  };

  // Abre modal para EDITAR (preenche form com dados da tarefa)
  const openEditModal = (task) => {
    setEditingTask(task);
    setForm({
      title: task.title,
      description: task.description || "",
      status: task.status,
      priority: task.priority,
    });
    setFormError("");
    setShowModal(true);
  };

  // Fecha e reseta o modal
  const closeModal = () => {
    setShowModal(false);
    setEditingTask(null);
    setForm(EMPTY_FORM);
    setFormError("");
  };

  // Handler genérico para inputs do formulário
  // Usa o atributo "name" do input pra atualizar o campo certo no estado
  const handleFormChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setFormError("");
  };

  // ----------------------------------------------------------
  // 8. FILTRAGEM LOCAL
  // Filtra as tarefas no front sem nova chamada ao backend
  // ----------------------------------------------------------
  const filteredTasks =
    filter === "all" ? tasks : tasks.filter((t) => t.status === filter);

  // ----------------------------------------------------------
  // 9. RENDER
  // ----------------------------------------------------------
  return (
    <div className="min-h-screen bg-[#0f1117] text-white font-sans">

      {/* HEADER */}
      <header className="border-b border-white/10 bg-[#0f1117]/80 backdrop-blur sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold tracking-tight">Task Manager</h1>
            <p className="text-sm text-white/40">{tasks.length} tarefa(s) no total</p>
          </div>
          <button
            onClick={openCreateModal}
            className="bg-indigo-600 hover:bg-indigo-500 transition-colors text-white text-sm font-medium px-4 py-2 rounded-lg"
          >
            + Nova Tarefa
          </button>
        </div>
      </header>

      {/* FILTROS DE STATUS */}
      <div className="max-w-4xl mx-auto px-6 pt-6">
        <div className="flex gap-2 flex-wrap">
          {/* Botão "Todas" */}
          {[["all", "Todas"], ...Object.entries(STATUS_CONFIG).map(([k, v]) => [k, v.label])].map(
            ([key, label]) => (
              <button
                key={key}
                onClick={() => setFilter(key)}
                className={`text-sm px-3 py-1.5 rounded-full border transition-colors ${
                  filter === key
                    ? "bg-indigo-600 border-indigo-600 text-white"
                    : "border-white/10 text-white/50 hover:text-white hover:border-white/30"
                }`}
              >
                {label}
              </button>
            )
          )}
        </div>
      </div>

      {/* LISTA DE TAREFAS */}
      <main className="max-w-4xl mx-auto px-6 py-6 space-y-3">

        {/* Estado de loading */}
        {loading && (
          <p className="text-white/30 text-sm text-center py-12">Carregando tarefas...</p>
        )}

        {/* Lista vazia */}
        {!loading && filteredTasks.length === 0 && (
          <div className="text-center py-16">
            <p className="text-white/20 text-4xl mb-3">📋</p>
            <p className="text-white/40 text-sm">Nenhuma tarefa encontrada.</p>
            <button
              onClick={openCreateModal}
              className="mt-4 text-indigo-400 text-sm hover:underline"
            >
              Criar primeira tarefa →
            </button>
          </div>
        )}

        {/* Cards de tarefas */}
        {!loading &&
          filteredTasks.map((task) => (
            <TaskCard
              key={task._id}
              task={task}
              onEdit={() => openEditModal(task)}
              onDelete={() => deleteTask(task._id)}
            />
          ))}
      </main>

      {/* MODAL DE CRIAÇÃO / EDIÇÃO */}
      {showModal && (
        <TaskModal
          isEditing={!!editingTask}
          form={form}
          formError={formError}
          onChange={handleFormChange}
          onSubmit={editingTask ? updateTask : createTask}
          onClose={closeModal}
        />
      )}
    </div>
  );
}

// -----------------------------------------------------------
// 10. COMPONENTE: TaskCard
// Exibe uma tarefa na listagem com status, prioridade e ações
// -----------------------------------------------------------
function TaskCard({ task, onEdit, onDelete }) {
  const status   = STATUS_CONFIG[task.status]   || STATUS_CONFIG.todo;
  const priority = PRIORITY_CONFIG[task.priority] || PRIORITY_CONFIG.medium;

  return (
    <div className="bg-white/5 border border-white/10 rounded-xl p-4 flex items-start justify-between gap-4 hover:bg-white/8 transition-colors group">
      <div className="flex-1 min-w-0">
        {/* Título */}
        <p className={`font-medium truncate ${task.status === "done" ? "line-through text-white/30" : ""}`}>
          {task.title}
        </p>

        {/* Descrição (se houver) */}
        {task.description && (
          <p className="text-sm text-white/40 mt-1 line-clamp-2">{task.description}</p>
        )}

        {/* Badges de status e prioridade */}
        <div className="flex items-center gap-2 mt-3 flex-wrap">
          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${status.color}`}>
            {status.label}
          </span>
          <span className={`text-xs flex items-center gap-1 ${priority.color}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${priority.dot}`} />
            {priority.label}
          </span>
        </div>
      </div>

      {/* Botões de ação (aparecem no hover) */}
      <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
        <button
          onClick={onEdit}
          className="text-xs text-white/50 hover:text-white px-2 py-1 rounded border border-white/10 hover:border-white/30 transition-colors"
        >
          Editar
        </button>
        <button
          onClick={onDelete}
          className="text-xs text-rose-400/70 hover:text-rose-400 px-2 py-1 rounded border border-rose-400/10 hover:border-rose-400/30 transition-colors"
        >
          Excluir
        </button>
      </div>
    </div>
  );
}

// -----------------------------------------------------------
// 11. COMPONENTE: TaskModal
// Modal com formulário de criação ou edição de tarefa
// -----------------------------------------------------------
function TaskModal({ isEditing, form, formError, onChange, onSubmit, onClose }) {
  return (
    // Overlay escuro — ao clicar fora do modal, fecha
    <div
      className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      {/* Caixa do modal — stopPropagation evita fechar ao clicar dentro */}
      <div
        className="bg-[#1a1d27] border border-white/10 rounded-2xl w-full max-w-md p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Título do modal */}
        <h2 className="text-lg font-semibold mb-5">
          {isEditing ? "Editar Tarefa" : "Nova Tarefa"}
        </h2>

        {/* Campo: Título */}
        <div className="mb-4">
          <label className="block text-sm text-white/50 mb-1">Título *</label>
          <input
            type="text"
            name="title"
            value={form.title}
            onChange={onChange}
            placeholder="Ex: Criar tela de login"
            className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder-white/20 focus:outline-none focus:border-indigo-500"
          />
        </div>

        {/* Campo: Descrição */}
        <div className="mb-4">
          <label className="block text-sm text-white/50 mb-1">Descrição</label>
          <textarea
            name="description"
            value={form.description}
            onChange={onChange}
            rows={3}
            placeholder="Detalhes opcionais..."
            className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder-white/20 focus:outline-none focus:border-indigo-500 resize-none"
          />
        </div>

        {/* Status e Prioridade lado a lado */}
        <div className="grid grid-cols-2 gap-3 mb-5">
          <div>
            <label className="block text-sm text-white/50 mb-1">Status</label>
            <select
              name="status"
              value={form.status}
              onChange={onChange}
              className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
            >
              {Object.entries(STATUS_CONFIG).map(([key, { label }]) => (
                <option key={key} value={key} className="bg-[#1a1d27]">{label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm text-white/50 mb-1">Prioridade</label>
            <select
              name="priority"
              value={form.priority}
              onChange={onChange}
              className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
            >
              {Object.entries(PRIORITY_CONFIG).map(([key, { label }]) => (
                <option key={key} value={key} className="bg-[#1a1d27]">{label}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Mensagem de erro */}
        {formError && (
          <p className="text-rose-400 text-sm mb-4">{formError}</p>
        )}

        {/* Botões de ação */}
        <div className="flex gap-2 justify-end">
          <button
            onClick={onClose}
            className="text-sm px-4 py-2 rounded-lg border border-white/10 text-white/50 hover:text-white hover:border-white/30 transition-colors"
          >
            Cancelar
          </button>
          <button
            onClick={onSubmit}
            className="text-sm px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-medium transition-colors"
          >
            {isEditing ? "Salvar Alterações" : "Criar Tarefa"}
          </button>
        </div>
      </div>
    </div>
  );
}