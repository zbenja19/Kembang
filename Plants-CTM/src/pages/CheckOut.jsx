import { useState, useEffect } from 'react';
import { Container, Form, Button, Alert, Row, Col, Card, ListGroup } from 'react-bootstrap';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../service/api';

const formatear = (n) => `$${Number(n).toLocaleString('es-CL')}`;

const mensajeError = (error) => {
  const data = error.response?.data;
  if (data?.error) return data.error;
  if (data && typeof data === 'object') return Object.values(data).join(' ');
  return 'No se pudo procesar la compra. Intenta nuevamente.';
};

const vencimientoValido = (valor) => {
  if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(valor)) return false;
  const [mes, anio] = valor.split('/').map(Number);
  const hoy = new Date();
  const anioActual = hoy.getFullYear() % 100;
  const mesActual = hoy.getMonth() + 1;
  return anio > anioActual || (anio === anioActual && mes >= mesActual);
};

function Checkout({ carrito, onVaciar }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [comunas, setComunas] = useState([]);
  const [calle, setCalle] = useState('');
  const [numero, setNumero] = useState('');
  const [comunaId, setComunaId] = useState('');
  const [tarjeta, setTarjeta] = useState('');
  const [vencimiento, setVencimiento] = useState('');
  const [cvv, setCvv] = useState('');
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [pedido, setPedido] = useState(null);

  useEffect(() => {
    const cargarComunas = async () => {
      try {
        const response = await api.get('/api/v1/comunas');
        setComunas(response.data);
      } catch {
        setError('No se pudieron cargar las comunas.');
      }
    };
    cargarComunas();
  }, []);

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const total = carrito.reduce((acc, item) => acc + item.price * item.cantidad, 0);

  const pagar = async (e) => {
    e.preventDefault();

    if (
      calle.trim() === '' || numero.trim() === '' || comunaId === '' ||
      tarjeta === '' || vencimiento === '' || cvv === ''
    ) {
      setError('Completa todos los campos');
      return;
    }

    if (calle.trim().length < 3) {
      setError('Ingresa una calle válida');
      return;
    }

    if (!/^\d{16}$/.test(tarjeta)) {
      setError('La tarjeta debe tener 16 números, sin espacios ni letras');
      return;
    }

    if (!vencimientoValido(vencimiento)) {
      setError('Ingresa un vencimiento válido y vigente con formato MM/AA');
      return;
    }

    if (!/^\d{3}$/.test(cvv)) {
      setError('El CVV debe tener 3 números');
      return;
    }

    setError('');
    setEnviando(true);

    try {
      const body = {
        items: carrito.map((item) => ({ productoId: item.id, cantidad: item.cantidad })),
        metodoPago: 'TARJETA',
        direccion: {
          calle: calle.trim(),
          numero: numero.trim(),
          comunaId: Number(comunaId),
        },
      };
      const response = await api.post('/api/v1/pedidos', body);
      setPedido(response.data);
      onVaciar();
    } catch (err) {
      if (err.response?.status === 401) {
        logout();
        navigate('/login');
        return;
      }
      setError(mensajeError(err));
    } finally {
      setEnviando(false);
    }
  };

  if (pedido) {
    return (
      <div className="bg-light py-5">
        <Container style={{ maxWidth: 600 }}>
          <Card className="shadow-sm border-0">
            <Card.Body className="p-5 text-center">
              <h2 className="text-success mb-3">¡Gracias por tu compra, {user.nombre}!</h2>
              <p className="mb-1">Pedido N° <strong>{pedido.id}</strong></p>
              <p className="mb-1">Fecha: {new Date(pedido.fecha).toLocaleString('es-CL')}</p>
              <p className="mb-1">Estado: {pedido.estado}</p>
              <p className="text-muted">Enviaremos tu pedido a {pedido.direccion}</p>
            </Card.Body>
            <ListGroup variant="flush">
              {pedido.detalles.map((d) => (
                <ListGroup.Item key={d.productoId} className="d-flex justify-content-between">
                  <span>
                    {d.nombreProducto} <span className="text-muted">x{d.cantidad}</span>
                  </span>
                  <span>{formatear(d.subtotal)}</span>
                </ListGroup.Item>
              ))}
              <ListGroup.Item className="d-flex justify-content-between fw-bold fs-5">
                <span>Total pagado</span>
                <span>{formatear(pedido.total)}</span>
              </ListGroup.Item>
            </ListGroup>
            <Card.Body className="text-center">
              <Button as={Link} to="/products" variant="success">
                Volver a la tienda
              </Button>
            </Card.Body>
          </Card>
        </Container>
      </div>
    );
  }

  if (carrito.length === 0) {
    return (
      <div className="bg-light py-5">
        <Container className="text-center">
          <h1 className="mb-3">Finalizar compra</h1>
          <p>Tu carrito está vacío.</p>
          <Button as={Link} to="/products" variant="success">
            Ver productos
          </Button>
        </Container>
      </div>
    );
  }

  return (
    <div className="bg-light py-5">
      <Container>
        <h1 className="mb-4 text-center">Finalizar compra</h1>

        <Row className="g-4 justify-content-center">
          <Col lg={7}>
            <Card className="shadow-sm border-0">
              <Card.Body className="p-4">
                {error && <Alert variant="danger">{error}</Alert>}

                <Form noValidate onSubmit={pagar}>
                  <h5 className="mb-3">Datos de contacto</h5>
                  <Row>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label>Nombre</Form.Label>
                        <Form.Control value={user.nombre} readOnly plaintext />
                      </Form.Group>
                    </Col>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label>Correo</Form.Label>
                        <Form.Control value={user.email} readOnly plaintext />
                      </Form.Group>
                    </Col>
                  </Row>

                  <h5 className="mt-3 mb-3">Dirección de envío</h5>
                  <Row>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label>Calle</Form.Label>
                        <Form.Control
                          placeholder="Ej: Av. Providencia"
                          maxLength={100}
                          value={calle}
                          onChange={(e) => setCalle(e.target.value)}
                        />
                      </Form.Group>
                    </Col>
                    <Col md={2}>
                      <Form.Group className="mb-3">
                        <Form.Label>Número</Form.Label>
                        <Form.Control
                          placeholder="1234"
                          maxLength={10}
                          value={numero}
                          onChange={(e) => setNumero(e.target.value)}
                        />
                      </Form.Group>
                    </Col>
                    <Col md={4}>
                      <Form.Group className="mb-3">
                        <Form.Label>Comuna</Form.Label>
                        <Form.Select value={comunaId} onChange={(e) => setComunaId(e.target.value)}>
                          <option value="">Selecciona</option>
                          {comunas.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.nombre} ({c.region?.nombre})
                            </option>
                          ))}
                        </Form.Select>
                      </Form.Group>
                    </Col>
                  </Row>

                  <h5 className="mt-3 mb-3">Pago</h5>
                  <Form.Group className="mb-3">
                    <Form.Label>Número de tarjeta</Form.Label>
                    <Form.Control
                      placeholder="1234123412341234"
                      inputMode="numeric"
                      maxLength={16}
                      value={tarjeta}
                      onChange={(e) => setTarjeta(e.target.value.replace(/\D/g, ''))}
                    />
                  </Form.Group>

                  <Row>
                    <Col xs={6}>
                      <Form.Group className="mb-4">
                        <Form.Label>Vencimiento</Form.Label>
                        <Form.Control
                          placeholder="MM/AA"
                          maxLength={5}
                          value={vencimiento}
                          onChange={(e) => {
                            let v = e.target.value.replace(/[^\d/]/g, '');
                            if (v.length === 2 && vencimiento.length < 2) v += '/';
                            setVencimiento(v);
                          }}
                        />
                      </Form.Group>
                    </Col>
                    <Col xs={6}>
                      <Form.Group className="mb-4">
                        <Form.Label>CVV</Form.Label>
                        <Form.Control
                          type="password"
                          placeholder="•••"
                          inputMode="numeric"
                          maxLength={3}
                          value={cvv}
                          onChange={(e) => setCvv(e.target.value.replace(/\D/g, ''))}
                        />
                      </Form.Group>
                    </Col>
                  </Row>

                  <div className="d-grid">
                    <Button type="submit" variant="success" size="lg" disabled={enviando}>
                      {enviando ? 'Procesando...' : `Pagar ${formatear(total)}`}
                    </Button>
                  </div>
                </Form>
              </Card.Body>
            </Card>
          </Col>

          <Col lg={5}>
            <Card className="shadow-sm border-0">
              <Card.Header className="bg-white fw-bold">Resumen del pedido</Card.Header>
              <ListGroup variant="flush">
                {carrito.map((item) => (
                  <ListGroup.Item key={item.id} className="d-flex justify-content-between">
                    <span>
                      {item.name} <span className="text-muted">x{item.cantidad}</span>
                    </span>
                    <span>{formatear(item.price * item.cantidad)}</span>
                  </ListGroup.Item>
                ))}
                <ListGroup.Item className="d-flex justify-content-between fw-bold fs-5">
                  <span>Total</span>
                  <span>{formatear(total)}</span>
                </ListGroup.Item>
              </ListGroup>
            </Card>
          </Col>
        </Row>
      </Container>
    </div>
  );
}

export default Checkout;
