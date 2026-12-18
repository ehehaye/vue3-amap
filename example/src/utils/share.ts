import { computed, ref } from 'vue';

const loadingCount = ref(0);

export const globalLoading = computed(() => loadingCount.value > 0);

export const startLoading = () => {
  loadingCount.value += 1;
};

export const stopLoading = () => {
  loadingCount.value = Math.max(loadingCount.value - 1, 0);
};
