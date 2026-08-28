<template>
    <div class="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
        <div class="bg-[#1e1e1e] opacity-50 text-white p-6 rounded-lg w-[400px] shadow-lg relative">


            <form @submit.prevent="submitForm" class="flex flex-col gap-5">
                <h2 class="text-2xl font-semibold ">Members </h2>

                <div v-for="user in filteredUsers" :key="user.id" @click="toggleSelectionUsers(user)"
                    class="flex gap-5 items-center px-3 py-2 hover:bg-[#2d78a0] hover:text-white cursor-pointer">
                    <span class="m-4">{{ user.name }}</span>
                    <input type="checkbox" :checked="selected.includes(user.id)" class="m-2 p-10 accent-[#2d78a0]" />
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

            <button @click="$emit('close')" class="absolute top-3 right-3 text-gray-400 hover:text-white">
                ✕
            </button>
        </div>
    </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import api from "../Interceptor/AxiosInterceptor.js";

const users = ref([])

const props = defineProps({
    userName: {
        type: String,
        required: true
    }
});

const filteredUsers = computed(() => {
    console.log("Filtrando utilizadores, excluindo:", props.userName);
    return users.value.filter(user => user.name !== props.userName);
});

const emit = defineEmits(['close', 'add-members'])

onMounted(() => {
    api.get("/users/list")
        .then((response) => {
            users.value = response.data;
            console.log("Utilizadores:", response.data);
        })
        .catch((error) => {
            console.error("Erro ao buscar utilizadores:", error);
        });
});


const submitForm = () => {
    console.log('Membros adicionados:', selected.value, selectedNames.value)

    emit('add-members', {
        ids: selected.value,
        names: selectedNames.value
    })

    selected.value = []
    selectedNames.value = []
    // Fecha o modal depois de guardar

    emit('close')
}




const selected = ref([])


function toggleSelectionUsers(user) {
    if (selected.value.includes(user.id)) {
        selected.value = selected.value.filter((id) => id !== user.id)
    } else {
        selected.value.push(user.id)
    }
}

const selectedNames = computed(() =>
    users.value
        ? users.value.filter((u) => selected.value.includes(u.id)).map((u) => u.name)
        : []
)

</script>
