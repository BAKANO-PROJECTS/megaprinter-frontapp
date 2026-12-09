<script setup lang="ts">
import type { ChatReview } from '@/services/learning'

// Chats que salieron mal y Mila revisó al momento, con lo que aprendió de cada uno.
defineProps<{ reviews: ChatReview[] }>()

const TRIGGER_LABEL: Record<string, string> = { no_entendio: 'No entendió', repitio: 'El cliente repitió', asesor: 'Pasó a asesor' }
const maskPhone = (phone: string) => (phone.length > 6 ? `${phone.slice(0, 4)}•••${phone.slice(-3)}` : phone)
const ago = (date: string) => {
  const minutes = Math.round((Date.now() - new Date(date).getTime()) / 60000)
  if (minutes < 1) return 'ahora'
  if (minutes < 60) return `hace ${minutes} min`
  const hours = Math.round(minutes / 60)
  return hours < 24 ? `hace ${hours} h` : new Date(date).toLocaleDateString('es-EC', { day: 'numeric', month: 'short' })
}
</script>

<template>
  <section class="live">
    <header class="section-head">
      <h2><span class="pulse" aria-hidden="true"></span> Aprendiendo en vivo</h2>
      <span class="count">Chats que salieron mal y Mila revisó al momento</span>
    </header>
    <p v-if="!reviews.length" class="muted">Todavía nada. Cuando Mila no entienda o pase un chat a asesor, aquí verás lo que aprendió.</p>
    <ul v-else class="reviews">
      <li v-for="review in reviews.slice(0, 10)" :key="review._id" class="review">
        <div class="review-top">
          <span class="trigger" :class="review.trigger">{{ TRIGGER_LABEL[review.trigger] ?? review.trigger }}</span>
          <span class="meta">{{ maskPhone(review.phone) }} · {{ ago(review.createdAt) }}</span>
        </div>
        <p v-if="review.summary" class="review-summary">{{ review.summary }}</p>
        <p v-else-if="review.error" class="muted">{{ review.error }}</p>
        <ul v-if="review.added?.length" class="review-lessons">
          <li v-for="(item, index) in review.added" :key="index">
            <i :class="item.status === 'activa' ? 'fa-solid fa-circle-check ok' : 'fa-solid fa-hourglass-half wait'" aria-hidden="true"></i>
            {{ item.text }}
          </li>
        </ul>
        <p v-else-if="review.summary" class="muted small-text">Nada nuevo que aprender.</p>
      </li>
    </ul>
  </section>
</template>

<style scoped lang="scss">
.live {
  @include admin-card($space-5);
  @include stack($space-3);
}

.section-head {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: $space-2;

  h2 {
    display: flex;
    align-items: center;
    gap: $space-2;
    color: $text-strong;
    font-size: $admin-text-lg;
    font-weight: $weight-bold;
  }

  .count {
    @include mono-data($text-muted, $admin-text-xs);
  }
}

.pulse {
  width: 10px;
  height: 10px;
  flex: none;
  border-radius: $radius-pill;
  background: $ok;
  box-shadow: 0 0 0 0 rgba($ok, 0.5);
  animation: pulse 2s infinite;

  @include reduced-motion {
    animation: none;
  }
}

@keyframes pulse {
  70% {
    box-shadow: 0 0 0 8px rgba($ok, 0);
  }

  100% {
    box-shadow: 0 0 0 0 rgba($ok, 0);
  }
}

.muted {
  color: $text-muted;
  font-size: $admin-text-md;
}

.small-text {
  font-size: $admin-text-sm;
}

.meta {
  @include mono-data($text-muted, $admin-text-xs);
}

.reviews {
  @include stack($space-2);
  margin: 0;
  padding: 0;
  list-style: none;
}

.review {
  @include stack($space-2);
  padding-top: $space-3;
  border-top: 1px solid $border-subtle;
}

.review-top {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: $space-2;
}

.trigger {
  @include admin-badge($text-body, $surface-sunken);

  &.no_entendio,
  &.repitio {
    background: $danger-100;
    color: $danger-500;
  }
}

.review-summary {
  color: $text-body;
  font-size: $admin-text-sm;
}

.review-lessons {
  @include stack($space-1);
  margin: 0;
  padding: 0;
  list-style: none;

  li {
    display: flex;
    align-items: baseline;
    gap: $space-2;
    color: $text-strong;
    font-size: $admin-text-sm;
  }

  .ok {
    color: $ok;
  }

  .wait {
    color: $text-muted;
  }
}
</style>
