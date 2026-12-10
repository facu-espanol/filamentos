'use strict';
const $ = (selector) => document.querySelector(selector);
let colors = [], auth = null, sha = null;
const normalize = text => text.toLocaleLowerCase('es').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const validImage = value => { try { const url = new URL(value); return ['https:', 'http:'].includes(url.protocol) ? url.href : ''; } catch { return ''; } };
function element(tag, className, text) { const el = document.createElement(tag); if (className) el.className = className; if (text !== undefined) el.textContent = text; return el; }
function render() {
  const grid = $('#grid'); grid.replaceChildren();
  const query = normalize($('#search').value.trim());
  const filtered = colors.filter(c => normalize(c.nombre).includes(query));
  $('#count').textContent = String(colors.length).padStart(2, '0');
  $('#empty').hidden = filtered.length !== 0;
  filtered.forEach(c => {
    const card = element('article', 'card'), photo = element('div', 'photo');
    const image = validImage(c.imagen || '');
    if (image) { const img = element('img'); img.src = image; img.alt = `Filamento PLA PrintaLot ${c.nombre}`; img.loading = 'lazy'; img.onerror = () => { img.replaceWith(element('div', 'photo-placeholder', 'Foto no disponible')); }; photo.append(img); }
    else photo.append(element('div', 'photo-placeholder', 'Foto no disponible'));
    photo.append(element('span', 'card-number', String(colors.indexOf(c) + 1).padStart(2, '0')));
    const info = element('div', 'card-info'), swatch = element('span', 'swatch'), details = element('div');
    swatch.style.backgroundColor = /^#[0-9a-f]{6}$/i.test(c.color) ? c.color : '#cccccc'; swatch.setAttribute('aria-hidden','true');
    details.append(element('h3', '', c.nombre), element('p', '', `PLA · ${c.acabado || 'Clásico'}`)); info.append(swatch, details); card.append(photo, info); grid.append(card);
  });
}
async function loadPublic() { try { const response = await fetch('colores.json', {cache:'no-cache'}); if (!response.ok) throw new Error(); const data = await response.json(); if (!Array.isArray(data)) throw new Error(); colors = data; render(); } catch { $('#status').textContent = 'No se pudo cargar el catálogo. Intentá actualizar la página.'; } }
$('#search').addEventListener('input', render);
$('#admin-open').addEventListener('click', () => { $('#admin-message').textContent = ''; $('#admin-dialog').showModal(); });
$('#close-dialog').addEventListener('click', () => $('#admin-dialog').close());
$('#admin-dialog').addEventListener('click', e => { if (e.target === $('#admin-dialog')) $('#admin-dialog').close(); });
const api = () => `https://api.github.com/repos/${auth.repo}/contents/colores.json`;
async function readRemote() {
  const response = await fetch(`${api()}?ref=${encodeURIComponent(auth.branch)}`, {headers:{Authorization:`Bearer ${auth.token}`, Accept:'application/vnd.github+json'}});
  if (!response.ok) throw new Error(`No se pudo leer el catálogo de GitHub (${response.status}). Revisá el repositorio, la rama y los permisos del token.`);
  const file = await response.json(); if (!file.content || !file.sha) throw new Error('GitHub no devolvió el archivo del catálogo.');
  const bytes = Uint8Array.from(atob(file.content.replace(/\s/g,'')), c => c.charCodeAt(0));
  const data = JSON.parse(new TextDecoder().decode(bytes)); if (!Array.isArray(data)) throw new Error('El catálogo de GitHub no tiene un formato válido.');
  colors = data; sha = file.sha;
}
async function saveRemote(next) {
  const bytes = new TextEncoder().encode(JSON.stringify(next, null, 2) + '\n'); let binary = ''; bytes.forEach(b => binary += String.fromCharCode(b));
  const response = await fetch(api(), {method:'PUT', headers:{Authorization:`Bearer ${auth.token}`, Accept:'application/vnd.github+json','Content-Type':'application/json'}, body:JSON.stringify({message:'Actualizar catálogo de colores', content:btoa(binary), sha, branch:auth.branch})});
  if (!response.ok) { if (response.status === 409 || response.status === 422) { await readRemote(); render(); renderAdmin(); throw new Error('El catálogo cambió en GitHub. Se actualizó la lista: revisá y volvé a intentar.'); } throw new Error(`No se pudieron guardar los cambios (${response.status}). Revisá los permisos del token y la protección de la rama.`); }
  const result = await response.json(); sha = result.content.sha; colors = next; render(); renderAdmin();
}
function renderAdmin() {
  const list = $('#admin-list'); list.replaceChildren(); colors.forEach((c, index) => {
    const row = element('div','admin-item'), swatch = element('span','swatch'); swatch.style.backgroundColor = c.color;
    const edit = element('button','','Editar'), remove = element('button','','Eliminar'); edit.type = remove.type = 'button';
    edit.addEventListener('click', () => { $('#edit-index').value = index; $('#color-name').value = c.nombre; $('#color-hex').value = c.color; $('#color-finish').value = c.acabado || 'Clásico'; $('#color-image').value = c.imagen || ''; $('#save-color').firstChild.textContent = 'Guardar cambios '; $('#cancel-edit').hidden = false; $('#color-name').focus(); });
    remove.addEventListener('click', async () => { if (!confirm(`¿Eliminar ${c.nombre} del catálogo?`)) return; remove.disabled = true; $('#admin-message').textContent = 'Guardando…'; try { await saveRemote(colors.filter((_, i) => i !== index)); resetForm(); $('#admin-message').textContent = 'Color eliminado. GitHub Pages puede tardar unos minutos en actualizarse.'; } catch (error) { $('#admin-message').textContent = error.message; } finally { remove.disabled = false; } });
    row.append(swatch, element('strong','',c.nombre), edit, remove); list.append(row);
  });
}
function resetForm() { $('#color-form').reset(); $('#edit-index').value = ''; $('#save-color').firstChild.textContent = 'Agregar color '; $('#cancel-edit').hidden = true; }
$('#cancel-edit').addEventListener('click', resetForm);
$('#login-form').addEventListener('submit', async e => { e.preventDefault(); const repo = $('#repo').value.trim(); if (!/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(repo)) { $('#admin-message').textContent = 'Ingresá el repositorio como usuario/repositorio.'; return; } auth = {repo, branch:$('#branch').value.trim(), token:$('#token').value.trim()}; $('#admin-message').textContent = 'Conectando con GitHub…'; try { await readRemote(); render(); renderAdmin(); $('#login-panel').hidden = true; $('#admin-panel').hidden = false; $('#admin-repo').textContent = `${auth.repo} · ${auth.branch}`; $('#token').value = ''; $('#admin-message').textContent = ''; } catch (error) { auth = null; $('#admin-message').textContent = error.message; } });
$('#color-form').addEventListener('submit', async e => { e.preventDefault(); const name = $('#color-name').value.trim(); if (!name) return; const image = $('#color-image').value.trim(); if (image && !validImage(image)) { $('#admin-message').textContent = 'Ingresá una URL de imagen válida.'; return; } const item = {nombre:name, color:$('#color-hex').value, imagen:image, acabado:$('#color-finish').value}; const next = colors.slice(); const index = $('#edit-index').value; if (index === '') next.push(item); else next[Number(index)] = item; const button = $('#save-color'); button.disabled = true; $('#admin-message').textContent = 'Guardando…'; try { await saveRemote(next); resetForm(); $('#admin-message').textContent = 'Cambios guardados. GitHub Pages puede tardar unos minutos en actualizarse.'; } catch (error) { $('#admin-message').textContent = error.message; } finally { button.disabled = false; } });
$('#logout').addEventListener('click', () => { auth = null; sha = null; resetForm(); $('#login-form').reset(); $('#branch').value = 'main'; $('#admin-panel').hidden = true; $('#login-panel').hidden = false; $('#admin-message').textContent = ''; loadPublic(); });
const parts = location.hostname.endsWith('.github.io') ? location.pathname.split('/').filter(Boolean) : []; if (parts.length) $('#repo').value = `${location.hostname.split('.')[0]}/${parts[0]}`;
loadPublic();
