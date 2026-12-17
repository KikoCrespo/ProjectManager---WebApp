<template>
    <div class="h-full min-h-0 flex flex-col gap-6 overflow-y-auto p-2 pb-8">
        <header class="flex flex-col gap-4">
            <div class="flex justify-between items-center">
                <h1 class="text-3xl font-semibold text-white">All Projects</h1>
                <router-link to="/addProjects"
                    class="bg-[#075985] text-white py-2 px-4 rounded-md hover:bg-[#0a6cae] transition font-medium">
                    Add Project
                </router-link>
            </div>
            <div class="mt-6 flex flex-wrap gap-4">
                <input v-model="filters.name" type="text" placeholder="Search by name..."
                    class="px-4 py-2 rounded-md bg-white/10 border border-white/20 text-white placeholder-white focus:outline-none focus:ring-2 focus:ring-[#2d78a0]" />

                <select v-model="filters.client"
                    class="px-4 py-2 rounded-md bg-white/10 border border-white/20 text-white focus:outline-none focus:ring-2 focus:ring-[#2d78a0]">
                    <option value="">All Clients</option>
                    <option v-for="client in clientOptions" :key="client.id" :value="client.name">
                        {{ client.name }}
                    </option>
                </select>

                <select v-model="filters.state"
                    class="px-4 py-2 rounded-md bg-white/10 border border-white/20 text-white focus:outline-none focus:ring-2 focus:ring-[#2d78a0]">
                    <option value="">All Status</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                    <option value="On Hold">On Hold</option>
                </select>
            </div>
        </header>

        <main>
            <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6 p-4">
                <div v-for="proj in filteredProjects" :key="proj.id"
                    class="bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl shadow-md p-4 flex flex-col gap-3 justify-between hover:scale-105 transition-transform duration-200">
                    <header class="mb-2">
                        <h2 class="text-lg font-semibold text-white truncate">
                            {{ proj.name }}
                        </h2>
                    </header>

                    <div class="flex-1 mb-2">
                        <p class="text-sm text-gray-200 line-clamp-3">
                            {{ proj.description || 'Short description of the project...' }}
                        </p>
                    </div>

                    <div class="flex flex-col gap-1 text-sm text-gray-300 mb-2">
                        <span><strong>Client:</strong> {{ proj.client?.name || 'N/A' }}</span>
                        <span><strong>Location:</strong> {{ proj.location || 'N/A' }}</span>
                    </div>

                    <div class="flex justify-between items-center text-sm text-gray-200 mb-3">
                        <div class="flex gap-2 items-center">
                            <Circle :class="{
                                'text-green-300': proj.status === 'InProgress',
                                'text-red-400': proj.status === 'Completed',
                                'text-yellow-300': proj.status === 'On Hold',
                                'text-gray-300': !proj.status
                            }"  class="h-5 w-5"/>
                            <span><strong>Status:</strong> {{ proj.status || 'In Progress' }}</span>
                        </div>
                        <span><strong>Deadline:</strong>
                            {{
                                proj.endDate
                                    ? new Date(proj.endDate).toLocaleDateString()
                                    : 'N/A'
                            }}</span>
                    </div>

                    <button @click="goToDetails(proj.id)"
                        class="bg-[#075985] hover:bg-[#0a6cae] text-white py-2 px-4 rounded-md font-medium transition-colors duration-200">
                        View Details
                    </button>
                </div>

                <div v-if="filteredProjects.length === 0" class="col-span-full text-center text-white py-10">
                    No projects match your filters.
                </div>
            </div>
        </main>
    </div>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import api from "../Interceptor/AxiosInterceptor.js";
import { useRouter } from "vue-router";
import { Circle, Crown, User } from "lucide-vue-next";

const router = useRouter();

const projects = ref([]);
const filters = ref({
    name: "",
    client: "",
    state: "",
});


const clientOptions = computed(() => {
    const clients = projects.value
        .map(project => project.client)
        .filter(cliente => cliente)
        .reduce((acumulador, cliente) => {
            if (!acumulador.some(c => c.id === cliente.id)) {
                acumulador.push(cliente);
            }
            return acumulador;
        }, []);

    return clients;
});

const filteredProjects = computed(() => {
    return projects.value.filter((p) => {
        const matchesName = p.name
            .toLowerCase()
            .includes(filters.value.name.toLowerCase());
        const matchesClient =
            !filters.value.client || p.client?.name === filters.value.client;
        const matchesState =
            !filters.value.state ||
            (p.status || "InProgress") === filters.value.state;

        return matchesName && matchesClient && matchesState;
    });
});


onMounted(() => {
    api.get("/projects/list/all")
        .then((response) => {
            projects.value = response.data;
            console.log("Projects fetched:", projects.value);
        })
        .catch((error) => {
            console.error("Error fetching projects:", error);
        });
});

function goToDetails(id) {
    router.push(`/projects/${id}`);
}
</script>
