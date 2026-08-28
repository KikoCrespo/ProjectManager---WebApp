<template>
    <div class=" text-gray-200  p-4  flex flex-col text-sm">
        <div class="flex justify-between items-center mb-3">
            <h2 class="text-3xl font-semibold">Explorer</h2>
            <button @click="addFolder" class="hover:text-white text-gray-400 text-lg" title="Adicionar pasta">
                +
            </button>
        </div>

        <div class="overflow-y-auto pt-5">
            <ul class="text-base">
                <TreeNode v-for="(item, index) in tree" :key="index" :node="item" />
            </ul>
        </div>
    </div>
</template>

<script setup>
import { ref } from 'vue'
import TreeNode from './TreeNode.vue'

const tree = ref([
    {
        name: 'Projetos',
        type: 'folder',
        open: true,
        children: [
            { name: 'Frontend', type: 'folder', open: false, children: [] },
            { name: 'Backend', type: 'folder', open: false, children: [] }
        ]
    },
    {
        name: 'Documentos',
        type: 'folder',
        open: true,
        children: [
            { name: 'README.md', type: 'file' },
            { name: 'planos.txt', type: 'file' }
        ]
    }
])

const addFolder = () => {
    const name = prompt('Nome da nova pasta:')
    if (name) {
        tree.value.push({ name, type: 'folder', open: false, children: [] })
    }
}
</script>

<style scoped>
::-webkit-scrollbar {
    width: 6px;
}

::-webkit-scrollbar-thumb {
    background: #f1f1f1;
    border-radius: 4px;
}
</style>
