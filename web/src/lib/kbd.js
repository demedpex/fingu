/* 키패드 대응: iOS는 키패드가 올라와도 화면 높이가 줄지 않아 입력칸이 가려짐.
   보이는 영역(visualViewport) 높이로 앱 높이를 맞추고, 포커스된 입력칸을 가운데로 올린다. */
const isField = (el) => el && (el.tagName === 'TEXTAREA' || (el.tagName === 'INPUT' && !/^(button|submit|checkbox|radio|range|file)$/.test(el.type)));
export function enableKeyboardFit() {
  const vv = window.visualViewport, root = document.documentElement;
  const reveal = () => { const a = document.activeElement; if (isField(a)) a.scrollIntoView({ block: 'center', behavior: 'smooth' }); };
  if (vv) {
    let t;
    const fit = () => {
      const kb = window.innerHeight - vv.height > 120;
      if (kb) root.style.setProperty('--vvh', vv.height + 'px'); else root.style.removeProperty('--vvh');
      root.classList.toggle('kb', kb);
      if (window.scrollY) window.scrollTo(0, 0);
      clearTimeout(t); t = setTimeout(reveal, 60);
    };
    vv.addEventListener('resize', fit);
    vv.addEventListener('scroll', () => { if (window.scrollY) window.scrollTo(0, 0); });
  }
  document.addEventListener('focusin', (e) => { if (isField(e.target)) setTimeout(reveal, 320); });
}
