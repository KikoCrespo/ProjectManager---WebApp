<template>
    <div class="flex h-full flex-col gap-6 overflow-y-auto p-2 pb-8">
        <header class="flex items-center justify-between border-b border-white/10 pb-4">
            <div>
                <button @click="router.back()" class="mb-3 text-sm text-[#3695c8] hover:underline">
                    ← Back
                </button>
                <h1 class="text-4xl font-bold tracking-wide text-white">{{ task.title || 'Task Details' }}</h1>
            </div>
            <span class="rounded-md bg-[#075985] px-3 py-1 text-sm text-white">{{ task.badge || 'No badge' }}</span>
        </header>

        <p v-if="loading" class="text-gray-300">Loading task...</p>
        <p v-else-if="errorMessage" class="text-red-400">{{ errorMessage }}</p>

        <main v-else class="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <section class="flex flex-col gap-6 rounded-xl border border-white/10 bg-white/5 p-5 lg:col-span-2">
                <div>
                    <h2 class="mb-2 font-semibold text-blue-300">Description</h2>
                    <p class="text-gray-200">{{ task.description || 'No description.' }}</p>
                </div>

                <div>
                    <h2 class="mb-3 font-semibold text-blue-300">Helpers</h2>
                    <div v-if="task.helpers?.length" class="flex flex-wrap gap-2">
                        <span v-for="helper in task.helpers" :key="helper.id"
                            class="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-sm text-white">
                            {{ helper.name }}
                        </span>
                    </div>
                    <p v-else class="text-gray-300">No helpers assigned.</p>
                </div>

                <div>
                    <h2 class="mb-3 font-semibold text-blue-300">Attachments</h2>

                    <div class="mb-4 grid gap-3 sm:grid-cols-[minmax(0,1fr)_180px]">
                        <input type="file" @change="handleAttachmentChange"
                            class="block w-full text-sm text-gray-300 file:mr-3 file:rounded file:border-0 file:bg-[#075985] file:px-3 file:py-2 file:text-white" />
                        <select v-model="attachmentCategory"
                            class="rounded border border-white/20 bg-[#1e1e1e] px-3 py-2 text-white">
                            <option value="General">General</option>
                            <option value="Accounting">Accounting</option>
                            <option value="Drawing">Drawing</option>
                            <option value="Construction Scheme">Construction Scheme</option>
                            <option value="Contract">Contract</option>
                        </select>
                    </div>

                    <button @click="uploadAttachment" :disabled="uploading || !selectedAttachment"
                        class="mb-4 rounded bg-[#075985] px-4 py-2 text-sm font-medium text-white hover:bg-[#0a6cae] disabled:cursor-not-allowed disabled:opacity-50">
                        {{ uploading ? 'Uploading...' : 'Upload attachment' }}
                    </button>

                    <p v-if="attachmentError" class="mb-3 text-sm text-red-400">{{ attachmentError }}</p>

                    <div v-if="task.files?.length" class="flex flex-col gap-3">
                        <div v-for="file in task.files" :key="file.id"
                            class="flex items-center justify-between gap-4 rounded-lg border border-white/10 bg-white/5 p-3">
                            <div class="min-w-0">
                                <p class="truncate font-medium text-white">{{ file.filename }}</p>
                                <p class="text-xs text-gray-400">{{ file.category }} · {{ new Date(file.uploadedAt).toLocaleString() }}</p>
                            </div>
                            <a :href="fileUrl(file.filepath)" target="_blank"
                                class="shrink-0 rounded bg-white/10 px-3 py-2 text-sm text-white hover:bg-white/20">Download</a>
                        </div>
                    </div>
                    <p v-else class="text-gray-300">No attachments for this task.</p>
                </div>
            </section>

            <aside class="flex flex-col gap-5 rounded-xl border border-white/10 bg-white/5 p-5">
                <div>
                    <h2 class="text-sm font-semibold text-blue-300">Project</h2>
                    <button v-if="task.project" @click="router.push(`/projects/${task.project.id}`)"
                        class="mt-1 text-white hover:underline">
                        {{ task.project.name }}
                    </button>
                </div>

                <div>
                    <h2 class="text-sm font-semibold text-blue-300">Status</h2>
                    <p class="mt-1 text-white">{{ task.state || 'Pending' }}</p>
                </div>

                <div>
                    <h2 class="text-sm font-semibold text-blue-300">Manager</h2>
                    <p class="mt-1 text-white">{{ task.manager?.name || 'N/A' }}</p>
                </div>

                <div>
                    <h2 class="text-sm font-semibold text-blue-300">Due date</h2>
                    <p class="mt-1 text-white">{{ task.endDate ? new Date(task.endDate).toLocaleDateString() : 'N/A' }}</p>
                </div>

                <div>
                    <h2 class="text-sm font-semibold text-blue-300">Created at</h2>
                    <p class="mt-1 text-white">{{ task.createdAt ? new Date(task.createdAt).toLocaleString() : 'N/A' }}</p>
                </div>
            </aside>
        </main>
    </div>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import api from '../Interceptor/AxiosInterceptor.js'

const route = useRoute()
const router = useRouter()
const task = ref({})
const loading = ref(true)
const errorMessage = ref('')
const selectedAttachment = ref(null)
const attachmentCategory = ref('General')
const uploading = ref(false)
const attachmentError = ref('')

onMounted(async () => {
    try {
        const { data } = await api.get(`/task/${route.params.id}`)
        task.value = data
    } catch (error) {
        errorMessage.value = error.response?.data?.message || 'Unable to load task details.'
    } finally {
        loading.value = false
    }
})

function handleAttachmentChange(event) {
    selectedAttachment.value = event.target.files?.[0] || null
}

function fileUrl(filepath) {
    return `http://localhost:4000${filepath}`
}

async function uploadAttachment() {
    if (!selectedAttachment.value) return

    uploading.value = true
    attachmentError.value = ''

    const formData = new FormData()
    formData.append('file', selectedAttachment.value)
    formData.append('category', attachmentCategory.value)

    try {
        const { data } = await api.post(`/task/${route.params.id}/attachments`, formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        })

        task.value.files = [data, ...(task.value.files || [])]
        selectedAttachment.value = null
        attachmentCategory.value = 'General'
    } catch (error) {
        attachmentError.value = error.response?.data?.message || 'Unable to upload attachment.'
    } finally {
        uploading.value = false
    }
}
</script>
