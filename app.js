const SUPABASE_URL = 'https://cditkxdcoselfugbpcpu.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_KeVmsUnDDY6BKMfOXscVHQ_Lv8xGtGp';

const { createClient } = supabase;
const db = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const form = document.getElementById('task-form');
const tituloInput = document.getElementById('titulo');
const responsableInput = document.getElementById('responsable');
const container = document.getElementById('tareas-container');
const contador = document.getElementById('contador');
const btnSubmit = document.getElementById('btn-submit');

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  await agregarTarea();
});

async function cargarTareas() {
  container.innerHTML = '<p class="loading-state">Cargando tareas...</p>';
  const { data, error } = await db
    .from('tareas')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error(error);
    container.innerHTML = `<p class="error-state">Error al cargar tareas. <button class="link-btn" onclick="cargarTareas()">Reintentar</button></p>`;
    return;
  }
  renderTareas(data);
}

db.channel('tareas-canal')
  .on('postgres_changes', { event: '*', schema: 'public', table: 'tareas' }, () => {
    cargarTareas();
  })
  .subscribe();

async function agregarTarea() {
  const titulo = tituloInput.value.trim();
  const responsable = responsableInput.value.trim();

  if (!titulo || !responsable) {
    if (!titulo) tituloInput.focus();
    else responsableInput.focus();
    return;
  }

  btnSubmit.disabled = true;
  btnSubmit.classList.add('loading');

  const { error } = await db.from('tareas').insert({ titulo, responsable });

  btnSubmit.disabled = false;
  btnSubmit.classList.remove('loading');

  if (error) {
    console.error(error);
    alert('Error al crear la tarea. Intenta de nuevo.');
    return;
  }

  tituloInput.value = '';
  responsableInput.value = '';
  tituloInput.focus();
}

async function toggleEstado(id, completada) {
  const { error } = await db
    .from('tareas')
    .update({ completada: !completada })
    .eq('id', id);

  if (error) {
    console.error(error);
    alert('Error al actualizar la tarea.');
  }
}

async function eliminarTarea(id) {
  if (!confirm('¿Estás seguro de eliminar esta tarea?')) return;

  const { error } = await db
    .from('tareas')
    .delete()
    .eq('id', id);

  if (error) {
    console.error(error);
    alert('Error al eliminar la tarea.');
  }
}

function renderTareas(tareas) {
  contador.textContent = tareas.length;

  if (tareas.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <p class="empty-icon">📋</p>
        <p>No hay tareas aún.</p>
        <p class="empty-hint">Agrega tu primera tarea usando el formulario de arriba.</p>
      </div>`;
    return;
  }

  container.innerHTML = tareas.map(t => `
    <div class="tarea ${t.completada ? 'completada' : ''}" role="listitem">
      <div class="tarea-info">
        <strong class="tarea-titulo">${escapeHtml(t.titulo)}</strong>
        <span class="tarea-responsable">Responsable: ${escapeHtml(t.responsable)}</span>
        <span class="tarea-fecha">${formatearFecha(t.created_at)}</span>
      </div>
      <div class="tarea-acciones">
        <button
          class="btn-estado"
          onclick="toggleEstado('${t.id}', ${t.completada})"
          aria-label="${t.completada ? 'Reabrir tarea: ' + escapeHtml(t.titulo) : 'Marcar como completada: ' + escapeHtml(t.titulo)}"
        >
          ${t.completada ? 'Reabrir' : 'Completar'}
        </button>
        <button
          class="btn-eliminar"
          onclick="eliminarTarea('${t.id}')"
          aria-label="Eliminar tarea: ${escapeHtml(t.titulo)}"
        >
          Eliminar
        </button>
      </div>
    </div>
  `).join('');
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function formatearFecha(fechaISO) {
  if (!fechaISO) return '';
  const d = new Date(fechaISO);
  return d.toLocaleDateString('es-BO', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

cargarTareas();
