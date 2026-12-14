<template>
  <div class="photolio-continuity">
    <p class="photolio-continuity__kicker">Designed for continuity</p>
    <img class="photolio-continuity__diagram" :src="'/folio-photolio/storage.svg'"
      alt="Memories connected to cloud storage and a separate encrypted local backup" draggable="false" />
    <div class="photolio-continuity__specs">
      <span>01 / Cloud + local</span>
      <span>02 / Encrypted transfer</span>
      <span>03 / Portable originals</span>
    </div>
  </div>
</template>

<style scoped>
.photolio-continuity {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: clamp(8px, 1.8cqw, 18px);
  padding: clamp(12px, 3.2cqw, 34px) clamp(14px, 3.6cqw, 40px);
  background: #eae5de;
  color: #2c2822;
}
.photolio-continuity__kicker {
  margin: 0;
  font: 650 clamp(9px, 1.45cqw, 12.5px)/1.3 var(--folio-sans);
  letter-spacing: .13em;
  text-transform: uppercase;
  color: #3d352a;
}
.photolio-continuity__diagram {
  display: block;
  width: 100%;
  max-height: clamp(110px, 42cqw, 390px);
  height: auto;
  object-fit: contain;
}
.photolio-continuity__specs {
  display: grid;
  gap: clamp(4px, .9cqw, 9px);
  font: 600 clamp(9.5px, 1.55cqw, 13.5px)/1.4 var(--folio-sans);
  font-variant-numeric: tabular-nums;
  color: #2c2822;
}
.photolio-continuity__specs span {
  border-top: 1px solid #2c282230;
  padding-top: clamp(4px, .9cqw, 9px);
}
</style>
