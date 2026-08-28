<template>
    <div class="flex items-center  text-white px-4 py-2 rounded-lg shadow-md gap-4">
        <div class="text-center">
            <div class="text-sm text-gray-300">{{ weekday }}</div>
            <div class="text-3xl font-bold leading-none">{{ day }}</div>
        </div>

        <div class="flex flex-col justify-center">
            <div class="text-base font-semibold">{{ event.title }}</div>
            <div class="text-xs text-gray-300">{{ event.time }}</div>
        </div>

        <!-- Ações -->
        <button @click="$emit('add-event')" class="ml-auto text-white text-2xl leading-none hover:text-blue-400">
            +
        </button>
    </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
    event: {
        type: Object,
        default: () => ({
            title: 'Call John Doe',
            time: '11:00 am - 12:30 pm',
            date: new Date(),
        }),
    },
})

const weekday = computed(() =>
    props.event.date.toLocaleDateString('en-PT', { weekday: 'short' })
)
const day = computed(() => props.event.date.getDate())
</script>
