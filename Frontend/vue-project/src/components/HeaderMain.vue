<template>
    <header class="h-[9vh] flex items-center justify-between bg-[#1e1e1e] text-white px-8">
        <div class="flex items-center gap-4">
            <input type="text" placeholder="Search..."
                class="bg-[#2a3136] text-white rounded px-3 py-1 focus:outline-none focus:ring-1 focus:ring-[#2d78a0]" />
            <button @click="showModal = true" class="bg-[#2d78a0] px-3 py-1 rounded hover:bg-[#3695c8] transition" >
                New task +
            </button>

        </div>

        <ul class="flex items-center gap-6">
            <li>
                <CalendarPreview :event="nextEvent" @add-event="openEventModal" />
            </li>
            <li class="p-2 rounded-md hover:bg-gray-700 hover:opacity-90 transition">
                <a href="/" class="">
                    <BellIcon class="w-6 h-6 text-white hover:text-[#3695c8] transition" />
                </a>
            </li>
            <li class="p-2 rounded-md hover:bg-gray-700 hover:opacity-90 transition">
                <a href="#" class="">
                    <ChatBubbleBottomCenterTextIcon class="w-6 h-6  hover:text-[#3695c8] transition" />
                </a>
            </li>
            <li class="p-2 rounded-md hover:bg-gray-700 hover:opacity-90 transition">
                <a href="/login" class="hover:underline">Login</a>
            </li>
            <li class="flex items-center gap-3 ">
                <RouterLink :to="`/details/${userId}`" class="text-white hover:underline">
                    {{ userName }}
                </RouterLink>
                <img src="../assets/teste.jpg" alt="avatar" class="rounded-full w-10 h-10 object-cover" />
            </li>
        </ul>
    </header>

    <AddTaskModal v-show="showModal" @close="showModal = false"  @create="createTask"/>
</template>


<script setup>
import { BellIcon, ChatBubbleBottomCenterTextIcon } from '@heroicons/vue/24/solid'
import AddTaskModal from '@/components/AddTaskModal.vue'
import CalendarPreview from './CalendarPreview.vue'
import { ref } from 'vue'
import api from '@/Interceptor/AxiosInterceptor.js'

const showModal = ref(false)
const tasks = ref([])

const props = defineProps({
    userName: {
        type: String,
        required: true
    },
    userId: {
        type: [String, Number],
        required: true
    }
})

async function createTask(payload) {
    try {
        const requestPayload = {
            projectId: Number(payload.projectId),
            title: payload.taskName,
            description: payload.description,
            helpers: payload.members.map(Number),
            endDate: payload.expectedDate,
            badge: payload.badge,
            state: 'Pending',
        }

        console.log('Creating task with payload:', requestPayload)

        const { data } = await api.post('/task/create', requestPayload)
        tasks.value.push(data)
        showModal.value = false
    } catch (error) {
        console.error('Error creating task:', error.response?.data ?? error)
    }
}


</script>