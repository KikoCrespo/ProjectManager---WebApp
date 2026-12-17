<template>
    <main class="flex items-center justify-center h-screen bg-[#040404]">
        <div class="relative bg-[#1e1e1e] shadow-xl rounded-md w-full max-w-sm px-8 pb-10 pt-16">
            <div
                class="absolute -top-6 left-1/2 transform -translate-x-1/2 bg-[#075985] w-[80%] py-3 text-center opacity-92 shadow-md">
                <h2 class="text-white text-lg font-bold uppercase tracking-wide m-0">
                    Member Login
                </h2>
            </div>

            <!-- Formulário -->
            <form @submit.prevent="handleLogin" class="flex flex-col gap-6 mt-6">
                <div class="relative">
                    <user-icon class="w-5 h-5 absolute left-3 top-2.5 text-gray-500" />
                    <input type="text" v-model="username" placeholder="Username" required
                        class="w-full bg-gray-200 pl-10 pr-4 py-2 rounded placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#075985]" />
                    <span class="absolute left-3 top-2.5 text-gray-500">
                        <i class="fa fa-user"></i>
                    </span>
                </div>

                <div class="relative">
                    <lock-closed-icon class="w-5 h-5 absolute left-3 top-2.5 text-gray-500" />
                    <input type="password" v-model="password" placeholder="Password" required
                        class="w-full bg-gray-200 pl-10 pr-4 py-2 rounded placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#075985]" />
                    <span class="absolute left-3 top-2.5 text-gray-500">
                        <i class="fa fa-lock"></i>
                    </span>
                </div>

                <button type="submit"
                    class="bg-[#075985] text-white py-2 rounded-md hover:bg-[#0a6cae] transition font-medium">
                    Login
                </button>
            </form>
        </div>
    </main>
</template>

<script setup>
import { ref } from "vue";
import api from "../Interceptor/AxiosInterceptor.js";
import router from "@/router/index.js";
import { onMounted } from "vue";
import { UserIcon, LockClosedIcon } from '@heroicons/vue/24/solid'

onMounted(() => {
    sessionStorage.removeItem("access");
});

const username = ref("");
const password = ref("");

function handleLogin() {
    api.post("/auth/login", {
        email: username.value,
        password: password.value,
    }).then((response) => {
        sessionStorage.setItem("access", response.data.access);

        router.push({ name: "HomeDahboard" });

    }).catch((error) => {
        console.error("Erro no login:", error);
        const message = error.response?.data?.message
            ?? "Não foi possível conectar à API. Verifique se o backend está em execução.";
        alert(`Erro no login: ${message}`);
    });


}



</script>
