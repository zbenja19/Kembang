import { createContext, useContext, useState, useEffect } from 'react';
import { Container, Spinner, Alert } from 'react-bootstrap';
import api from '../service/api';

const ProductsContext = createContext(null);

const desdeApi = (p) => ({
  id: p.id,
  name: p.nombre,
  description: p.descripcion,
  price: p.precio,
  descuento: p.descuento,
  stock: p.stock,
  image: p.imagenUrl,
  categoria: p.categoria?.nombre,
  categoriaId: p.categoria?.id,
});

export function ProductsProvider({ children }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const cargarProductos = async () => {
    try {
      const response = await api.get('/api/v1/productos');
      setProducts(response.data.map(desdeApi));
      setError('');
    } catch {
      setError('No se pudieron cargar los productos. Intenta recargar la página.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarProductos();
  }, []);

  const categorias = products
    .filter((p, i, lista) => lista.findIndex((x) => x.categoriaId === p.categoriaId) === i)
    .map((p) => ({ id: p.categoriaId, nombre: p.categoria }));

  const haciaApi = (data) => ({
    nombre: data.name,
    descripcion: data.description,
    precio: Number(data.price),
    descuento: Number(data.descuento) || 0,
    stock: Number(data.stock) || 0,
    imagenUrl: data.image,
    categoria: categorias.find((c) => c.id === Number(data.categoriaId)),
  });

  const addProduct = async (data) => {
    await api.post('/api/v1/productos', haciaApi(data));
    await cargarProductos();
  };

  const updateProduct = async (id, data) => {
    await api.put(`/api/v1/productos/${id}`, haciaApi(data));
    await cargarProductos();
  };

  const deleteProduct = async (id) => {
    await api.delete(`/api/v1/productos/${id}`);
    await cargarProductos();
  };

  if (loading) {
    return (
      <Container className="my-5 text-center">
        <Spinner animation="border" variant="success" />
        <p className="mt-3">Cargando productos...</p>
      </Container>
    );
  }

  if (error) {
    return (
      <Container className="my-5">
        <Alert variant="danger">{error}</Alert>
      </Container>
    );
  }

  return (
    <ProductsContext.Provider
      value={{ products, categorias, addProduct, updateProduct, deleteProduct }}
    >
      {children}
    </ProductsContext.Provider>
  );
}

export const useProducts = () => useContext(ProductsContext);