<template>
  <div
    ref="draggable"
    class="draggable"
    :style="{
      top: position.y + 'px',
      left: position.x + 'px',
      width: size.width + 'px',
      height: size.height + 'px',
    }"
    @mousedown="startDrag"
  >
    Drag me!
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from "vue";

const draggable = ref(null);
const position = ref({ x: 50, y: 50 });
const size = ref({ width: 100, height: 100 });
let offsetX = 0;
let offsetY = 0;
let isDragging = false;

const startDrag = (event) => {
  isDragging = true;
  offsetX = event.clientX - position.value.x;
  offsetY = event.clientY - position.value.y;
  document.addEventListener("mousemove", onMouseMove);
  document.addEventListener("mouseup", onMouseUp);
};

const onMouseMove = (event) => {
  if (isDragging) {
    position.value.x = event.clientX - offsetX;
    position.value.y = event.clientY - offsetY;

    // Edge snapping logic
    const rect = draggable.value.getBoundingClientRect();
    const windowWidth = window.innerWidth;
    const windowHeight = window.innerHeight;

    if (rect.left <= 10) {
      position.value.x = 0;
    } else if (rect.right >= windowWidth - 10) {
      position.value.x = windowWidth - size.value.width;
    }

    if (rect.top <= 10) {
      position.value.y = 0;
    } else if (rect.bottom >= windowHeight - 10) {
      position.value.y = windowHeight - size.value.height;
    }
  }
};

const onMouseUp = () => {
  isDragging = false;
  document.removeEventListener("mousemove", onMouseMove);
  document.removeEventListener("mouseup", onMouseUp);
};

onMounted(() => {
  // Optionally, you can add more setup code here
});

onUnmounted(() => {
  // Clean up event listeners if needed
  document.removeEventListener("mousemove", onMouseMove);
  document.removeEventListener("mouseup", onMouseUp);
});
</script>

<style scoped>
.draggable {
  position: absolute;
  cursor: grab;
  background-color: lightblue;
  border: 1px solid blue;
}

.draggable:active {
  cursor: grabbing;
}
</style>
