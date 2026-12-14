<template>
  <span class="folio-phone"><span class="folio-phone__screen"><slot /></span></span>
</template>

<style scoped>
.folio-phone {
  --phone-bezel: clamp(3px, 1.5cqw, 18px);
  --phone-corner: clamp(10px, 5.2cqw, 42px);
  display: block;
  padding: var(--phone-bezel);
  border-radius: var(--phone-corner);
  background: #262827;
  box-shadow: inset 0 0 0 1px #d8dadd4a;
}
.folio-phone__screen {
  display: block;
  overflow: hidden;
  border-radius: calc(var(--phone-corner) - var(--phone-bezel));
  background: #171716;
}
</style>
