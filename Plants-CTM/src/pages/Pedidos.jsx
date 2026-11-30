import { useState, useEffect } from 'react';
import { Container, Table, Alert, Spinner, Badge } from 'react-bootstrap';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../service/api';

const formatear = (n) => `$${Number(n).toLocaleString('es-CL')}`;

export default function Pedidos() {
  const { isAdmin, isVendedor } = useAuth();
  const [pedidos, setPedidos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const puedeVer = isAdmin || isVendedor;

  useEffect(() => {
    if (!puedeVer) return;
    const cargarPedidos = async () => {
      try {
        const response = await api.get('/api/v1/pedidos');
        setPedidos(response.data);
      } catch (err) {
        if (err.response?.status === 403) {
          setError('No tienes permiso para ver los pedidos.');
        } else {
          setError('No se pudieron cargar los pedidos.');
        }
      } finally {
        setLoading(false);
      }
    };
    cargarPedidos();
  }, [puedeVer]);

  if (!puedeVer) {
    return <Navigate to="/login" replace />;
  }

  if (loading) {
    return (
      <Container className="my-5 text-center">
        <Spinner animation="border" variant="success" />
        <p className="mt-3">Cargando pedidos...</p>
      </Container>
    );
  }

  return (
    <Container className="my-5">
      <h1 className="mb-4">Pedidos</h1>

      {error && <Alert variant="danger">{error}</Alert>}

      {!error && pedidos.length === 0 && <p>Todavía no hay pedidos.</p>}

      {pedidos.length > 0 && (
        <Table striped hover responsive className="align-middle">
          <thead>
            <tr>
              <th>N°</th>
              <th>Fecha</th>
              <th>Cliente</th>
              <th>Dirección</th>
              <th>Detalle</th>
              <th>Total</th>
              <th>Estado</th>
            </tr>
          </thead>
          <tbody>
            {pedidos.map((p) => (
              <tr key={p.id}>
                <td>{p.id}</td>
                <td>{new Date(p.fecha).toLocaleString('es-CL')}</td>
                <td>{p.cliente}</td>
                <td>{p.direccion}</td>
                <td>
                  {p.detalles.map((d) => (
                    <div key={d.productoId}>
                      {d.cantidad} × {d.nombreProducto}
                    </div>
                  ))}
                </td>
                <td>{formatear(p.total)}</td>
                <td>
                  <Badge bg="warning" text="dark">{p.estado}</Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}
    </Container>
  );
}