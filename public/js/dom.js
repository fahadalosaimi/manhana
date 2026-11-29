// Manhana — Small DOM helpers and the reduced-motion flag.

export const $=id=>document.getElementById(id);
export const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
export const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
