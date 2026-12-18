<template>
  <a-layout-content
    class="mx-4 my-6 min-h-[280px]! overflow-hidden bg-app-panel! p-6 transition-colors duration-300 max-md:m-3 max-md:p-3"
  >
    <router-view v-slot="{ Component }">
      <transition name="transition-fade" mode="out-in">
        <keep-alive :include="['Manage']">
          <component :is="Component" />
        </keep-alive>
      </transition>
    </router-view>
  </a-layout-content>
</template>

<script setup lang="ts">
defineOptions({ name: 'PageMain' });
</script>
