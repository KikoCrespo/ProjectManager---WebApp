```vue
<template>
    <section class="ai-shell flex h-full min-h-0 flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-xl shadow-slate-900/5">
        <header class="flex items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-8">
            <div class="flex items-center gap-3">
                <div class="flex h-11 w-11 items-center justify-center rounded-2xl bg-linear-to-br from-sky-500 to-indigo-600 text-white shadow-lg shadow-sky-500/20">
                    <svg class="h-6 w-6" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                        <path d="M12 3.5 13.8 9l5.7 1.8-5.7 1.8L12 18l-1.8-5.4L4.5 10.8 10.2 9 12 3.5Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" />
                        <path d="m19 15 .9 2.6 2.6.9-2.6.9L19 22l-.9-2.6-2.6-.9 2.6-.9L19 15Z" fill="currentColor" />
                    </svg>
                </div>
                <div>
                    <h1 class="text-base font-bold tracking-tight text-slate-900 sm:text-lg">Assistente IA</h1>
                    <p class="text-xs text-slate-500 sm:text-sm">O seu parceiro para organizar ideias e projetos</p>
                </div>
            </div>
            <div class="hidden items-center gap-2 rounded-full border border-emerald-100 bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700 sm:flex">
                <span class="h-2 w-2 rounded-full bg-emerald-500"></span>
                Online
            </div>
        </header>

        <main class="min-h-0 flex-1 overflow-y-auto px-4 py-6 sm:px-8 sm:py-8">
            <div class="mx-auto flex min-h-full w-full max-w-4xl flex-col justify-center">
                <div v-if="!sentPrompt && !response && !loading" class="py-8">
                    <div class="mx-auto max-w-2xl text-center">
                        <div class="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-3xl bg-linear-to-br from-sky-100 to-indigo-100 text-sky-700">
                            <svg class="h-8 w-8" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                                <path d="M12 3.5 13.8 9l5.7 1.8-5.7 1.8L12 18l-1.8-5.4L4.5 10.8 10.2 9 12 3.5Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" />
                                <path d="m19 15 .9 2.6 2.6.9-2.6.9L19 22l-.9-2.6-2.6-.9 2.6-.9L19 15Z" fill="currentColor" />
                            </svg>
                        </div>
                        <p class="mb-2 text-sm font-semibold uppercase tracking-[0.18em] text-sky-700">Project Manager AI</p>
                        <h2 class="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">Como posso ajudar?</h2>
                        <p class="mx-auto mt-3 max-w-lg text-sm leading-6 text-slate-500 sm:text-base">
                            Peça ideias, organize tarefas ou encontre o próximo passo para o seu projeto.
                        </p>
                    </div>

                    <div class="mx-auto mt-9 grid max-w-3xl gap-3 sm:grid-cols-3">
                        <button v-for="suggestion in suggestions" :key="suggestion.title" type="button"
                            class="suggestion-card group rounded-2xl border border-slate-200 bg-white p-4 text-left transition hover:-translate-y-0.5 hover:border-sky-300 hover:shadow-lg hover:shadow-sky-900/5"
                            @click="useSuggestion(suggestion.prompt)">
                            <span class="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-sky-50 text-sky-700 transition group-hover:bg-sky-100">
                                <svg v-if="suggestion.icon === 'plan'" class="h-5 w-5" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M8 5h12M8 12h12M8 19h12M3.5 5h.01M3.5 12h.01M3.5 19h.01" stroke="currentColor" stroke-width="2" stroke-linecap="round" /></svg>
                                <svg v-else-if="suggestion.icon === 'idea'" class="h-5 w-5" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M9 18h6m-5 3h4m-2-19a7 7 0 0 0-4 12.75c.6.4 1 1 1 1.75h6c0-.75.4-1.35 1-1.75A7 7 0 0 0 12 2Z" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" /></svg>
                                <svg v-else class="h-5 w-5" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 3v18m9-9H3m15.36-6.36L5.64 18.36m12.72 0L5.64 5.64" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" /></svg>
                            </span>
                            <span class="block text-sm font-semibold text-slate-800">{{ suggestion.title }}</span>
                            <span class="mt-1 block text-xs leading-5 text-slate-500">{{ suggestion.description }}</span>
                        </button>
                    </div>
                </div>

                <div v-else class="space-y-7 py-3">
                    <div v-if="sentPrompt" class="flex justify-end gap-3">
                        <div class="max-w-[88%] rounded-2xl rounded-tr-md bg-linear-to-br from-sky-600 to-indigo-600 px-5 py-3.5 text-white shadow-md shadow-sky-900/10 sm:max-w-[75%]">
                            <p class="whitespace-pre-wrap text-sm leading-6">{{ sentPrompt }}</p>
                        </div>
                        <div class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-200 text-xs font-bold text-slate-600">EU</div>
                    </div>

                    <div v-if="response || loading" class="flex items-start gap-3 sm:gap-4">
                        <div class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-sky-500 to-indigo-600 text-white shadow-md shadow-sky-500/20">
                            <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 3.5 13.8 9l5.7 1.8-5.7 1.8L12 18l-1.8-5.4L4.5 10.8 10.2 9 12 3.5Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" /></svg>
                        </div>
                        <div class="max-w-[calc(100%-3rem)] rounded-2xl rounded-tl-md border border-slate-200 bg-slate-50 px-5 py-4 text-slate-700 sm:max-w-[85%]">
                            <div v-if="loading" class="flex items-center gap-3 text-sm text-slate-500">
                                <span class="thinking-dots flex gap-1"><i></i><i></i><i></i></span>
                                A preparar uma resposta...
                            </div>
                            <template v-else>
                                <p class="whitespace-pre-wrap text-sm leading-7">{{ response }}</p>
                                <button type="button" class="mt-4 inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-semibold text-slate-500 transition hover:bg-white hover:text-sky-700" @click="copyToClipboard">
                                    <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2" stroke="currentColor" stroke-width="1.7"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" stroke="currentColor" stroke-width="1.7"/></svg>
                                    Copiar resposta
                                </button>
                            </template>
                        </div>
                    </div>
                </div>
            </div>
        </main>

        <footer class="border-t border-slate-100 bg-white/90 px-4 py-4 sm:px-8 sm:py-5">
            <div class="mx-auto max-w-4xl">
                <div class="flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 p-2 pl-4 transition focus-within:border-sky-400 focus-within:bg-white focus-within:ring-4 focus-within:ring-sky-100">
                    <svg class="h-5 w-5 shrink-0 text-slate-400" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 3.5 13.8 9l5.7 1.8-5.7 1.8L12 18l-1.8-5.4L4.5 10.8 10.2 9 12 3.5Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" /></svg>
                    <input id="prompt" v-model="prompt" type="text" placeholder="Escreva a sua mensagem..." aria-label="Mensagem para o assistente IA"
                        class="min-w-0 flex-1 bg-transparent py-2.5 text-sm text-slate-800 outline-none placeholder:text-slate-400"
                        @keyup.enter="sendPrompt" />
                    <button type="button" @click="sendPrompt" :disabled="loading || !prompt.trim()" aria-label="Enviar mensagem"
                        class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-600 text-white shadow-md shadow-sky-600/20 transition hover:bg-sky-700 disabled:cursor-not-allowed disabled:opacity-40">
                        <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12h14m-7-7 7 7-7 7" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" /></svg>
                    </button>
                </div>
                <p class="mt-2.5 text-center text-[11px] text-slate-400">A IA pode cometer erros. Confirme informações importantes.</p>
            </div>
        </footer>
    </section>
</template>
```


<script setup>
import { ref } from "vue";
import api from "../Interceptor/AxiosInterceptor.js";


const prompt = ref("");
const response = ref("");
const loading = ref(false);
const sentPrompt = ref("");
const suggestions = [
    { title: "Planear um projeto", description: "Transforme uma ideia num plano de ação.", prompt: "Ajuda-me a criar um plano de ação para um novo projeto.", icon: "plan" },
    { title: "Encontrar ideias", description: "Explore novas soluções para um desafio.", prompt: "Sugere ideias para melhorar a organização da minha equipa.", icon: "idea" },
    { title: "Priorizar tarefas", description: "Descubra o que deve ser feito primeiro.", prompt: "Como posso priorizar as tarefas mais importantes do meu projeto?", icon: "focus" },
];

const useSuggestion = (suggestion) => {
    prompt.value = suggestion;
    sendPrompt();
};

const sendPrompt = async () => {
    if (!prompt.value.trim()) return;

    sentPrompt.value = prompt.value.trim();
    loading.value = true;
    response.value = "";

    try {
        const res = await api.post("ai/chat", {
            message: prompt.value
        });

        response.value = res.data.response;
        prompt.value = ""; 
    } catch (error) {
        console.error("Error communicating with API:", error);
        response.value = "Error communicating with the AI.";
    } finally {
        loading.value = false;
    }

};

const copyToClipboard = async () => {
    await navigator.clipboard.writeText(response.value);
};



</script>

<style scoped>
.ai-shell {
    background-image: radial-gradient(circle at 50% 0, rgb(224 242 254 / 35%), transparent 36%);
}

.thinking-dots i {
    width: 6px;
    height: 6px;
    border-radius: 9999px;
    background: #0ea5e9;
    animation: dot-pulse 1s infinite ease-in-out;
}

.thinking-dots i:nth-child(2) {
    animation-delay: 150ms;
}

.thinking-dots i:nth-child(3) {
    animation-delay: 300ms;
}

@keyframes dot-pulse {
    0%, 60%, 100% { opacity: 0.35; transform: translateY(0); }
    30% { opacity: 1; transform: translateY(-3px); }
}
</style>
