<template>
  <a-map-marker v-if="position" :position="position" />
  <a-map-geolocation
    watch-position
    :show-button="false"
    :show-circle="false"
    :show-marker="false"
    :pan-to-location="false"
    @update:position="handlePositionUpdate"
  />
</template>

<script setup lang="ts">
import { ref } from 'vue';

defineOptions({ name: 'PositionWatcher' });

const emit = defineEmits<{
  'update:position': [position: [number, number]];
}>();

const position = ref<[number, number] | null>(null);

const handlePositionUpdate = (next: [number, number]) => {
  position.value = next;
  emit('update:position', next);
};
</script>
