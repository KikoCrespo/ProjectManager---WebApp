<template>
    <div class="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
        <div class="bg-[#1e1e1e] opacity-50 text-white p-6 rounded-lg w-[400px] shadow-lg relative">


            <form @submit.prevent="submitForm" class="flex flex-col gap-5">
                <h2 class="text-2xl font-semibold ">Task Information </h2>
                <div class="mb-4">
                    <label for="projectName" class="block mb-2">Project</label>
                    <button type="button" @click="isOpenProjects = !isOpenProjects"
                        class="w-full flex justify-between items-center px-3 py-2 border border-gray-600 bg-[#2a2a2a] rounded focus:outline-none focus:ring-2 focus:ring-[#2d78a0]">
                        <span>{{ selectedProjectNames.length ? selectedProjectNames.join(', ') : 'Select project' }}</span>
                        <svg class="w-4 h-4 ml-2" fill="none" stroke="currentColor" stroke-width="2"
                            viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7" />
                        </svg>
                    </button>
                    <div v-if="isOpenProjects"
                        class="absolute z-10 mt-1 w-full bg-[#2a2a2a] border border-gray-600 rounded shadow-lg max-h-48 overflow-y-auto">
                        <div v-for="project in projects" :key="project.id" @click="toggleSelectionProjects(project)"
                            class="flex items-center px-3 py-2 hover:bg-[#2d78a0] hover:text-white cursor-pointer">
                            <span class="mr-4">{{  project.name }}</span>
                        </div>
                    </div>
                </div>

                <div class="mb-4">
                    <label for="description" class="block mb-2">Description:</label>
                    <textarea id="description" v-model="description"
                        class="w-full px-3 py-2 border border-gray-600 bg-[#2a2a2a] rounded focus:outline-none focus:ring-2 focus:ring-[#2d78a0]"></textarea>
                </div>

                <div>
                    <label for="members" class="block mb-2">Members:</label>
        
                    <button type="button" @click="isOpen = !isOpen"
                        class="w-full flex justify-between items-center px-3 py-2 border border-gray-600 bg-[#2a2a2a] rounded focus:outline-none focus:ring-2 focus:ring-[#2d78a0]">
                        <span>{{ selectedNames.length ? selectedNames.join(', ') : 'Select members' }}</span>
                        <svg class="w-4 h-4 ml-2" fill="none" stroke="currentColor" stroke-width="2"
                            viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7" />
                        </svg>
                    </button>

                    <div v-if="isOpen"
                        class="absolute z-10 mt-1 w-full bg-[#2a2a2a] border border-gray-600 rounded shadow-lg max-h-48 overflow-y-auto">
                        <div v-for="user in users" :key="user.id" @click="toggleSelectionUsers(user)"
                            class="flex items-center px-3 py-2 hover:bg-[#2d78a0] hover:text-white cursor-pointer">
                            <input type="checkbox" :checked="selected.includes(user.id)"
                                class="m-2 p-2  accent-[#2d78a0]" />
                            <span class="mr-4">{{  user.name }}</span>
                        </div>
                    </div>

                </div>

                <div class="flex justify-between mt-10">
                    <button type="button" @click="$emit('close')"
                        class="px-4 py-2 bg-gray-600 rounded hover:bg-gray-700 transition">
                        Cancelar
                    </button>
                    <button type="submit" class="px-4 py-2 bg-[#2d78a0] rounded hover:bg-[#3695c8] transition">
                        Guardar
                    </button>
                </div>
            </form>

            <!-- Botão para fechar -->
            <button @click="$emit('close')" class="absolute top-3 right-3 text-gray-400 hover:text-white">
                ✕
            </button>
        </div>
    </div>
</template>

<script setup>
import { ref, computed } from 'vue'

const projects = ref([])
const users = ref([])
const description = ref('')


const emit = defineEmits(['close'])

// Podes adicionar lógica para buscar/utilizar utilizadores se necessário
users.value = [
    { id: 1, name: 'Alice' },
    { id: 2, name: 'Bob' },
    { id: 3, name: 'Charlie' },
]

projects.value = [
    { id: 1, name: 'Projeto1' },
    { id: 2, name: 'Projeto2' },
    { id: 3, name: 'Projeto3' },
]

const submitForm = () => {
    console.log('Projeto criado:', projects.name, description.value)
    // Aqui poderias emitir outro evento tipo $emit('create', { projectName, description })
    // se quiseres tratar os dados no componente pai.
    projects.name = ''
    description.value = ''
    // Fecha o modal depois de guardar
    emit('close')
}




const selected = ref([])
const selectedProjects = ref([])
const isOpen = ref(false)
const isOpenProjects = ref(false)

function closeDropdowns() {
    isOpen.value = false
    isOpenProjects.value = false
}


function toggleSelectionUsers(user) {
    if (selected.value.includes(user.id)) {
        selected.value = selected.value.filter((id) => id !== user.id)
    } else {
        selected.value.push(user.id)
    }
}

function toggleSelectionProjects(project) {
    if (selectedProjects.value.includes(project.id)) {
        selectedProjects.value = selectedProjects.value.filter((id) => id !== project.id)
    } else {
        selectedProjects.value.push(project.id)
    }
}

const selectedNames = computed(() =>
    users.value
        ? users.value.filter((u) => selected.value.includes(u.id)).map((u) => u.name)
        : []
)

const selectedProjectNames = computed(() =>
    projects.value
        ? projects.value.filter((p) => selectedProjects.value.includes(p.id)).map((p) => p.name)
        : []
)

</script>
