<template>
    <div class="flex flex-col w-[14vw] justify-between h-full p-4 text-left bg-[#1e1e1e] text-white">
        <!-- Topo -->
        <div class="flex flex-col gap-12">
            <RouterLink to="/" class="mb-4 flex w-full flex-col items-center justify-center gap-2 text-center">
                <img src="../assets/logo.png" alt="Project Manager" class="h-10 w-10 shrink-0 object-contain" />
                <span class="text-sm font-bold leading-tight text-white sm:text-base">Project Manager</span>
            </RouterLink>

            <ul class="flex flex-col gap-2">
                <li class="p-2 flex gap-5 rounded-md hover:bg-gray-700 hover:opacity-90 transition">
                    <presentation-chart-bar-icon class="w-6 h-6 " />
                    <router-link to="/" class="text-lg block">
                        <span>Dashboard</span>
                    </router-link> 
                </li>
                <li class="p-2 flex flex-col gap-1 rounded-md hover:bg-gray-700 hover:opacity-90 transition">
                    <button @click="toggleProjects"
                        class="flex items-center justify-between w-full text-left  hover:text-white py-2">
                        <div class="flex items-center gap-2">
                            <cube-transparent-icon class="w-6 h-6 " />
                            <span class="text-lg">Projects</span>
                        </div>
                        <component :is="showProjects ? ChevronDownIcon : ChevronRightIcon"
                            class="w-5 h-5 transition-transform duration-200" />
                    </button>
                    <transition name="fade">
                        <ul v-if="showProjects" class="ml-6 space-y-1">
                            <li class=" hover:bg-white/10 rounded-md">
                                <RouterLink to="/allProjects" class="p-2 flex gap-2 items-center rounded  ">
                                    <squares2-x2-icon class="w-4 h-4 " />
                                    <span> All Projects</span>
                                </RouterLink>
                            </li>
                            <li class="hover:bg-white/10 rounded-md">
                                <RouterLink to="/myProjects" class="flex gap-2 p-2 items-center rounded ">
                                    <link-icon class="w-4 h-4 " />

                                    <span> My Projects</span>
                                </RouterLink>
                            </li>
                            <li class=" hover:bg-white/10 rounded-md">
                                <RouterLink :userName="userName" to="/addProjects" class="flex gap-2 p-2 items-center rounded ">
                                    <PlusIcon class="w-4 h-4" />
                                    <span>New Project</span>
                                </RouterLink>

                            </li>
                        </ul>
                    </transition>

                </li>
                <li class="p-2 rounded-md hover:bg-gray-700 hover:opacity-90 transition">

                    <RouterLink to="/board" class="text-lg flex gap-2 items-center ">
                        <clipboard-document-list-icon class="w-6 h-6 " />
                        Board [Tasks]
                    </RouterLink>
                </li>
            </ul>

        </div>

        <!-- Footer -->
        <footer class="flex justify-between items-center p-2 border-t border-gray-600 mt-4">
            <a href="/" class="text-white text-lg hover:underline">{{ userName }}</a>
            <img src="../assets/teste.jpg" alt="avatar" class="rounded-full w-10 h-10 object-cover" />
        </footer>
    </div>
</template>


<script setup>
import { RouterLink } from 'vue-router'
import { ref } from 'vue'
import { Squares2X2Icon, PlusIcon, CubeTransparentIcon, ChevronDownIcon, ChevronRightIcon, LinkIcon } from '@heroicons/vue/24/outline'
import { ClipboardDocumentListIcon, PresentationChartBarIcon } from '@heroicons/vue/24/outline'

const props = defineProps({
    userName: {
        type: String,
        required: true
    }
})

// controla se o dropdown está aberto
const showProjects = ref(false);


function toggleProjects() {
    showProjects.value = !showProjects.value;
}

</script>