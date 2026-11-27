<template>
    <div>
        <h1 class="text-2xl font-bold mb-4">Detalhes do Utilizador</h1>
        <div v-if="userDetails" class="p-6 rounded flex flex-col gap-3 text-white ">
            <p><strong>Nome:</strong> </p>
            <p>{{ userDetails.name }}</p>
            <p><strong>Email:</strong></p>
            <p>{{ userDetails.email }}</p>
            <p><strong>Função:</strong> </p>
            <p>{{ userDetails.role }}</p>
            <p><strong>Empresa:</strong> </p>
            <p>{{ userDetails.enterprise.name }}</p>
            <p><strong>Estado:</strong> </p>
            <p>{{ userDetails.isActive ? 'Ativo' : 'Inativo' }}</p>
            <p><strong>Data de iniciação:</strong> </p>
            <p>{{ new Date(userDetails.createdAt).toLocaleDateString() }}</p>
            <h2 class="text-xl font-semibold mt-4">Projetos Associados</h2>
            <ul class="">
                <li v-for="project in userDetails.projects" :key="project.id" class="mb-2 p-2 list-none hover:underline hover:text-[#3695c8] transition">
                    {{ project.name }}
                </li>
            </ul>       
        </div>
        <div v-else class="text-gray-500">A carregar detalhes do utilizador...</div>
    </div>

</template>

<script setup>  
    import { ref, onMounted } from 'vue';
    import api from "../Interceptor/AxiosInterceptor.js";
    import { useRoute } from 'vue-router';
    
    const route = useRoute();
    const userId = route.params.id;
    const userDetails = ref(null);

    onMounted(async () => {
        try {
            const response = await api.get(`/users/details/${userId}`);
            userDetails.value = response.data;
            console.log('Detalhes do utilizador:', response.data);
        } catch (error) {
            console.error('Erro ao buscar detalhes do utilizador:', error);
        }
    });

</script>