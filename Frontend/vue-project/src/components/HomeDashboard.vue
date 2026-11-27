<script setup>
import { computed } from 'vue'

/*
  Cada projeto segue a estrutura que já tens na app:
  { id, name, client, location, status, startDate, endDate, budget, spent, team: [nomes] }
  - budget: orçamento total (número)
  - spent: custo real acumulado (número). Se ainda não existir, usa 0.
  Passa os dados reais por prop: <DashboardProjects :projects="projects" />
*/
const props = defineProps({
  projects: {
    type: Array,
    default: () => [
      { id: 1, name: 'Gestão Interna 2025', client: 'Client1', location: 'Lisboa', status: 'InProgress', startDate: '2025-01-15', endDate: '2025-06-30', budget: 18000, spent: 17200, team: ['Fernando Crespo', 'Francisco Crespo'] },
      { id: 2, name: 'Projeto 2 2025', client: 'Client1', location: 'Lisboa', status: 'InProgress', startDate: '2026-03-01', endDate: '2026-12-04', budget: 25000, spent: 21800, team: ['Fernando Crespo'] },
      { id: 3, name: 'Projeto 3', client: 'Client1', location: 'Centro de Leiria', status: 'InProgress', startDate: '2026-06-10', endDate: '2027-02-20', budget: 40000, spent: 14500, team: ['Francisco Crespo', 'Ana Lopes'] },
      { id: 4, name: 'Projeto client2', client: 'Client2', location: 'Rua das Lavadas', status: 'InProgress', startDate: '2026-09-01', endDate: '2027-01-15', budget: 12000, spent: 9600, team: ['Ana Lopes'] },
      { id: 5, name: 'Primeiro projeto user', client: 'Client1', location: 'Porto', status: 'OnHold', startDate: '2026-04-12', endDate: '2027-03-30', budget: 9000, spent: 2100, team: ['Fernando Crespo'] },
      { id: 6, name: 'Projeto2', client: 'Client1', location: 'Rua da Triste', status: 'Completed', startDate: '2025-08-01', endDate: '2025-11-19', budget: 7500, spent: 7100, team: ['Francisco Crespo'] },
      { id: 7, name: 'Portal de clientes', client: 'Client3', location: 'Lisboa', status: 'Planned', startDate: '2027-01-10', endDate: '2027-06-30', budget: 30000, spent: 0, team: [] },
    ],
  },
})

/* ---------- Utilitários ---------- */
const hoje = new Date()
hoje.setHours(0, 0, 0, 0)
const DIA = 86400000

const eur = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 })
const fmtData = (d) => new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
const clamp = (v, min = 0, max = 100) => Math.min(max, Math.max(min, v))

/* ---------- Dados derivados ---------- */
const enriquecidos = computed(() =>
  props.projects.map((p) => {
    const ini = new Date(p.startDate).getTime()
    const fim = new Date(p.endDate).getTime()
    const concluido = p.status === 'Completed'
    const diasRestantes = Math.round((fim - hoje.getTime()) / DIA)
    const tempoPct = clamp(((hoje.getTime() - ini) / (fim - ini)) * 100)
    const orcPct = p.budget ? (p.spent / p.budget) * 100 : 0
    const atrasado = !concluido && diasRestantes < 0

    let risco = 'On track'
    if (orcPct > 100) risco = 'Over budget'
    else if (orcPct - tempoPct > 20) risco = 'At risk'

    return { ...p, concluido, diasRestantes, tempoPct, orcPct, atrasado, risco }
  }),
)

const ativos = computed(() => enriquecidos.value.filter((p) => p.status === 'InProgress'))
const emCurso = computed(() => enriquecidos.value.filter((p) => !p.concluido))

const kpis = computed(() => {
  const orcTotal = ativos.value.reduce((s, p) => s + p.budget, 0)
  const gasto = ativos.value.reduce((s, p) => s + p.spent, 0)
  const emRisco = ativos.value.filter((p) => p.risco !== 'On track').length
  return [
    { label: 'Active projects', value: ativos.value.length, hint: `of ${enriquecidos.value.length} in total` },
    { label: 'Overdue', value: enriquecidos.value.filter((p) => p.atrasado).length, hint: 'past deadline, not completed', alerta: true },
    { label: 'Budget in progress', value: eur.format(gasto), hint: `spent of ${eur.format(orcTotal)}` },
    { label: 'Budget at risk', value: emRisco, hint: 'spending ahead of schedule', alerta: true },
  ]
})

const proximosPrazos = computed(() =>
  [...emCurso.value].sort((a, b) => new Date(a.endDate) - new Date(b.endDate)).slice(0, 6),
)

const porEstado = computed(() => {
  const mapa = {}
  enriquecidos.value.forEach((p) => (mapa[p.status] = (mapa[p.status] || 0) + 1))
  return Object.entries(mapa).map(([nome, n]) => ({ nome, n }))
})

const porCliente = computed(() => {
  const mapa = {}
  enriquecidos.value.forEach((p) => (mapa[p.client] = (mapa[p.client] || 0) + p.budget))
  const arr = Object.entries(mapa).map(([nome, valor]) => ({ nome, valor }))
  const max = Math.max(...arr.map((c) => c.valor), 1)
  return arr.sort((a, b) => b.valor - a.valor).map((c) => ({ ...c, pct: (c.valor / max) * 100 }))
})

const cargaEquipa = computed(() => {
  const mapa = {}
  emCurso.value.forEach((p) => p.team.forEach((m) => (mapa[m] = (mapa[m] || 0) + 1)))
  const arr = Object.entries(mapa).map(([nome, n]) => ({ nome, n }))
  const max = Math.max(...arr.map((m) => m.n), 1)
  return arr.sort((a, b) => b.n - a.n).map((m) => ({ ...m, pct: (m.n / max) * 100 }))
})

/* ---------- Estilos por estado / risco ---------- */
const estadoClasses = {
  InProgress: ' text-yellow-200',
  Completed: 'text-green-400',
  OnHold: ' text-gray-400',
  Planned: 'text-orange-800',
}
const riscoClasses = {
  'On track': 'text-emerald-800',
  'At risk': 'text-amber-800',
  'Over budget': 'text-rose-800',
}
const barraOrcamento = (p) =>
  p.risco === 'Over budget' ? 'bg-rose-600' : p.risco === 'At risk' ? 'bg-amber-500' : 'bg-[#075985]'

function textoPrazo(p) {
  if (p.atrasado) return `${Math.abs(p.diasRestantes)} days overdue`
  if (p.diasRestantes === 0) return 'Due today'
  return `${p.diasRestantes} days left`
}
</script>

<template>
  <div class="h-full overflow-y-auto pr-1 rounded-md p-3">
    <div class="mx-auto flex min-h-full max-w-7xl flex-col gap-5 pb-2">

      <div class="flex flex-wrap items-baseline justify-between gap-2">
        <h1 class="text-2xl font-semibold text-white">Dashboard</h1>
        <span class="text-sm text-white/80">{{ fmtData(hoje) }}</span>
      </div>

      <!-- Indicadores -->
      <section class="grid grid-cols-2 divide-x divide-slate-900/15 rounded-lg bg-[#1e1e1e] lg:grid-cols-4">
        <div v-for="k in kpis" :key="k.label" class="px-5 py-4">
          <p class="text-sm text-white">{{ k.label }}</p>
          <p
            class="mt-1 text-3xl font-semibold tabular-nums"
            :class="k.alerta && Number(k.value) > 0 ? 'text-rose-700' : 'text-white'"
          >
            {{ k.value }}
          </p>
          <p class="mt-1 text-sm text-[#2d78a0]">{{ k.hint }}</p>
        </div>
      </section>

      <!-- Tempo vs orçamento (bloco principal) -->
      <section class="rounded-lg bg-[#1e1e1e] p-5">
        <div class="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 class="text-base font-semibold text-slate-900">Time vs budget</h2>
            <p class="text-sm text-slate-600">
              Active projects. When the budget bar is ahead of the time bar, spending is outpacing the schedule.
            </p>
          </div>
          <div class="flex items-center gap-4 text-sm text-slate-700">
            <span class="flex items-center gap-1.5"><span class="h-2 w-4 rounded-full bg-slate-500"></span>Time elapsed</span>
            <span class="flex items-center gap-1.5"><span class="h-2 w-4 rounded-full bg-[#075985]"></span>Budget used</span>
          </div>
        </div>

        <p v-if="!ativos.length" class="mt-6 text-sm text-slate-600">
          No active projects. Projects with status InProgress will appear here.
        </p>

        <ul class="mt-4 divide-y divide-slate-900/10">
          <li
            v-for="p in ativos"
            :key="p.id"
            class="grid items-center gap-x-6 gap-y-2 py-3 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)_auto]"
          >
            <div class="min-w-0">
              <p class="truncate font-medium text-slate-900">{{ p.name }}</p>
              <p class="truncate text-sm text-slate-600">{{ p.client }}</p>
            </div>

            <div class="space-y-1.5">
              <div class="flex items-center gap-3">
                <div class="h-2 flex-1 rounded-full bg-slate-900/10">
                  <div class="h-2 rounded-full bg-slate-500" :style="{ width: p.tempoPct + '%' }"></div>
                </div>
                <span class="w-12 text-right text-sm tabular-nums text-slate-700">{{ Math.round(p.tempoPct) }}%</span>
              </div>
              <div class="flex items-center gap-3">
                <div class="h-2 flex-1 rounded-full bg-slate-900/10">
                  <div class="h-2 rounded-full" :class="barraOrcamento(p)" :style="{ width: clamp(p.orcPct) + '%' }"></div>
                </div>
                <span class="w-12 text-right text-sm font-medium tabular-nums text-slate-900">{{ Math.round(p.orcPct) }}%</span>
              </div>
            </div>

            <div class="text-sm md:text-right">
              <p class="font-medium" :class="riscoClasses[p.risco]">{{ p.risco }}</p>
              <p class="tabular-nums text-slate-600">{{ eur.format(p.spent) }} / {{ eur.format(p.budget) }}</p>
            </div>
          </li>
        </ul>
      </section>

      <!-- Prazos + estado -->
      <section class="grid gap-5 lg:grid-cols-3">
        <div class="rounded-lg bg-[#1e1e1e] p-5 lg:col-span-2">
          <h2 class="text-base font-semibold text-white">Upcoming deadlines</h2>
          <p class="text-sm text-white">Projects not yet completed, closest deadline first</p>

          <div class="mt-3 overflow-x-auto">
            <table class="w-full min-w-[480px] text-left text-sm">
              <thead class="text-white">
                <tr class="border-b border-slate-900/15">
                  <th class="py-2 pr-4 font-medium">Project</th>
                  <th class="py-2 pr-4 font-medium">Status</th>
                  <th class="py-2 pr-4 font-medium">Deadline</th>
                  <th class="py-2 text-right font-medium">Remaining</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="p in proximosPrazos" :key="p.id" class="border-b border-slate-900/10 last:border-0">
                  <td class="py-2.5 pr-4">
                    <!-- Ajusta o destino à tua rota de detalhe -->
                    <router-link
                      :to="`/projects/${p.id}`"
                      class="font-medium text-[#2d78a0] hover:text-[#075985] hover:underline"
                    >
                      {{ p.name }}
                    </router-link>
                  </td>
                  <td class="py-2.5 pr-4">
                    <span class="bg-transparent px-2.5 py-0.5 text-xs font-medium" :class="estadoClasses[p.status]">
                      {{ p.status }}
                    </span>
                  </td>
                  <td class="py-2.5 pr-4 tabular-nums text-[#2d78a0]">{{ fmtData(p.endDate) }}</td>
                  <td
                    class="py-2.5  text-right font-medium tabular-nums"
                    :class="p.atrasado ? 'text-rose-700' : 'text-white'"
                  >
                    {{ textoPrazo(p) }}
                  </td>
                </tr>
                <tr v-if="!proximosPrazos.length">
                  <td colspan="4" class="py-4 text-[#2d78a0]">No pending deadlines.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div class="rounded-lg bg-[#1e1e1e] p-5">
          <h2 class="text-base font-semibold text-white">Projects by status</h2>
          <ul class="mt-4 space-y-3">
            <li v-for="s in porEstado" :key="s.nome" class="flex items-center justify-between text-sm">
              <span
                class="rounded-full px-2.5 py-0.5 text-xs font-medium"
                :class="estadoClasses[s.nome] || 'bg-slate-200 text-[#2d78a0]'" 
              >
                {{ s.nome }}
              </span>
              <span class="text-lg font-semibold tabular-nums text-[#2d78a0]">{{ s.n }}</span>
            </li>
          </ul>
        </div>
      </section>

      <!-- Cliente + equipa -->
      <section class="grid gap-5 lg:grid-cols-2">
        <div class="rounded-lg bg-[#1e1e1e] p-5">
          <h2 class="text-base font-semibold text-white">Budget by client</h2>
          <p class="text-sm text-white">Sum of project budgets</p>
          <ul class="mt-4 space-y-3">
            <li v-for="c in porCliente" :key="c.nome" class="">
              <div class="flex justify-between text-sm p-5">
                <span class="text-[#2d78a0]">{{ c.nome }}</span>
                <span class="font-medium tabular-nums text-[#2d78a0]">{{ eur.format(c.valor) }}</span>
              </div>
              <div class="mt-1.5 h-2 rounded-full bg-slate-900/10">
                <div class="h-2 rounded-full bg-[#075985]" :style="{ width: c.pct + '%' }"></div>
              </div>
            </li>
          </ul>
        </div>

        <div class="rounded-lg bg-[#1e1e1e] p-5">
          <h2 class="text-base font-semibold text-white">Team workload</h2>
          <p class="text-sm text-white">Open projects per member</p>
          <ul class="mt-4 space-y-3">
            <li v-for="m in cargaEquipa" :key="m.nome">
              <div class="flex justify-between text-sm p-5">
                <span class="text-[#2d78a0]">{{ m.nome }}</span>
                <span class="font-medium tabular-nums text-[#2d78a0]">
                  {{ m.n }} {{ m.n === 1 ? 'project' : 'projects' }}
                </span>
              </div>
              <div class="mt-1.5 h-2 rounded-full bg-slate-900/10">
                <div class="h-2 rounded-full bg-slate-600" :style="{ width: m.pct + '%' }"></div>
              </div>
            </li>
            <li v-if="!cargaEquipa.length" class="text-sm text-slate-600">
              No members assigned to open projects.
            </li>
          </ul>
        </div>
      </section>

    </div>
  </div>
</template>
