<script setup>
import { useAuthGuard } from "../Composables/AuthConfirm.js";
import { useUser } from "../Composables/dataUser.js";
import Sidebar from "../components/SideBar2.vue";
import Header from "../components/HeaderMain.vue";

const { checking } = useAuthGuard();
const { user } = useUser();


</script>

<template>
    <div v-if="checking" class="bg-[#808a84] h-screen flex flex-col items-center justify-center gap-3 p-4">
        <svg class="animate-spin h-15 w-15  text-[#075985] mb-5" xmlns="http://www.w3.org/2000/svg" fill="none"
            viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"></path>
        </svg>
        <span class="text-xl text-white">A verificar sessão...</span>
    </div>
    <div v-else>
        <div class="flex h-screen bg-[#808a84]">

            <Sidebar v-if="user" :userName="user.name" />

            <div class="flex flex-col w-screen  ">

                <Header v-if="user" :userName="user.name" />

                <main class="flex-1 bg-[#91989b] p-6 overflow-y-auto h-[calc(100vh-64px)]">
                    <router-view  />
                </main>
            </div>
        </div>
    </div>

</template>