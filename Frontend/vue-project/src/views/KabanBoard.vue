<template>
    <div class="grid h-full min-h-0 w-full grid-cols-[260px_minmax(0,1fr)] gap-4 overflow-hidden p-4">
        <!-- Tasks associadas ao utilizador -->
        <aside class="flex min-h-0 flex-col rounded bg-[#1e1e1e] p-4">
            <div class="mb-4 flex items-center justify-between">
                <div>
                    <h2 class="text-lg font-semibold text-white">As minhas tasks</h2>
                    <p class="text-xs text-white/50">Arraste para o quadro</p>
                </div>
                <span class="rounded bg-white/5 px-2 py-1 text-sm text-white/70">{{ userTasks.length }}</span>
            </div>

            <p v-if="loadingTasks" class="text-sm text-white/60">A carregar tasks...</p>
            <p v-else-if="!userTasks.length" class="text-sm text-white/60">Não existem tasks associadas.</p>

            <div class="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto pr-1">
                <button v-for="task in userTasks" :key="task.id" type="button"
                    draggable="true" @dragstart="onTaskDragStart($event, task)" @click="addTaskToBoard(task)"
                    class="w-full cursor-move rounded border border-white/5 bg-[#2a3136] p-3 text-left text-white hover:border-[#3695c8]">
                    <div class="flex items-start justify-between gap-2">
                        <span class="font-medium">{{ task.title }}</span>
                        <span class="rounded bg-[#2d78a0] px-2 py-0.5 text-xs">{{ task.badge }}</span>
                    </div>
                    <p v-if="task.description" class="mt-1 line-clamp-2 text-sm text-white/60">{{ task.description }}</p>
                    <p v-if="task.project" class="mt-2 text-xs text-[#3695c8]">{{ task.project.name }}</p>
                </button>
            </div>
        </aside>

        <!-- Existing Kanban board -->
        <section class="flex min-h-0 min-w-0 flex-col">
            <!-- Top controls -->
            <div class="mb-4 ml-0 flex flex-none items-center justify-between">
                <h2 class="text-3xl font-semibold text-white ">Board</h2>

                <div class="flex gap-2">
                    <input v-model="newColumnTitle" @keyup.enter="addColumn" placeholder="Nova coluna..."
                        class="px-3 py-2 rounded bg-white/10 text-white placeholder:text-white/60 focus:outline-none" />
                    <button @click="addColumn"
                        class="px-3 py-2 rounded bg-[#2d78a0] text-white hover:bg-[#3695c8]">Adicionar coluna</button>

                    <button @click="resetBoard" class="px-3 py-2 rounded  text-white hover:underline">Reset</button>
                </div>
            </div>

            <!-- Board -->
            <div class="flex min-h-0 flex-1 gap-4 overflow-x-auto overflow-y-hidden pt-10 pb-2">
                <div v-for="(col, colIndex) in columns" :key="col.id"
                class="flex min-h-0 min-w-[280px] max-w-[320px] flex-1 flex-col rounded bg-[#1e1e1e] p-3"
                    @dragover.prevent="onDragOver($event, colIndex)" @drop.prevent="onDrop($event, colIndex)">
                    <!-- Column header -->
                    <div class="flex items-center justify-between mb-3">
                        <div class="flex items-center gap-2">
                            <h3 class="text-lg font-semibold text-white">{{ col.title }}</h3>
                            <span class="text-sm text-white/60 px-2 py-0.5 bg-white/5 rounded">{{ col.cards.length }}</span>
                        </div>

                        <div class="flex items-center gap-1">
                            <button @click="promptRenameColumn(col)" title="Renomear"
                                class="px-2 py-1 rounded hover:bg-white/5 text-white/70">
                                <PencilIcon class="w-4 h-4" />
                            </button>
                            <button @click="deleteColumn(colIndex)" title="Eliminar"
                                class="px-2 py-1 rounded hover:bg-white/5 text-white/70">
                                <TrashIcon class="w-4 h-4" />
                            </button>
                        </div>
                    </div>

                    <!-- Cards list -->
                    <div
                        class="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto pt-3 pr-1 scrollbar-thin scrollbar-thumb-white/20 scrollbar-track-transparent">
                        <div v-for="(card, cardIndex) in col.cards" :key="card.id"
                            class="bg-[#2d78a0] text-white p-2 rounded shadow cursor-move" draggable="true"
                            @dragstart="onDragStart($event, colIndex, cardIndex)" @dragend="onDragEnd">
                            <div class="flex items-start justify-between gap-3 m-2">
                                <div class="flex-1">
                                    <h4 class="font-medium">{{ card.title }}</h4>
                                    <p v-if="card.description" class="text-sm text-white/70 mt-1">{{ card.description }}</p>
                                    <div v-if="card.badge" class="text-xs mt-2 inline-block px-2 py-1 bg-white/5 rounded">
                                        {{ card.badge }}
                                    </div>
                                </div>

                                <div class="flex flex-col items-end gap-1">
                                    <button @click="openEditCard(colIndex, cardIndex)"
                                        class="text-white/80 text-sm px-2 py-1 rounded hover:bg-white/5">
                                        <PencilIcon class="w-4 h-4" />
                                    </button>
                                    <button @click="deleteCard(colIndex, cardIndex)"
                                        class="text-sm px-2 py-1 rounded hover:bg-white/5">
                                        <TrashIcon class="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                        </div>

                        <!-- drop hint when column empty -->
                        <div v-if="col.cards.length === 0" class="text-white/60 text-sm italic">
                            Arrasta cartões aqui ou adiciona um abaixo.
                        </div>
                    </div>


                    <!-- add card -->
                    <div class="pt-3">
                        <input v-model="col.newCardTitle" @keyup.enter="addCard(colIndex)" placeholder="Nova tarefa..."
                            class="w-full px-3 py-2 rounded bg-white/10 text-white placeholder:text-white/60 focus:outline-none" />
                        <div class="flex gap-2 pt-4">
                            <button @click="addCard(colIndex)"
                                class="flex-1 px-3 py-2 rounded bg-[#2d78a0] text-white hover:bg-[#3695c8]">Adicionar</button>
                            <button @click="openAddCardAdvanced(colIndex)"
                                class="px-3 py-2 rounded bg-white/5 text-white">+Detalhes</button>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Edit/Add modal -->
            <div v-if="editingCardModal" class="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
                <div class="w-full max-w-2xl bg-[#0b1220] rounded p-6">
                    <h3 class="text-xl font-semibold text-white mb-4">{{ editingCardIndex === null ? 'Adicionar cartão' :
                        'Editar cartão' }}</h3>

                    <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div>
                            <label class="text-white text-sm">Título</label>
                            <input v-model="modalCard.title"
                                class="w-full px-3 py-2 rounded bg-white/10 text-white focus:outline-none" />
                        </div>

                        <div>
                            <label class="text-white text-sm">Badge (opcional)</label>
                            <input v-model="modalCard.badge"
                                class="w-full px-3 py-2 rounded bg-white/10 text-white focus:outline-none" />
                        </div>

                        <div class="md:col-span-2">
                            <label class="text-white text-sm">Descrição</label>
                            <textarea v-model="modalCard.description" rows="4"
                                class="w-full px-3 py-2 rounded bg-white/10 text-white focus:outline-none"></textarea>
                        </div>
                    </div>

                    <div class="flex justify-end gap-2 mt-4">
                        <button @click="closeModal" class="px-3 py-2 rounded bg-white/5 text-white">Cancelar</button>
                        <button @click="saveModalCard" class="px-3 py-2 rounded bg-[#2d78a0] text-white">Guardar</button>
                    </div>
                </div>
            </div>
        </section>
    </div>
</template>

<script setup>
import { reactive, ref, watch, onMounted } from 'vue'
import { PencilIcon, TrashIcon } from '@heroicons/vue/24/solid'
import api from '@/Interceptor/AxiosInterceptor.js'
import { useUser } from '@/Composables/dataUser.js'

const STORAGE_KEY = 'kanban-data-v1'
const { user } = useUser()

const userTasks = ref([])
const loadingTasks = ref(false)
const draggingTaskId = ref(null)

// estado
const columns = reactive([]) // cada coluna: { id, title, cards: [{id,title,desc,badge}] , newCardTitle }
const newColumnTitle = ref('')
// drag state
const dragging = ref(null) // { fromCol, fromIndex, card }

// modal / editing
const editingCardModal = ref(false)
const editingColIndex = ref(null)
const editingCardIndex = ref(null)
const modalCard = reactive({ id: null, title: '', description: '', badge: '' })

// --- helpers
function makeId(prefix = '') {
    return prefix + Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
}

function saveToStorage() {
    const plain = columns.map(c => ({
        id: c.id,
        title: c.title,
        cards: c.cards.map(k => ({ ...k })),
    }))
    localStorage.setItem(STORAGE_KEY, JSON.stringify(plain))
}

function loadFromStorage() {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return false
    try {
        const parsed = JSON.parse(raw)
        columns.splice(0, columns.length, ...parsed.map(c => ({ ...c, newCardTitle: '' })))
        return true
    } catch (e) {
        console.error('Erro a ler kanban do storage', e)
        return false
    }
}

onMounted(async () => {
    await loadUserTasks()

    if (!loadFromStorage()) {
        columns.push(
            { id: makeId('col-'), title: 'Backlog', cards: [], newCardTitle: '' },
            { id: makeId('col-'), title: 'Em Progresso', cards: [], newCardTitle: '' },
            { id: makeId('col-'), title: 'Concluído', cards: [], newCardTitle: '' }
        )
        saveToStorage()
    }
})

async function loadUserTasks() {
    loadingTasks.value = true
    try {
        const { data } = await api.get('/task/list')
        userTasks.value = data
    } catch (error) {
        console.error('Erro ao carregar tasks:', error)
        userTasks.value = []
    } finally {
        loadingTasks.value = false
    }
}

// persistir quando columns muda
watch(
    () => columns.map(c => ({ id: c.id, title: c.title, cards: c.cards })),
    () => saveToStorage(),
    { deep: true }
)

// --- tasks reais e drag/drop
function onTaskDragStart(event, task) {
    draggingTaskId.value = task.id
    event.dataTransfer.effectAllowed = 'copy'
    event.dataTransfer.setData('text/plain', `task:${task.id}`)
}

function addTaskToBoard(task, colIndex = 0) {
    const existing = columns.some(col => col.cards.some(card => card.taskId === task.id))
    if (existing) return

    columns[colIndex].cards.unshift({
        id: `task-${task.id}`,
        taskId: task.id,
        title: task.title,
        description: task.description || '',
        badge: task.badge || '',
    })
}

// --- coluna CRUD
function addColumn() {
    const title = newColumnTitle.value && newColumnTitle.value.trim()
    if (!title) return
    columns.push({ id: makeId('col-'), title, cards: [], newCardTitle: '' })
    newColumnTitle.value = ''
}

function deleteColumn(index) {
    if (!confirm('Eliminar esta coluna e todos os cartões?')) return
    columns.splice(index, 1)
}

// rename
function promptRenameColumn(col) {
    const newTitle = prompt('Novo nome da coluna:', col.title)
    if (newTitle !== null) col.title = newTitle.trim()
}

// --- card CRUD
function addCard(colIndex) {
    const col = columns[colIndex]
    const title = (col.newCardTitle || '').trim()
    if (!title) return
    const card = { id: makeId('card-'), title, description: '', badge: '' }
    col.cards.unshift(card)
    col.newCardTitle = ''
}

function openAddCardAdvanced(colIndex) {
    editingColIndex.value = colIndex
    editingCardIndex.value = null
    modalCard.id = makeId('card-')
    modalCard.title = ''
    modalCard.description = ''
    modalCard.badge = ''
    editingCardModal.value = true
}

function openEditCard(colIndex, cardIndex) {
    editingColIndex.value = colIndex
    editingCardIndex.value = cardIndex
    const card = columns[colIndex].cards[cardIndex]
    modalCard.id = card.id
    modalCard.title = card.title
    modalCard.description = card.description || ''
    modalCard.badge = card.badge || ''
    editingCardModal.value = true
}

function saveModalCard() {
    const cIdx = editingColIndex.value
    if (cIdx === null) return closeModal()
    if (editingCardIndex.value === null) {
        // add new
        const newCard = {
            id: modalCard.id || makeId('card-'),
            title: (modalCard.title || '').trim(),
            description: (modalCard.description || '').trim(),
            badge: (modalCard.badge || '').trim(),
        }
        if (!newCard.title) return alert('Título obrigatório')
        columns[cIdx].cards.unshift(newCard)
    } else {
        // edit existing
        const card = columns[cIdx].cards[editingCardIndex.value]
        card.title = (modalCard.title || '').trim()
        card.description = (modalCard.description || '').trim()
        card.badge = (modalCard.badge || '').trim()
    }
    closeModal()
}

function closeModal() {
    editingCardModal.value = false
    editingColIndex.value = null
    editingCardIndex.value = null
}

// delete card
function deleteCard(colIndex, cardIndex) {
    if (!confirm('Eliminar este cartão?')) return
    columns[colIndex].cards.splice(cardIndex, 1)
}

// --- drag and drop
function onDragStart(event, fromColIndex, fromCardIndex) {
    dragging.value = { fromCol: fromColIndex, fromIndex: fromCardIndex, card: { ...columns[fromColIndex].cards[fromCardIndex] } }
    // add drag effect
    event.dataTransfer.effectAllowed = 'move'
    // custom payload (not used to transfer structured objects cross-browser, but keep for clarity)
    event.dataTransfer.setData('text/plain', JSON.stringify(dragging.value.card.id))
}

function onDragOver(event, toColIndex) {
    // Allow drop - handled by .prevent on template
    event.dataTransfer.dropEffect = 'move'
}

function onDrop(event, toColIndex) {
    if (draggingTaskId.value) {
        const task = userTasks.value.find(item => item.id === draggingTaskId.value)
        if (task) addTaskToBoard(task, toColIndex)
        draggingTaskId.value = null
        return
    }

    if (!dragging.value) return
    const { fromCol, fromIndex, card } = dragging.value

    // If dropped in the same column and same position nothing special — we just remove original and add to top
    // Remove original (but only if it still exists)
    const srcCol = columns[fromCol]
    if (srcCol && srcCol.cards) {
        const idx = srcCol.cards.findIndex(c => c.id === card.id)
        if (idx !== -1) srcCol.cards.splice(idx, 1)
    }

    // Insert at the top of the target column
    columns[toColIndex].cards.unshift(card)

    dragging.value = null
}

// cleanup on end
function onDragEnd() {
    dragging.value = null
}

// optional reset
function resetBoard() {
    if (!confirm('Resetar o quadro para o estado inicial?')) return
    localStorage.removeItem(STORAGE_KEY)
    columns.splice(0, columns.length)
    columns.push(
        { id: makeId('col-'), title: 'Backlog', cards: [], newCardTitle: '' },
        { id: makeId('col-'), title: 'Em Progresso', cards: [], newCardTitle: '' },
        { id: makeId('col-'), title: 'Concluído', cards: [], newCardTitle: '' }
    )
}
</script>

<style scoped>
/* small scrollbar styling */
::-webkit-scrollbar {
    height: 10px;
    width: 8px;
}

::-webkit-scrollbar-thumb {
    background: rgba(255, 255, 255, 0.08);
    border-radius: 999px;
}
</style>
