<template>
    <div class="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
        <div class="bg-[#1e1e1e] opacity-50 text-white p-6 rounded-lg w-[400px] shadow-lg relative">


            <form @submit.prevent="submitForm" class="flex flex-col gap-5">
                <h2 class="text-2xl font-semibold ">Task Information </h2>

                <div class="mb-4">
                    <label for="projectName" class="block mb-2">Project</label>
                    <select id="projectName" v-model="selectedProjectId"
                        class="w-full px-3 py-2 border border-gray-600 bg-[#2a2a2a] rounded focus:outline-none focus:ring-2 focus:ring-[#2d78a0]">
                        <option disabled value="">Select project</option>
                        <option v-for="project in projects" :key="project.id" :value="project.id">
                            {{ project.name }}
                        </option>
                    </select>
                </div>

                <div class="mb-4">
                    <label for="description" class="block mb-2">Description:</label>
                    <textarea id="description" v-model="description"
                        class="w-full px-3 py-2 border border-gray-600 bg-[#2a2a2a] rounded focus:outline-none focus:ring-2 focus:ring-[#2d78a0]"></textarea>
                </div>

                <!-- <div v-if= "selectedProjectId">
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
                            <span class="mr-4">{{ user.name }}</span>
                        </div>
                    </div>
                </div> -->

        <div v-if="selectedProjectId">
            <p class="block mb-2">Members:</p>

            <p v-if="!users.length" class="text-sm text-gray-400">No members in this project.</p>

            <div v-else class="max-h-40 overflow-y-auto rounded border border-gray-600 bg-[#2a2a2a]">
                <label v-for="user in users" :key="user.id"
                    class="flex cursor-pointer items-center gap-3 px-3 py-2 hover:bg-[#2d78a0] hover:text-white">
                    <input type="checkbox" :value="user.id" v-model="selected" class="accent-[#2d78a0]" />
                    <span>{{ user.name }}</span>
                </label>
    </div>
    
    </div>


                <div class="mb-4">
                    <label for="expectedDate" class="block mb-2">Expected date:</label>
                    <input id="expectedDate" type="date" v-model="expectedDate" :min="today"
                        class="w-full px-3 py-2 border border-gray-600 bg-[#2a2a2a] rounded [color-scheme:dark] focus:outline-none focus:ring-2 focus:ring-[#2d78a0]" />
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
import { ref, computed, watch, onMounted } from 'vue'
import api from '../Interceptor/AxiosInterceptor.js'

const emit = defineEmits(['close', 'create'])

const projects = ref([])
const description = ref('')
const expectedDate = ref('')
const selectedProjectId = ref(null)
const selected = ref([])
const isOpen = ref(false)

const today = new Date().toISOString().split('T')[0]

onMounted(async () => {
    try {
        const { data } = await api.get('/projects/list/all')
        projects.value = data
    } catch (error) {
        console.error('Error fetching projects:', error)
    }
})

const users = computed(() => projects.value.find((p) => p.id === selectedProjectId.value)?.users ?? [])


function toggleSelectionUsers(user) {
    if (selected.value.includes(user.id)) {
        selected.value = selected.value.filter((id) => id !== user.id)
    } else {
        selected.value.push(user.id)
    }
}

const selectedNames = computed(() =>
    users.value.filter((u) => selected.value.includes(u.id)).map((u) => u.name),
)

function resetForm() {
    selectedProjectId.value = null
    description.value = ''
    expectedDate.value = ''
    selected.value = []
    users.value = []
    isOpen.value = false
}

function closeModal() {
    resetForm()
    emit('close')
}

function submitForm() {
    emit('create', {
        projectId: selectedProjectId.value,
        description: description.value,
        members: selected.value,
        expectedDate: expectedDate.value,
    })
    closeModal()
}
</script>
