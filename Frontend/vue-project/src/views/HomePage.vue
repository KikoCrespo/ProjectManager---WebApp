<script setup>
import { useAuthGuard } from "../Composables/AuthConfirm.js";
import { useUser } from "../Composables/dataUser.js";
import Sidebar from "../components/SideBar2.vue";
import Header from "../components/HeaderMain.vue";
import Dashboard from '../components/HomeDashboard.vue'


const { checking } = useAuthGuard();
const { user } = useUser();



</script>

<template>
    <div v-if="checking" class="bg-[#000000] h-screen flex flex-col items-center justify-center gap-3 p-4">
        <svg class="animate-spin h-15 w-15  text-[#075985] mb-5" xmlns="http://www.w3.org/2000/svg" fill="none"
            viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"></path>
        </svg>
        <span class="text-xl text-white">A verificar sessão...</span>
    </div>
    <div v-else class="h-screen overflow-hidden">
        <div class="flex h-full min-w-0 overflow-hidden bg-[#808a84]">

            <Sidebar v-if="user" :userName="user.name" />

            <div class="flex min-w-0 flex-1 flex-col">

                <Header v-if="user" :userName="user.name" :userId="user.id" />

                <main class="min-h-0 flex-1 overflow-y-auto overflow-x-hidden bg-[#000000] p-2">
                    <div class="mx-auto h-full min-h-full w-full max-w-[1600px] min-w-0">
                        <router-view />
                    </div>
                </main>
            </div>
        </div>
    </div>

</template>