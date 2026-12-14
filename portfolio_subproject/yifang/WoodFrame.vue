<template>
  <span class="wood-frame">
    <span class="wood-frame__mat">
      <span class="wood-frame__window"><slot /></span>
    </span>
  </span>
</template>

<style scoped>
.wood-frame {
  --wood-molding: clamp(8px, 2.7cqw, 22px);
  --wood-mat: clamp(7px, 2.3cqw, 19px);
  display: block;
  width: 100%;
  padding: var(--wood-molding);
  border-radius: 3px;
  background:
    repeating-linear-gradient(
      92deg,
      #ffffff08 0 2px,
      transparent 2px 7px,
      #1a0f070c 7px 10px
    ),
    linear-gradient(138deg, #86603e 0%, #6b492c 34%, #56381f 70%, #755132 100%);
  box-shadow:
    0 18px 42px #0a08067a,
    inset 0 1px 0 #d5b28b6e,
    inset 1px 0 0 #c69f7644,
    inset 0 -1.5px 0 #29180ca8,
    inset -1px 0 0 #2c1a0e80,
    inset 0 0 0 1px #3a241488;
}
.wood-frame__mat {
  display: block;
  padding: var(--wood-mat);
  background: linear-gradient(155deg, #f3eee3 0%, #e7e0d2 100%);
  box-shadow:
    inset 0 1px 4px #2a1c105c,
    0 1px 0 #d2b18c40;
}
.wood-frame__window {
  display: block;
  overflow: hidden;
  background: #1b1815;
  box-shadow:
    inset 0 1px 3px #23180e52,
    0 0 0 1px #c4b8a3;
}
</style>
