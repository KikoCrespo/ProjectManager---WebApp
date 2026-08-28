<template>
    <li class="ml-2">
        <div class="flex items-center justify-between cursor-pointer  hover:bg-[#b1b9bb] hover:opacity-70 px-3 py-2 rounded transition"
            @click="toggle">
            <span v-if="node.type === 'folder'">
                {{ node.open ? '📂' : '📁' }}
            </span>
            <span v-else>📄</span>
            <span>{{ node.name }}</span>

            <!-- Botões -->
            <div class="ml-auto flex gap-3 text-gray-400">
                <button v-if="node.type === 'folder'" class="hover:text-white" @click.stop="addFolder"
                    title="Nova pasta">📁+</button>
                <button v-if="node.type === 'folder'" class="hover:text-white" @click.stop="addFile"
                    title="Novo ficheiro">📄+</button>
            </div>
        </div>

        <!-- Subpastas -->
        <ul v-if="node.children && node.open" class="ml-4 border-l border-gray-700 pl-2">
            <TreeNode v-for="(child, i) in node.children" :key="i" :node="child" />
        </ul>
    </li>
</template>

<script setup>
import TreeNode from './TreeNode.vue' // 🔁 IMPORTA A SI MESMO — permitido em Vue 3 recursivo

const props = defineProps({
    node: Object
})

const toggle = () => {
    if (props.node.type === 'folder') props.node.open = !props.node.open
}

const addFile = () => {
    const name = prompt('Nome do novo ficheiro:')
    if (name) props.node.children.push({ name, type: 'file' })
}

const addFolder = () => {
    const name = prompt('Nome da nova pasta:')
    if (name) props.node.children.push({ name, type: 'folder', open: false, children: [] })
}
</script>
