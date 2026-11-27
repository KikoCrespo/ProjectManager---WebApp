<template>
    <div class=" p-2  h-full max-h-screen w-full max-w-[87vw] rounded-xl flex flex-col gap-3 ">
        <header class=" text-white border-b-3 border-[#2d78a0]/50 ">
            <h1 class="text-3xl font-semibold text-White">New Project</h1>
            <p class="text-white/70 pt-5 pb-3 pl-2">Create a new project to associate task on Kaban Board </p>
        </header>
        <main class="flex overflow-auto mt-4">
            <form @submit.prevent="addProject"
                class=" text-white flex flex-col gap-20 h-full max-h-[90vh] w-full max-w-[87vw]  p-8 md:p-10 ">
                <div class="grid grid-cols-1 md:grid-cols-2 gap-6 ">
                    <div class="w-[30vw]">
                        <label for="projectName" class="block text-md font-bold">Project Name</label>
                        <input type="text" id="projectName" v-model="project.name"
                            class="w-full px-4 py-2  border-b border-[#2d78a0]/50  focus:outline-none focus:ring-0 "
                            required />
                    </div>
                    <div class="flex flex-col gap-2 ">
                        <div class="flex gap-2 items-center">
                            <label for="members" class="block text-md font-bold">Members</label>
                            <button @click="showAddMembersModal = true" class="">
                                <plus-circle-icon class="w-6 h-6 inline-block" />
                            </button>
                        </div>

                        <div class="text-sm text-white/70">
                            <span v-for="(name, index) in membersNames" :key="index">
                                {{ name }}<span v-if="index < membersNames.length - 1">, </span>
                            </span>
                        </div>

                    </div>
                </div>
                <div class="grid grid-cols-1 md:grid-cols-2 gap-6 ">
                    <div class="w-[30vw]">
                        <label for="projectClient" class="text-md font-bold"> Client </label>
                        <select id="projectClient" v-model="project.client"
                            class="w-full px-4 py-2 border-b border-[#2d78a0]/50 focus:outline-none focus:ring-0"
                            required>
                            <option value="" disabled>Selecione um cliente</option>
                            <option v-for="client in clients" :key="client.id" :value="client.id">
                                {{ client.name }}
                            </option>
                        </select>

                    </div>
                    <div class="w-[30vw]">
                        <label for="localProject" class="text-md font-bold"> Location</label>
                        <input type="text" id="client" v-model="project.location"
                            class="w-full px-4 py-2  border-b border-[#2d78a0]/50  focus:outline-none focus:ring-0 "
                            required />

                    </div>
                </div>


                <div>
                    <label for="description" class="block text-md font-bold mb-1">Description</label>
                    <textarea id="description" v-model="project.description"
                        class="w-full px-4 py-2  border-b border-[#2d78a0]/50  focus:outline-none focus:ring-0 "
                        rows="5" required></textarea>
                </div>

                <div class="grid grid-cols-1 md:grid-cols-2 gap-6 ">
                    <div class="w-[30vw]">
                        <label for="startDate" class="block text-md font-bold mb-1">Start Date</label>
                        <input type="date" id="startDate" v-model="project.startDate"
                            class="w-full px-4 py-2  border-b border-[#2d78a0]/50 focus:outline-none focus:ring-0 "
                            required />
                    </div>
                    <div class="w-[30vw]">
                        <label for="endDate" class="block text-md font-bold mb-1">End Date *</label>
                        <input type="date" id="endDate" v-model="project.endDate"
                            class="w-full px-4 py-2  border-b border-[#2d78a0]/50 focus:outline-none focus:ring-0 "
                            required />
                    </div>
                </div>

                <div class="pt-6">
                    <button type="submit"
                        class="w-30 bg-[#2d78a0] hover:bg-[#3695c8] transition-colors px-3 py-2 rounded text-white font-semibold text-md">
                        Criar Projeto
                    </button>
                </div>
            </form>
        </main>
    </div>
    <AddMemberModal v-show="showAddMembersModal" @close="showAddMembersModal = false" @add-members="handleAddMembers" />
</template>

<script setup>
import { ref } from "vue";
import api from "../Interceptor/AxiosInterceptor.js";
import { onMounted } from "vue";
import { PlusCircleIcon } from '@heroicons/vue/24/outline'
import AddMemberModal from '@/components/AddMemberModal.vue'

const showAddMembersModal = ref(false);
const clients = ref([]);
const members = ref([]);
const membersIds = ref([])
const membersNames = ref([])

const props = defineProps({
    authUser: {
        type: Object,
        required: true
    }
});



onMounted(() => {
    api.get("/clients/list")
        .then((response) => {
            clients.value = response.data;
            console.log("Clientes:", response.data);
        })
        .catch((error) => {
            console.error("Erro ao buscar clientes:", error);
        });

    api.get("/users/list")
        .then((response) => {
            members.value = response.data;
            console.log("Membros:", response.data);
        })
        .catch((error) => {
            console.error("Erro ao buscar membros:", error);
        });
});

const handleAddMembers = (payload) => {
    membersIds.value = payload.ids
    membersNames.value = payload.names
    project.value.membersIds = payload.ids
}


const project = ref({
    name: "",
    description: "",
    startDate: "",
    endDate: "",
    location: "",
    membersIds: []
});


function addProject() {
    console.log("Novo projeto:", project.value);
    api.post("/projects/create", project.value)
        .then((response) => {
            alert("Projeto criado com sucesso!");
            // Limpar o formulário após a criação bem-sucedida
            project.value = {
                name: "",
                description: "",
                startDate: "",
                endDate: "",
                location: "",
                membersIds: []
            };
        })
        .catch((error) => {
            console.error("Erro ao criar o projeto:", error);
            alert(`Erro ao criar o projeto: ${error.response.data.message}`);
        });

}
</script>
