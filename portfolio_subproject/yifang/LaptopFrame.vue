<template>
  <span class="laptop-frame">
    <span class="laptop-frame__lid">
      <span class="laptop-frame__screen"><slot /></span>
    </span>
  </span>
</template>

<style scoped>
.laptop-frame {
  display:block;
  width:100%;
}
.laptop-frame__lid {
  position:relative;
  display:block;
  margin-inline:6%;
  padding:1.35% 1.2% 1.55%;
  border-radius:2% 2% .65% .65% / 3.2% 3.2% 1% 1%;
  background:#202226;
  box-shadow:inset 0 0 0 1px #ffffff36;
}
.laptop-frame__lid::before {
  content:"";
  position:absolute;
  top:.75%;
  left:50%;
  width:.48%;
  aspect-ratio:1;
  translate:-50% 0;
  border-radius:50%;
  background:#77818b;
}
.laptop-frame__screen {
  display:block;
  overflow:hidden;
  border-radius:.55% / .85%;
  background:#15171a;
}
.laptop-frame::after {
  content:"";
  display:block;
  aspect-ratio:100 / 3.1;
  border-radius:.45% .45% 9% 9% / 8% 8% 86% 86%;
  background:
    linear-gradient(#9ba0a7,#b4b9be) top center / 15% 41% no-repeat,
    linear-gradient(#e1e3e6 0 9%,#bbc0c5 10% 41%,#838990 43%,#555b62 91%,#43484e);
  box-shadow:0 3px 5px #15191d24;
}
</style>
