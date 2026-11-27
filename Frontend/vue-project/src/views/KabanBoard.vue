<template>
    <div class="flex h-full min-h-0 w-full flex-col overflow-hidden p-4">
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
            class="flex min-h-0 min-w-[280px] max-w-[320px] flex-1 flex-col rounded bg-white/5 p-3"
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
    </div>
</template>

<script setup>
import { reactive, ref, watch, onMounted } from 'vue'
import { PencilIcon, TrashIcon } from '@heroicons/vue/24/solid'

const STORAGE_KEY = 'kanban-data-v1'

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

onMounted(() => {
    if (!loadFromStorage()) {
        // seed default columns
        columns.push(
            { id: makeId('col-'), title: 'Backlog', cards: [], newCardTitle: '' },
            { id: makeId('col-'), title: 'Em Progresso', cards: [], newCardTitle: '' },
            { id: makeId('col-'), title: 'Concluído', cards: [], newCardTitle: '' }
        )
        saveToStorage()
    }
})

// persistir quando columns muda
watch(
    () => columns.map(c => ({ id: c.id, title: c.title, cards: c.cards })),
    () => saveToStorage(),
    { deep: true }
)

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
