<script setup>
import { RouterLink, RouterView } from 'vue-router'
</script>

<template>
  <a class="saltar" href="#contenido">Saltar al contenido</a>
  <header class="cabecera">
    <nav aria-label="Navegación principal">
      <RouterLink to="/">Tareas</RouterLink>
      <RouterLink to="/acerca">Acerca de</RouterLink>
    </nav>
  </header>
  <div id="contenido" tabindex="-1">
    <RouterView />
  </div>
</template>

<style>
body {
  margin: 0;
  font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
  background: #f6f8fa;
  color: #1f2328;
}
</style>

<style scoped>
.cabecera {
  background: #0b3d91;
  padding: 0.75rem 1rem;
}
nav {
  max-width: 960px;
  margin: 0 auto;
  display: flex;
  gap: 1.25rem;
}
nav a {
  color: #fff;
  text-decoration: none;
  font-weight: 600;
  padding: 0.25rem 0.1rem;
  border-bottom: 2px solid transparent;
}
nav a.router-link-exact-active {
  border-bottom-color: #fff;
}
nav a:focus-visible,
.saltar:focus-visible {
  outline: 3px solid #ffd33d;
  outline-offset: 2px;
}
.saltar {
  position: absolute;
  left: -999px;
  background: #fff;
  padding: 0.5rem 1rem;
}
.saltar:focus {
  left: 0.5rem;
  top: 0.5rem;
  z-index: 10;
}
</style>