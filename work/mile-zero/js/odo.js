// Mechanical odometer: each digit is a drum that rolls to its value.
export class Odo {
  constructor(el, { len = 6, money = false, invertLast = !money } = {}) {
    this.el = el; this.len = len; this.money = money; this.inv = invertLast; this.key = ''; this.drums = [];
  }
  build(chars) {
    const key = chars.map(c => (/\d/.test(c) ? 'd' : c)).join('');
    if (key === this.key) return;
    this.key = key; this.el.textContent = ''; this.drums = [];
    const digitEls = [];
    for (const c of chars) {
      const d = document.createElement('span');
      if (/\d/.test(c)) {
        d.className = 'dr';
        const st = document.createElement('span'); st.className = 'st';
        for (let k = 0; k < 10; k++) { const n = document.createElement('span'); n.textContent = k; st.appendChild(n); }
        d.appendChild(st); this.drums.push(st); digitEls.push(d);
      } else { d.className = 'dr sep'; d.textContent = c; }
      d.setAttribute('aria-hidden', 'true');
      this.el.appendChild(d);
    }
    if (this.inv && digitEls.length) digitEls[digitEls.length - 1].classList.add('last');
  }
  set(v) {
    const n = Math.max(0, Math.round(v));
    const s = this.money ? '$' + n.toLocaleString('en-US') : String(n).padStart(this.len, '0');
    const chars = [...s];
    this.build(chars);
    let k = 0;
    for (const c of chars) if (/\d/.test(c)) this.drums[k++].style.transform = `translateY(${-Number(c) * 1.18}em)`;
    this.el.setAttribute('aria-label', s);
    this.value = n;
  }
}
