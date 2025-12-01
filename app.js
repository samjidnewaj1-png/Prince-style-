
async function loadProducts(){
  const res = await fetch('/api/products');
  const data = await res.json();
  const grid = document.getElementById('productGrid');
  grid.innerHTML = '';
  data.forEach(p=>{
    const card = document.createElement('div'); card.className='card';
    card.innerHTML = `<img src="${p.image||'/placeholder-product.jpg'}" alt="${p.title}">
      <h3>${p.title}</h3>
      <div class="small">${p.description||''}</div>
      <div class="price">৳${p.price}</div>
      <div style="margin-top:10px"><a class="btn" href="https://wa.me/8801624861257?text=I%20want%20to%20buy%20${encodeURIComponent(p.title)}" target="_blank">Order via WhatsApp</a></div>`;
    grid.appendChild(card);
  });
}
loadProducts();
