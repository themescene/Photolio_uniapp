<template>
  <span class="server-frame">
    <span class="server-frame__header" aria-hidden="true">
      <span class="server-frame__id">
        <i class="server-frame__screw"></i>
        <span>PHOTOLIO / LOCAL RAID</span>
      </span>
      <span class="server-frame__status">
        <span class="server-frame__vents"><i></i><i></i><i></i><i></i><i></i></span>
        <span class="server-frame__led server-frame__led--cloud" title="Cloud"></span>
        <span class="server-frame__led server-frame__led--raid" title="Local RAID"></span>
        <span class="server-frame__led server-frame__led--link" title="Encrypted"></span>
        <i class="server-frame__screw"></i>
      </span>
    </span>
    <span class="server-frame__bay"><slot /></span>
    <span class="server-frame__footer" aria-hidden="true">
      <span class="server-frame__vents server-frame__vents--wide"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></span>
      <span class="server-frame__tag">TAILSCALE · PORTABLE ARCHIVE</span>
    </span>
  </span>
</template>

<style scoped>
.server-frame {
  --chassis-pad: clamp(6px, 1.5cqw, 14px);
  display: block;
  width: 100%;
  padding: 0 var(--chassis-pad);
  border-radius: clamp(6px, 1.4cqw, 12px);
  background:
    repeating-linear-gradient(180deg, #ffffff05 0 1px, transparent 1px 3px),
    linear-gradient(160deg, #32363c 0%, #23262b 46%, #181a1e 100%);
  box-shadow:
    0 22px 48px #0808078a,
    inset 0 1px 0 #ffffff33,
    inset 0 -1px 0 #00000099,
    inset 0 0 0 1px #ffffff16;
  color: #c6ccd4;
}
.server-frame__header,
.server-frame__footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding-block: clamp(6px, 1.15cqw, 11px);
  font: 600 clamp(8px, 1.1cqw, 10.5px)/1 var(--folio-sans);
  letter-spacing: .12em;
  color: #9ba3ae;
}
.server-frame__id,
.server-frame__status {
  display: inline-flex;
  align-items: center;
  gap: clamp(5px, .9cqw, 9px);
}
.server-frame__screw {
  width: clamp(5px, .8cqw, 8px);
  height: clamp(5px, .8cqw, 8px);
  border-radius: 50%;
  background: radial-gradient(circle at 35% 35%, #6d7580, #2c3138 65%, #121417);
  box-shadow: inset 0 1px 1px #000000aa, 0 .5px 0 #ffffff2a;
}
.server-frame__vents {
  display: inline-flex;
  gap: clamp(2px, .4cqw, 4px);
  margin-inline-end: 2px;
}
.server-frame__vents i {
  display: block;
  width: clamp(6px, 1.3cqw, 14px);
  height: clamp(2.5px, .4cqw, 3.5px);
  border-radius: 99px;
  background: #0d0f12;
  box-shadow: inset 0 1px 1px #000, 0 .5px 0 #ffffff1c;
}
.server-frame__vents--wide i {
  width: clamp(8px, 1.7cqw, 18px);
}
.server-frame__led {
  width: clamp(4.5px, .75cqw, 7px);
  height: clamp(4.5px, .75cqw, 7px);
  border-radius: 50%;
}
.server-frame__led--cloud {
  background: #8fd18b;
  box-shadow: 0 0 6px #8fd18baa;
}
.server-frame__led--raid {
  background: #f0b25c;
  box-shadow: 0 0 6px #f0b25caa;
}
.server-frame__led--link {
  background: #77b5d9;
  box-shadow: 0 0 5px #77b5d988;
}
.server-frame__bay {
  display: block;
  overflow: hidden;
  border-radius: clamp(3px, .6cqw, 6px);
  background: #eae5de;
  box-shadow:
    inset 0 2px 6px #00000059,
    0 0 0 1px #0d0e11,
    0 1px 0 #ffffff1c;
}
.server-frame__tag {
  font-size: clamp(7.5px, .95cqw, 9.5px);
  color: #828a94;
}
</style>
