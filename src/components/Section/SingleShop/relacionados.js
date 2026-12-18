// Produtos relacionados Waveled: pontua por subcategoria, categoria, interior/exterior, OLED, transparente e aluguer.
const subIds = (p) => new Set((p.wl_subcategories || []).map((s) => String(s?._id || s)));

function perfil(p) {
  const subs = subIds(p);
  const nomesSubs = (p.wl_categories || [])
    .flatMap((c) => c?.subcategories || [])
    .filter((s) => subs.has(String(s._id)))
    .map((s) => s.wl_name);
  const nome = String(p.wl_name || "").toLowerCase();
  const tem = (re) => re.test(nome);
  // o nome manda; a subcategoria só decide quando o nome não diz nada
  let fora = tem(/outdoor|exterior/);
  let dentro = tem(/indoor|interior(?!ac)/);
  if (!fora && !dentro) {
    fora = nomesSubs.some((n) => /exterior/i.test(n));
    dentro = nomesSubs.some((n) => /interior/i.test(n));
  }
  return {
    subs,
    categoria: String(p.wl_category?._id || p.wl_category || ""),
    ambiente: fora === dentro ? "" : fora ? "fora" : "dentro",
    oled: tem(/oled/),
    transparente: tem(/transparente/),
    aluguer: tem(/rental/) || /aluguer/i.test(p.wl_category?.wl_name || ""),
  };
}

function pontos(a, b) {
  let n = 4 * [...b.subs].filter((s) => a.subs.has(s)).length;
  if (a.categoria && a.categoria === b.categoria) n += 3;
  if (a.ambiente && b.ambiente) n += a.ambiente === b.ambiente ? 3 : -8;
  if (a.oled !== b.oled) n -= 6;
  else if (a.oled) n += 4;
  if (a.transparente && b.transparente) n += 2;
  if (a.aluguer && b.aluguer) n += 3;
  return n;
}

// Devolve até `max` produtos com pontuação mínima; é preferível mostrar menos do que mostrar sem sentido.
export function relacionados(atual, todos, max = 4, minimo = 3) {
  const eu = perfil(atual);
  return todos
    .filter((p) => p && p._id !== atual._id && p.wl_name !== atual.wl_name)
    .map((p) => ({ p, n: pontos(eu, perfil(p)) }))
    .filter((x) => x.n >= minimo)
    .sort((x, y) => y.n - x.n || (x.p.wl_order || 0) - (y.p.wl_order || 0))
    .slice(0, max)
    .map((x) => x.p);
}


