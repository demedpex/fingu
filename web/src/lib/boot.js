// 부팅 스플래시(index.html #boot) 걷기. 첫 화면이 그려진 뒤 min(ms)만큼은 보여주고 부드럽게 사라져요
const T0 = performance.now();
export function hideBoot(min = 0) {
  setTimeout(() => {
    const b = document.getElementById('boot');
    if (!b || b.classList.contains('out')) return;
    b.classList.add('out'); setTimeout(() => b.remove(), 400);
  }, Math.max(0, min - (performance.now() - T0)));
}
