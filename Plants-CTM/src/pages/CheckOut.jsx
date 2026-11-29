import { useState } from 'react';
import { Container, Form, Button, Alert, Row, Col, Card, ListGroup } from 'react-bootstrap';
import { Link } from 'react-router-dom';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function Checkout({ carrito, onVaciar }) {
  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');
  const [direccion, setDireccion] = useState('');
  const [comuna, setComuna] = useState('');
  const [tarjeta, setTarjeta] = useState('');
  const [vencimiento, setVencimiento] = useState('');
  const [cvv, setCvv] = useState('');
  const [error, setError] = useState('');
  const [compraLista, setCompraLista] = useState(false);
  const [totalPagado, setTotalPagado] = useState(0);
  const [fecha, setFecha] = useState('');

  const total = carrito.reduce((acc, item) => acc + item.price * item.cantidad, 0);

  const vencimientoValido = (valor) => {
    if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(valor)) return false;
    const [mes, anio] = valor.split('/').map(Number);
    const hoy = new Date();
    const anioActual = hoy.getFullYear() % 100;
    const mesActual = hoy.getMonth() + 1;
    // La tarjeta vale hasta el último día del mes indicado
    return anio > anioActual || (anio === anioActual && mes >= mesActual);
  };

  const pagar = (e) => {
    e.preventDefault();

    if (
      nombre.trim() === '' || correo.trim() === '' || direccion.trim() === '' ||
      comuna.trim() === '' || tarjeta === '' || vencimiento === '' || cvv === ''
    ) {
      setError('Completa todos los campos');
      return;
    }

    if (nombre.trim().length < 3) {
      setError('Ingresa tu nombre completo');
      return;
    }

    if (!EMAIL_REGEX.test(correo.trim())) {
      setError('Ingresa un correo válido, por ejemplo usuario@dominio.com');
      return;
    }

    if (direccion.trim().length < 5) {
      setError('Ingresa una dirección válida');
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
    setTotalPagado(total);
    setFecha(new Date().toLocaleString('es-CL'));
    setCompraLista(true);
    onVaciar();
  };

  // Pantalla de compra exitosa
  if (compraLista) {
    return (
      <div className="bg-light py-5">
        <Container style={{ maxWidth: 600 }}>
          <Card className="shadow-sm border-0 text-center">
            <Card.Body className="p-5">
              <h2 className="text-success mb-3">¡Gracias por tu compra, {nombre}!</h2>
              <p className="mb-1">Total pagado: <strong>${totalPagado}</strong></p>
              <p className="mb-1">Fecha: {fecha}</p>
              <p className="text-muted">Enviaremos tu pedido a {direccion}, {comuna}</p>
              <Button as={Link} to="/products" variant="success" className="mt-3">
                Volver a la tienda
              </Button>
            </Card.Body>
          </Card>
        </Container>
      </div>
    );
  }

  // Formulario de pago
  return (
    <div className="bg-light py-5">
      <Container>
        <h1 className="mb-4 text-center">Finalizar compra</h1>

        <Row className="g-4 justify-content-center">
          {/* Formulario */}
          <Col lg={7}>
            <Card className="shadow-sm border-0">
              <Card.Body className="p-4">
                {error && <Alert variant="danger">{error}</Alert>}

                <Form noValidate onSubmit={pagar}>
                  <h5 className="mb-3">Datos de contacto</h5>
                  <Row>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label>Nombre completo</Form.Label>
                        <Form.Control
                          placeholder="Ej: María González"
                          value={nombre}
                          onChange={(e) => setNombre(e.target.value)}
                        />
                      </Form.Group>
                    </Col>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label>Correo</Form.Label>
                        <Form.Control
                          type="email"
                          placeholder="usuario@correo.com"
                          value={correo}
                          onChange={(e) => setCorreo(e.target.value)}
                        />
                      </Form.Group>
                    </Col>
                  </Row>

                  <h5 className="mt-3 mb-3">Dirección de envío</h5>
                  <Row>
                    <Col md={8}>
                      <Form.Group className="mb-3">
                        <Form.Label>Dirección</Form.Label>
                        <Form.Control
                          placeholder="Calle y número"
                          value={direccion}
                          onChange={(e) => setDireccion(e.target.value)}
                        />
                      </Form.Group>
                    </Col>
                    <Col md={4}>
                      <Form.Group className="mb-3">
                        <Form.Label>Comuna</Form.Label>
                        <Form.Control
                          value={comuna}
                          onChange={(e) => setComuna(e.target.value)}
                        />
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
                            // Agrega la "/" automáticamente después del mes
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
                    <Button type="submit" variant="success" size="lg">
                      Pagar ${total}
                    </Button>
                  </div>
                </Form>
              </Card.Body>
            </Card>
          </Col>

          {/* Resumen del pedido */}
          <Col lg={5}>
            <Card className="shadow-sm border-0">
              <Card.Header className="bg-white fw-bold">Resumen del pedido</Card.Header>
              <ListGroup variant="flush">
                {carrito.map((item) => (
                  <ListGroup.Item key={item.id} className="d-flex justify-content-between">
                    <span>
                      {item.name} <span className="text-muted">x{item.cantidad}</span>
                    </span>
                    <span>${item.price * item.cantidad}</span>
                  </ListGroup.Item>
                ))}
                <ListGroup.Item className="d-flex justify-content-between fw-bold fs-5">
                  <span>Total</span>
                  <span>${total}</span>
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