<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import type { Action, Project, Role, Stage } from '../../shared/workflow.ts'
import StagePanel from './StagePanel.vue'
import { api, isDemo } from './api.ts'
import { STATUS } from './labels.ts'

const projects = ref<Project[]>([])
const projectId = ref('')
const stageId = ref('')
const role = ref<Role>('client')
const loading = ref(true)
const saving = ref(false)
const error = ref('')

const project = computed(() => projects.value.find((p) => p.id === projectId.value))
const stage = computed(() => project.value?.stages.find((s) => s.id === stageId.value))
const current = (p: Project): Stage => p.stages.find((s) => s.status !== 'approved') ?? p.stages[p.stages.length - 1]!

function openProject(p: Project) {
  projectId.value = p.id
  stageId.value = current(p).id
}

async function load() {
  loading.value = true
  error.value = ''
  try {
    projects.value = await api.list()
    if (projects.value[0]) openProject(projects.value[0])
  } catch (e) {
    error.value = (e as Error).message
  } finally {
    loading.value = false
  }
}

async function onDecide(action: Action, comment: string) {
  if (!project.value || !stage.value || saving.value) return
  saving.value = true
  error.value = ''
  try {
    const updated = await api.decide(project.value.id, stage.value.id, { action, role: role.value, comment })
    projects.value = projects.value.map((p) => (p.id === updated.id ? updated : p))
  } catch (e) {
    error.value = (e as Error).message
  } finally {
    saving.value = false
  }
}

watch([projectId, stageId, role], () => { error.value = '' })
onMounted(load)
</script>

<template>
  <a class="skip" href="#main">Przejdź do treści</a>
  <header class="top">
    <p class="product">Panel akceptacji</p>
    <fieldset class="roles">
      <legend>Widok</legend>
      <label><input v-model="role" type="radio" value="client" name="role" /><span>Klient</span></label>
      <label><input v-model="role" type="radio" value="agency" name="role" /><span>Agencja</span></label>
    </fieldset>
  </header>

  <p v-if="loading" class="state" role="status">Wczytuję projekty…</p>
  <div v-else-if="!project" class="state">
    <p role="alert">{{ error || 'Brak projektów.' }}</p>
    <button class="secondary" @click="load">Spróbuj ponownie</button>
  </div>

  <div v-else class="layout">
    <nav aria-label="Projekty">
      <button
        v-for="p in projects" :key="p.id" class="project"
        :aria-current="p.id === projectId ? 'page' : undefined" @click="openProject(p)"
      >
        <strong>{{ p.name }}</strong>
        <span>{{ p.client }}</span>
      </button>
    </nav>

    <main id="main">
      <h1>{{ project.name }}</h1>
      <p class="muted">{{ project.client }}</p>
      <ol class="stages" aria-label="Etapy projektu">
        <li v-for="(s, i) in project.stages" :key="s.id">
          <button :aria-pressed="s.id === stageId" @click="stageId = s.id">
            <span class="num">{{ i + 1 }}</span>
            <span class="name">{{ s.name }}</span>
            <span class="status" :data-status="s.status">{{ STATUS[s.status] }}</span>
          </button>
        </li>
      </ol>
      <StagePanel
        v-if="stage" :key="`${projectId}/${stageId}/${role}`" :stage="stage" :role="role"
        :saving="saving" :error="error" @decide="onDecide"
      />
    </main>
  </div>

  <footer>
    Projekt demonstracyjny przygotowany z pomocą narzędzi AI. Dane są fikcyjne.
    <template v-if="isDemo">Ta wersja działa bez serwera, więc zmiany znikają po odświeżeniu.</template>
  </footer>
</template>
