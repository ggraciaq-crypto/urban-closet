export const toEditableForm = (prenda) => ({
  titulo: prenda.titulo,
  descripcion: prenda.descripcion,
  precio: String(prenda.precio),
  talla: prenda.talla,
  categoria: prenda.categoria,
  ubicacion: prenda.ubicacion,
  acepta_intercambio: prenda.acepta_intercambio,
  estado: prenda.estado,
  imagen_url: prenda.imagen_url || '',
})
