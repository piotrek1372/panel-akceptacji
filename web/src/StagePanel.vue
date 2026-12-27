<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { MIN_COMMENT, allowedActions, type Action, type Role, type Stage } from '../../shared/workflow.ts'
import { DONE, ROLE } from './labels.ts'

const props = defineProps<{ stage: Stage; role: Role; saving: boolean; error: string }>()
const emit = defineEmits<{ decide: [action: Action, comment: string] }>()

const comment = ref('')
const localError = ref('')
const actions = computed(() => allowedActions(props.stage, props.role))
const message = computed(() => localError.value || props.error)
const waiting = computed(() => {
  if (props.stage.status === 'approved') return 'Ten etap jest zamknięty.'
  if (props.stage.status === 'locked') return 'Etap odblokuje się po akceptacji poprzedniego.'
  return props.role === 'client' ? 'Agencja pracuje nad tym etapem.' : 'Czekamy na decyzję klienta.'
})

function send(action: Action) {
  if (action === 'request_changes' && comment.value.trim().length < MIN_COMMENT) {
    localError.value = `Opisz poprawki (co najmniej ${MIN_COMMENT} znaków).`
    return
  }
  emit('decide', action, comment.value)
}
const date = (iso: string) =>
  new Intl.DateTimeFormat('pl-PL', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(iso))

watch(comment, () => { localError.value = '' })
watch(() => props.stage.history.length, () => { comment.value = '' })
</script>

<template>
  <section class="panel" aria-labelledby="stage-title">
    <div class="work">
      <h2 id="stage-title">{{ stage.name }}</h2>
      <p>{{ stage.scope }}</p>
      <p v-if="stage.round" class="muted">Runda {{ stage.round }}</p>

      <form v-if="actions.length" @submit.prevent>
        <label for="comment">{{ role === 'client' ? 'Komentarz dla agencji' : 'Wiadomość dla klienta' }}</label>
        <textarea
          id="comment" v-model="comment" rows="4" maxlength="1000"
          :aria-invalid="!!message" :aria-describedby="message ? 'form-error' : undefined"
        />
        <p v-if="message" id="form-error" class="error" role="alert">{{ message }}</p>
        <div class="actions">
          <button v-if="actions.includes('approve')" type="button" class="primary" :disabled="saving" @click="send('approve')">Akceptuję etap</button>
          <button v-if="actions.includes('request_changes')" type="button" class="secondary" :disabled="saving" @click="send('request_changes')">Proszę o poprawki</button>
          <button v-if="actions.includes('submit')" type="button" class="primary" :disabled="saving" @click="send('submit')">Wyślij do akceptacji</button>
        </div>
      </form>
      <p v-else class="waiting" role="status">{{ waiting }}</p>
    </div>

    <div class="history">
      <h2>Historia</h2>
      <ol v-if="stage.history.length">
        <li v-for="entry in stage.history" :key="entry.at + entry.action">
          <strong>{{ DONE[entry.action] }}</strong>
          <span class="muted">{{ ROLE[entry.role] }}, <time :datetime="entry.at">{{ date(entry.at) }}</time></span>
          <p v-if="entry.comment">{{ entry.comment }}</p>
        </li>
      </ol>
      <p v-else class="muted">Brak decyzji na tym etapie.</p>
    </div>
  </section>
</template>
