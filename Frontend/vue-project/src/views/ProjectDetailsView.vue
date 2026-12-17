<template>
    <div class="flex flex-col gap-6 p-2 overflow-y-auto">
        <!-- Título Principal -->
        <header class="border-b border-white/10 pb-4 justify-between flex items-center">
            <div class="flex flex-col gap-3">
                <h1 class="text-4xl font-bold text-white tracking-wide">
                    {{ project.name }}
                </h1>
                <p class="text-gray-300 mt-2">
                    Full information about the {{ project.name }} project.
                </p>
            </div>
        </header>

        <main class="flex flex-col gap-10 overflow-auto ">
            <section class="flex flex-col gap-6 ">
                <div class="flex justify-between items-center">
                    <h2 class="text-2xl font-semibold text-white mb-6">General Information</h2>
                    <button @click="editFunction" v-if="!onEdit" class="text-white hover:text-gray-300 cursor-pointer">
                        <pencil-square-icon class="w-6 h-6 inline-block" />

                    </button>
                    <button @click="saveFunction" v-if="onEdit" class="text-white hover:text-gray-300 cursor-pointer">
                        <arrow-down-tray-icon class="w-6 h-6 inline-block" />
                    </button>
                </div>
                <div class="grid grid-cols-1 md:grid-cols-3 gap-8 text-white ">
                    <div>
                        <span class="text-blue-300 font-bold">Client</span>
                        <p class="mt-1 text-gray-200">
                            {{ project.client?.name || "N/A" }}
                        </p>
                    </div>
                    <div>
                        <span class="text-blue-300 font-bold">Location</span>
                        <p class="mt-1 text-gray-200">
                            {{ project.location || "N/A" }}
                        </p>
                    </div>
                    <div>
                        <span class="text-blue-300 font-bold">Status</span>
                        <p class="mt-1 text-gray-200">
                            {{ project.status || "In Progress" }}
                        </p>
                    </div>
                </div>
                <div>
                        <span class="text-blue-300  font-bold">Description</span>
                        <p class="mt-1 text-gray-200">
                            {{ project.description }}
                        </p>
                    </div>
            </section>

            <section class="flex flex-col gap-6">
                <h2 class="text-2xl font-semibold text-white mb-6">Timeline</h2>

                <div class="grid grid-cols-1 sm:grid-cols-2 gap-6 text-white">

                    <div>
                        <span class="text-blue-300 font-semibold">Start Date</span>
                        <p class="mt-1 text-gray-200">
                            {{ project.startDate ? new Date(project.startDate).toLocaleDateString() : "N/A" }}
                        </p>
                    </div>

                    <div>
                        <span class="text-blue-300 font-semibold">End Date</span>
                        <p class="mt-1 text-gray-200">
                            {{ project.endDate ? new Date(project.endDate).toLocaleDateString() : "N/A" }}
                        </p>
                    </div>

                </div>
            </section>

            <section class="flex flex-col gap-6">
                <div class="flex gap-3 items-center">
                    <h2 class="text-2xl font-semibold text-white mb-6">Team Members</h2>

                    <button @click="showMembersModal = true" class="text-white hover:text-gray-300 cursor-pointer"
                        title="Adicionar membros">
                        <plus-circle-icon class="w-6 h-6 inline-block" />
                    </button>
                </div>

                <div v-if="allMembers.length > 0" class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                    <div v-for="member in allMembers" :key="member.id"
                        class="bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl shadow-md p-4 flex flex-col items-center">
                        <div class="w-12 h-12 mb-4">
                            <img v-if="member.avatarUrl" :src="member.avatarUrl || 'https://via.placeholder.com/80'"
                                alt="Avatar" class="w-full h-full rounded-full object-cover">
                            <crown v-else-if="member.role === 'Owner'" class="w-full h-full  object-cover text-white" />
                            <user v-else class="w-full h-full  object-cover text-white" />

                        </div>
                        <h3 class="text-lg font-semibold text-white mb-1">{{ member.name }}</h3>
                        <p class="text-sm text-gray-300">{{ member.role || 'Team Member' }}</p>
                    </div>
                </div>
                <div v-else class="text-gray-300">
                    No team members assigned to this project.
                </div>
            </section>

            <section class="flex flex-col gap-6">
                <div class="flex gap-3 items-center ">
                    <h2 class="text-2xl font-semibold text-white mb-6">Attachments</h2>
                    <button @click="showModal = true" class="text-white hover:text-gray-300 cursor-pointer">
                        <plus-circle-icon class="w-6 h-6 inline-block" />
                    </button>
                </div>

                <!-- Lista de ficheiros já guardados -->
                <div v-if="project.files && project.files.length > 0" class="flex flex-col gap-4">
                    <div v-for="file in project.files" :key="file.id"
                        class="bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl shadow-md p-4 flex justify-between items-center">
                        <div>
                            <h3 class="text-lg font-semibold text-white">{{ file.filename }}</h3>
                            <p class="text-sm text-gray-300">Uploaded at: {{ new Date(file.uploadedAt).toLocaleString()
                                }}</p>
                        </div>
                        <a :href="file.filepath" target="_blank"
                            class="bg-[#075985] hover:bg-[#0a6cae] text-white py-2 px-4 rounded-md font-medium transition-colors duration-200">
                            Download
                        </a>
                    </div>
                </div>
                <div v-else class="text-gray-300">
                    No files available for this project.
                </div>

                <!-- Modal -->
                <div v-if="showModal" class="fixed inset-0 bg-black/50 flex justify-center items-center z-50">
                    <div class="bg-white/10 backdrop-blur-md  rounded-xl p-6 w-[30vw] flex flex-col gap-4">
                        <div class="flex gap-3 items-center justify-between">
                            <h3 class="text-lg font-semibold text-white mb-4">Add Files</h3>
                            <label for="file-upload" class="cursor-pointer text-white hover:text-gray-300">
                                <plus-circle-icon class="w-6 h-6" />
                            </label>
                            <input id="file-upload" type="file" multiple @change="handleFileChange" class="hidden" />
                        </div>

                        <div v-if="selectedFiles.length > 0"
                            class="flex flex-col gap-2 max-h-70 border-t pt-2 overflow-y-auto ">
                            <div v-for="(file, index) in selectedFiles" :key="index"
                                class="text-white flex justify-between items-center ">
                                <span>{{ file.name }} ({{ (file.size / 1024).toFixed(2) }} KB)</span>
                                <button @click="removeFile(index)" class="text-red-500 hover:text-red-400">
                                    <trash-icon class=" w-4 h-4 inline-block" />
                                </button>
                            </div>
                        </div>

                        <div v-else class="flex flex-col gap-2 max-h-70 border-t pt-2 overflow-y-auto ">
                            <span class="text-white">No files selected</span>
                        </div>

                        <div class="flex justify-end gap-3 mt-4">
                            <button @click="showModal = false"
                                class="bg-gray-600 hover:bg-gray-500 text-white py-2 px-4 rounded-md">Cancel</button>
                            <button @click="uploadFile"
                                class="bg-[#075985] hover:bg-[#0a6cae] text-white py-2 px-4 rounded-md">Upload</button>
                        </div>
                    </div>
                </div>
            </section>

            <section class="flex flex-col gap-6">
                <h2 class="text-2xl font-semibold text-white">Associated Tasks</h2>

                <div v-if="associatedTasks.length > 0" class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <button v-for="task in associatedTasks" :key="task.id"
                        @click="openTaskDetails(task.id)"
                        class="rounded-xl border border-white/20 bg-white/10 p-4 text-left transition-colors hover:border-[#3695c8] hover:bg-white/15">
                        <div class="flex items-start justify-between gap-3">
                            <h3 class="text-lg font-semibold text-white hover:underline">{{ task.title }}</h3>
                            <span class="rounded bg-[#075985] px-2 py-1 text-xs text-white">{{ task.badge }}</span>
                        </div>
                        <p class="mt-2 line-clamp-2 text-sm text-gray-300">{{ task.description }}</p>
                        <div class="mt-3 flex items-center justify-between text-sm text-gray-300">
                            <span>{{ task.state }}</span>
                            <span>{{ task.endDate ? new Date(task.endDate).toLocaleDateString() : 'N/A' }}</span>
                        </div>
                    </button>
                </div>

                <div v-else class="text-gray-300">
                    No tasks are associated with you in this project.
                </div>
            </section>

        </main>

    </div>

    <AddMemberModal v-if="showMembersModal" :user-name="project.owner?.name || ''"
        @close="showMembersModal = false" @add-members="addMembersToProject" />
</template>


<script setup>

import { ref, onMounted, computed } from "vue";
import api from "../Interceptor/AxiosInterceptor.js";
import { useRoute, useRouter } from "vue-router";
import AddMemberModal from "../components/AddMemberModal.vue";
import { Crown, User } from "lucide-vue-next";
import { PencilIcon, PencilSquareIcon, ArrowDownTrayIcon, PlusCircleIcon, TrashIcon } from '@heroicons/vue/24/outline'
const route = useRoute();
const router = useRouter();

const currentUserId = ref(null)
try {
    const token = sessionStorage.getItem('access')
    if (token) {
        const payload = JSON.parse(atob(token.split('.')[1]))
        currentUserId.value = payload.id
    }
} catch (error) {
    console.error('Unable to read current user:', error)
}

const onEdit = ref(false)


const project = ref({});
const showMembersModal = ref(false);

const associatedTasks = computed(() => {
    if (!project.value.tasks || !currentUserId.value) return []

    return project.value.tasks.filter(task =>
        task.managerId === currentUserId.value ||
        task.helpers?.some(helper => helper.id === currentUserId.value)
    )
})

const openTaskDetails = (taskId) => {
    router.push(`/tasks/${taskId}`)
}

const allMembers = computed(() => {
    if (!project.value) return [];
    const members = project.value.users || [];
    console.log(members);
    const newMembers = ref([]);


    if (project.value.owner) {
        // Cria uma cópia do owner com role definida
        const ownerWithRole = { ...project.value.owner, role: "Owner" };
        // Se o owner não estiver na lista de membros, adiciona no início
        if (!members.some(m => m.id === project.value.owner.id)) {
            return [ownerWithRole, ...members];
        } else {
            // Se já estiver, substitui a role
            return members.map(m => m.id === project.value.owner.id ? ownerWithRole : m);
        }
    }
    return members;
});

const addMembersToProject = async ({ ids }) => {
    if (!ids?.length || !project.value.id) return;

    try {
        const response = await api.patch(`/projects/${project.value.id}/members`, {
            memberIds: ids,
        });
        project.value.users = response.data.users;
    } catch (error) {
        console.error("Erro ao adicionar membros ao projeto:", error);
    }
};


onMounted(() => {
    const projectId = route.params.id;
    console.log("Fetching details for project ID:", projectId);
    api.get(`/projects/${projectId}`)
        .then((response) => {
            project.value = response.data;
            console.log(project.value)
        })
        .catch((error) => {
            console.error("Error fetching project details:", error);
        });
});


const editFunction = () => {
    onEdit.value = true
    console.log(onEdit.value)
}

const saveFunction = () => {
    console.log("Saving project...")
    // aqui metes o teu PUT/UPDATE
    onEdit.value = false
}

const selectedFile = ref(null);

const handleFileUpload = (event) => {
    selectedFile.value = event.target.files[0];
};

const showModal = ref(false);
const selectedFiles = ref([]);

const handleFileChange = (event) => {
    selectedFiles.value = [...event.target.files];
};

const removeFile = (index) => {
    selectedFiles.value.splice(index, 1);
};

const uploadFile = async () => {
    if (!selectedFile.value) return;

    const formData = new FormData();
    formData.append("file", selectedFile.value);

    try {
        const response = await api.post(`/projects/${project.value.id}/attachments`, formData, {
            headers: { "Content-Type": "multipart/form-data" },
        });

        // adicionar ao array de attachments
        project.value.attachments.push(response.data);
        selectedFile.value = null;
    } catch (error) {
        console.error("Erro ao enviar ficheiro:", error);
    }
};

</script>